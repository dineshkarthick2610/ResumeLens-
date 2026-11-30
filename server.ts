import 'dotenv/config';
import express, { Request, Response } from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import { GoogleGenAI, Type, ThinkingLevel } from '@google/genai';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT || 3000);
const PRIMARY_MODEL = 'gemini-4-hydrogen';
const FALLBACK_MODEL = 'gemini-3.1-flash-lite';

function getGeminiClient(): GoogleGenAI {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey || apiKey === 'MY_GEMINI_API_KEY') {
    throw new Error(
      'GEMINI_API_KEY is not configured. Please verify your API key in Settings > Secrets.'
    );
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
}

function extractReadableErrorMessage(err: unknown): {
  status?: number;
  codeText?: string;
  message: string;
} {
  const raw = err instanceof Error ? err.message : String(err);
  const trimmed = raw.trim();

  if (trimmed.startsWith('{')) {
    try {
      const parsed = JSON.parse(trimmed) as {
        error?: { code?: number; message?: string; status?: string };
      };
      if (parsed?.error) {
        return {
          status: parsed.error.code,
          codeText: parsed.error.status,
          message: parsed.error.message || trimmed,
        };
      }
    } catch {
      // Fall back to raw string matching
    }
  }

  return { message: raw };
}

function isTransientHighDemandError(err: unknown): boolean {
  const info = extractReadableErrorMessage(err);
  const text = `${info.codeText ?? ''} ${info.message}`.toLowerCase();
  return (
    info.status === 503 ||
    text.includes('503') ||
    text.includes('unavailable') ||
    text.includes('high demand') ||
    text.includes('overloaded') ||
    text.includes('try again later')
  );
}

async function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

async function generateContentWithRetry(
  ai: GoogleGenAI,
  params: Parameters<GoogleGenAI['models']['generateContent']>[0]
) {
  const delays = [700, 1500];
  let lastError: unknown;

  for (let attempt = 0; attempt <= delays.length; attempt += 1) {
    try {
      return await ai.models.generateContent({
        ...params,
        model: PRIMARY_MODEL,
      });
    } catch (err) {
      lastError = err;
      if (!isTransientHighDemandError(err)) {
        throw err;
      }
      if (attempt < delays.length) {
        await sleep(delays[attempt]);
      }
    }
  }

  // Final fallback to gemini-3.1-flash-lite if primary model remains saturated with 503
  try {
    const fallbackConfig = params.config ? { ...params.config } : undefined;
    if (fallbackConfig && 'thinkingConfig' in fallbackConfig) {
      delete fallbackConfig.thinkingConfig;
    }
    return await ai.models.generateContent({
      ...params,
      model: FALLBACK_MODEL,
      config: fallbackConfig,
    });
  } catch (fallbackErr) {
    throw isTransientHighDemandError(fallbackErr) ? lastError : fallbackErr;
  }
}

function buildErrorResponse(err: unknown): { status: number; message: string } {
  const info = extractReadableErrorMessage(err);
  const raw = info.message;

  if (raw.includes('GEMINI_API_KEY')) {
    return { status: 400, message: raw };
  }
  if (
    info.status === 403 ||
    raw.includes('PERMISSION_DENIED') ||
    raw.includes('API_KEY_INVALID') ||
    raw.includes('403')
  ) {
    return {
      status: 403,
      message:
        'Gemini API key permission denied or invalid. Check your key in Settings > Secrets.',
    };
  }
  if (
    info.status === 503 ||
    isTransientHighDemandError(err)
  ) {
    return {
      status: 503,
      message:
        'The AI model is experiencing temporary high demand. Please wait a few seconds and try again.',
    };
  }
  if (
    info.status === 429 ||
    raw.includes('RESOURCE_EXHAUSTED') ||
    raw.includes('429')
  ) {
    return {
      status: 429,
      message:
        'Gemini API rate limit reached. Please wait a moment and try again.',
    };
  }
  return {
    status: 500,
    message: raw || 'Failed to process AI request.',
  };
}

interface FilePayload {
  mimeType: string;
  base64: string;
}

function buildResumeContents(
  promptText: string,
  resumeText?: string,
  fileData?: FilePayload
) {
  const parts: Array<
    { text: string } | { inlineData: { mimeType: string; data: string } }
  > = [];

  if (fileData?.base64 && fileData?.mimeType) {
    parts.push({
      inlineData: {
        mimeType: fileData.mimeType,
        data: fileData.base64,
      },
    });
  }

  const combinedText = resumeText?.trim()
    ? `${promptText}\n\nRESUME TEXT:\n${resumeText.trim()}`
    : promptText;

  parts.push({ text: combinedText });
  return { parts };
}

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '15mb' }));

  app.get('/api/health', (_req: Request, res: Response) => {
    res.json({ ok: true });
  });

  app.post('/api/analyze-resume', async (req: Request, res: Response) => {
    try {
      const { resumeText, targetRole, targetCompany, skillsToImprove, fileData } =
        req.body as {
          resumeText?: string;
          targetRole?: string;
          targetCompany?: string;
          skillsToImprove?: string[];
          fileData?: FilePayload;
        };

      if ((!resumeText || resumeText.trim().length < 40) && !fileData?.base64) {
        res.status(400).json({
          error:
            'Please provide resume text (at least 40 characters) or upload a PDF/TXT resume.',
        });
        return;
      }

      const ai = getGeminiClient();
      const improveList =
        skillsToImprove && skillsToImprove.length > 0
          ? skillsToImprove.join(', ')
          : 'core programming (Python/Java/C++), communication, and measurable project outcomes';

      const prompt = `Analyze the candidate resume thoroughly from the perspective of a technical recruiter and engineering hiring manager.
Target Role / Focus: ${targetRole?.trim() || 'Software Engineering'}
Target Company: ${targetCompany?.trim() || 'Leading Software & Tech Companies'}
Skills the candidate specifically wants to improve: ${improveList}

Evaluate:
1. How well the resume demonstrates PRACTICAL skills (working projects, production metrics, testing, communication, teamwork, core programming in languages like Python/Java/C++/TypeScript) rather than passive buzzwords.
2. In extractedSkills, include both programming/technical skills AND communication/core skills under category 'Communication & Core' when present.
3. In skillImprovementPlan, provide a concrete, encouraging improvement plan for the skills the candidate wants to improve (${improveList}) plus any weak spots detected in their resume, including an exact example resume bullet showing how to phrase that skill convincingly.
4. In companyTailoringGuide, explain specifically how to structure and build the resume for ${targetCompany?.trim() || 'the target company'} and ${targetRole?.trim() || 'software engineering roles'}, what key skills they ask for, and one practical communication tip.`;

      const response = await generateContentWithRetry(ai, {
        model: PRIMARY_MODEL,
        contents: buildResumeContents(prompt, resumeText, fileData),
        config: {
          systemInstruction:
            'You are an expert technical recruiter and software engineering hiring manager. Return strictly valid JSON matching the schema.',
          thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
          responseMimeType: 'application/json',
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              candidateName: { type: Type.STRING },
              currentTitle: { type: Type.STRING },
              experienceYears: { type: Type.STRING },
              summary: { type: Type.STRING },
              overallScore: { type: Type.INTEGER },
              subscores: {
                type: Type.OBJECT,
                properties: {
                  impactMetrics: {
                    type: Type.OBJECT,
                    properties: {
                      score: { type: Type.INTEGER },
                      rationale: { type: Type.STRING },
                    },
                    required: ['score', 'rationale'],
                  },
                  technicalDepth: {
                    type: Type.OBJECT,
                    properties: {
                      score: { type: Type.INTEGER },
                      rationale: { type: Type.STRING },
                    },
                    required: ['score', 'rationale'],
                  },
                  atsClarity: {
                    type: Type.OBJECT,
                    properties: {
                      score: { type: Type.INTEGER },
                      rationale: { type: Type.STRING },
                    },
                    required: ['score', 'rationale'],
                  },
                  practicalProof: {
                    type: Type.OBJECT,
                    properties: {
                      score: { type: Type.INTEGER },
                      rationale: { type: Type.STRING },
                    },
                    required: ['score', 'rationale'],
                  },
                },
                required: [
                  'impactMetrics',
                  'technicalDepth',
                  'atsClarity',
                  'practicalProof',
                ],
              },
              extractedSkills: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    name: { type: Type.STRING },
                    category: { type: Type.STRING },
                    proficiencySignal: { type: Type.STRING },
                  },
                  required: ['name', 'category', 'proficiencySignal'],
                },
              },
              practicalProofAudit: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    dimension: { type: Type.STRING },
                    status: { type: Type.STRING },
                    observation: { type: Type.STRING },
                    recommendation: { type: Type.STRING },
                  },
                  required: [
                    'dimension',
                    'status',
                    'observation',
                    'recommendation',
                  ],
                },
              },
              bulletRewrites: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    section: { type: Type.STRING },
                    original: { type: Type.STRING },
                    improved: { type: Type.STRING },
                    reason: { type: Type.STRING },
                  },
                  required: ['section', 'original', 'improved', 'reason'],
                },
              },
              missingKeywords: {
                type: Type.ARRAY,
                items: { type: Type.STRING },
              },
              topStrengths: {
                type: Type.ARRAY,
                items: { type: Type.STRING },
              },
              skillImprovementPlan: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    skill: { type: Type.STRING },
                    currentGap: { type: Type.STRING },
                    actionStep: { type: Type.STRING },
                    resumeExample: { type: Type.STRING },
                  },
                  required: [
                    'skill',
                    'currentGap',
                    'actionStep',
                    'resumeExample',
                  ],
                },
              },
              companyTailoringGuide: {
                type: Type.OBJECT,
                properties: {
                  company: { type: Type.STRING },
                  roleFocus: { type: Type.STRING },
                  keySkillsAsked: {
                    type: Type.ARRAY,
                    items: { type: Type.STRING },
                  },
                  howToStructureResume: {
                    type: Type.ARRAY,
                    items: { type: Type.STRING },
                  },
                  communicationTip: { type: Type.STRING },
                },
                required: [
                  'company',
                  'roleFocus',
                  'keySkillsAsked',
                  'howToStructureResume',
                  'communicationTip',
                ],
              },
            },
            required: [
              'candidateName',
              'currentTitle',
              'experienceYears',
              'summary',
              'overallScore',
              'subscores',
              'extractedSkills',
              'practicalProofAudit',
              'bulletRewrites',
              'missingKeywords',
              'topStrengths',
              'skillImprovementPlan',
              'companyTailoringGuide',
            ],
          },
        },
      });

      const parsed = JSON.parse((response.text ?? '{}').trim());
      res.json({
        ...parsed,
        analyzedAt: new Date().toISOString(),
      });
    } catch (err) {
      const { status, message } = buildErrorResponse(err);
      res.status(status).json({ error: message });
    }
  });

  app.post('/api/company-research', async (req: Request, res: Response) => {
    try {
      const { companyName, targetRole, skillsToImprove, resumeText } = req.body as {
        companyName?: string;
        targetRole?: string;
        skillsToImprove?: string[];
        resumeText?: string;
      };

      const company = companyName?.trim() || 'Google';
      const role = targetRole?.trim() || 'Software Engineer';
      const skills =
        skillsToImprove && skillsToImprove.length > 0
          ? skillsToImprove
          : ['Python', 'Java', 'Communication'];

      const ai = getGeminiClient();

      const prompt = `Search Google and engineering career websites to answer how a candidate should build their resume for ${company} (${role}) and what skills ${company} currently asks for.

Also give practical steps to improve these target skills: ${skills.join(', ')}.
${
  resumeText?.trim()
    ? `Keep the candidate's current resume context in mind:\n${resumeText.slice(0, 1800)}`
    : ''
}

Structure your response cleanly with short Markdown sections:
### What ${company} Looks For (${role})
(Bullet list of core technical skills, languages like Python/Java/C++/TypeScript, and communication expectations)

### How to Build Your Resume for ${company}
(Bullet list of exact resume layout, bullet phrasing, project proof, and ATS tips specific to ${company})

### Action Plan for Skills to Improve (${skills.join(', ')})
(Concrete project or practice actions and how to write each skill on the resume)`;

      const response = await generateContentWithRetry(ai, {
        model: PRIMARY_MODEL,
        contents: prompt,
        config: {
          tools: [{ googleSearch: {} }],
        },
      });

      const groundingChunks =
        response.candidates?.[0]?.groundingMetadata?.groundingChunks ?? [];

      const seenUris = new Set<string>();
      const webSources: Array<{ title: string; uri: string }> = [];

      for (const chunk of groundingChunks) {
        const uri = chunk?.web?.uri;
        const title = chunk?.web?.title;
        if (uri && !seenUris.has(uri)) {
          seenUris.add(uri);
          webSources.push({
            title: title || uri,
            uri,
          });
        }
      }

      res.json({
        companyName: company,
        targetRole: role,
        skillsToImprove: skills,
        guideText: (response.text ?? '').trim(),
        webSources: webSources.slice(0, 6),
        fetchedAt: new Date().toISOString(),
      });
    } catch (err) {
      const { status, message } = buildErrorResponse(err);
      res.status(status).json({ error: message });
    }
  });

  app.post('/api/match-job', async (req: Request, res: Response) => {
    try {
      const { resumeText, fileData, job } = req.body as {
        resumeText?: string;
        fileData?: FilePayload;
        job?: {
          id: string;
          title: string;
          company: string;
          summary: string;
          requiredSkills: string[];
          preferredSkills: string[];
          deliverables90Days: string[];
          practicalExpectation: string;
        };
      };

      if (!job) {
        res.status(400).json({ error: 'Job details are required.' });
        return;
      }

      if ((!resumeText || resumeText.trim().length < 40) && !fileData?.base64) {
        res.status(400).json({
          error:
            'Analyze or upload a resume first to calculate an AI role match.',
        });
        return;
      }

      const ai = getGeminiClient();

      const prompt = `Compare the candidate's resume against this specific engineering job opening and return a grounded fit evaluation, tailored resume bullets, a 2-sentence application pitch, and 3 targeted technical interview questions.

JOB OPENING:
Title: ${job.title}
Company: ${job.company}
Summary: ${job.summary}
Required Skills: ${job.requiredSkills.join(', ')}
Preferred Skills: ${job.preferredSkills.join(', ')}
90-Day Deliverables:
${job.deliverables90Days.map((d) => `- ${d}`).join('\n')}
Recruiter Evaluation Focus: ${job.practicalExpectation}`;

      const response = await generateContentWithRetry(ai, {
        model: PRIMARY_MODEL,
        contents: buildResumeContents(prompt, resumeText, fileData),
        config: {
          systemInstruction:
            'You are a technical hiring partner matching an engineering resume to a job spec. Be honest about gaps and realistic about matchScore (0-100). Return valid JSON only.',
          thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
          responseMimeType: 'application/json',
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              matchScore: { type: Type.INTEGER },
              verdict: { type: Type.STRING },
              matchedSkills: { type: Type.ARRAY, items: { type: Type.STRING } },
              missingSkills: { type: Type.ARRAY, items: { type: Type.STRING } },
              tailoredBullets: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    focusArea: { type: Type.STRING },
                    bullet: { type: Type.STRING },
                  },
                  required: ['focusArea', 'bullet'],
                },
              },
              pitchSummary: { type: Type.STRING },
              interviewFocus: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    topic: { type: Type.STRING },
                    question: { type: Type.STRING },
                    whyTheyAsk: { type: Type.STRING },
                  },
                  required: ['topic', 'question', 'whyTheyAsk'],
                },
              },
            },
            required: [
              'matchScore',
              'verdict',
              'matchedSkills',
              'missingSkills',
              'tailoredBullets',
              'pitchSummary',
              'interviewFocus',
            ],
          },
        },
      });

      const parsed = JSON.parse((response.text ?? '{}').trim());
      res.json({
        jobId: job.id,
        ...parsed,
      });
    } catch (err) {
      const { status, message } = buildErrorResponse(err);
      res.status(status).json({ error: message });
    }
  });

  app.post('/api/interview-prep', async (req: Request, res: Response) => {
    try {
      const { resumeText, fileData, focusArea, targetRole } = req.body as {
        resumeText?: string;
        fileData?: FilePayload;
        focusArea: string;
        targetRole?: string;
      };

      if ((!resumeText || resumeText.trim().length < 40) && !fileData?.base64) {
        res.status(400).json({
          error:
            'Please load or upload a resume first to generate tailored interview questions.',
        });
        return;
      }

      const ai = getGeminiClient();
      const prompt = `Generate 4 practical, high-signal technical interview questions for a candidate based directly on their resume experience and projects.
Focus Area: ${focusArea || 'System Design & Production Architecture'}
Target Role: ${targetRole || 'Software Engineer'}

Each question must reference a real technology or project pattern from their resume and explain what signal a recruiter or engineer listens for in a strong answer.`;

      const response = await generateContentWithRetry(ai, {
        model: PRIMARY_MODEL,
        contents: buildResumeContents(prompt, resumeText, fileData),
        config: {
          systemInstruction:
            'You are a staff engineering interviewer preparing practical, non-trivia questions grounded in a candidate resume. Return valid JSON only.',
          thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
          responseMimeType: 'application/json',
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              questions: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    category: { type: Type.STRING },
                    question: { type: Type.STRING },
                    contextFromResume: { type: Type.STRING },
                    recruiterSignal: { type: Type.STRING },
                  },
                  required: [
                    'category',
                    'question',
                    'contextFromResume',
                    'recruiterSignal',
                  ],
                },
              },
            },
            required: ['questions'],
          },
        },
      });

      const parsed = JSON.parse((response.text ?? '{"questions":[]}').trim());
      res.json(parsed);
    } catch (err) {
      const { status, message } = buildErrorResponse(err);
      res.status(status).json({ error: message });
    }
  });

  if (process.env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req: Request, res: Response) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`ResumeLens server listening on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
