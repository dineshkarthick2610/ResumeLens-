import { ChangeEvent, useRef, useState } from 'react';
import {
  AlertCircle,
  ArrowRight,
  Check,
  Copy,
  ExternalLink,
  FileText,
  Globe,
  Plus,
  Upload,
} from 'lucide-react';
import { SAMPLE_RESUMES } from '../data/sampleResumes';
import {
  CompanyResearchResult,
  ResumeAnalysis,
  SkillCategory,
} from '../types';

interface ResumeAnalyzerViewProps {
  resumeText: string;
  onChangeResumeText: (text: string) => void;
  uploadedFileName: string | null;
  onFileSelected: (
    file: { name: string; mimeType: string; base64: string } | null
  ) => void;
  targetRole: string;
  onChangeTargetRole: (role: string) => void;
  targetCompany: string;
  onChangeTargetCompany: (company: string) => void;
  skillsToImprove: string[];
  onToggleImproveSkill: (skill: string) => void;
  onAddCustomImproveSkill: (skill: string) => void;
  analysis: ResumeAnalysis | null;
  isAnalyzing: boolean;
  error: string | null;
  onRunAnalysis: () => void;
  companyResearch: CompanyResearchResult | null;
  isResearchingCompany: boolean;
  researchError: string | null;
  onRunCompanyResearch: () => void;
  onNavigateToJobs: () => void;
  onNavigateToShowcase: () => void;
}

const CATEGORY_ORDER: SkillCategory[] = [
  'Languages',
  'Frameworks',
  'Data & Storage',
  'Cloud & Infra',
  'Testing & Ops',
  'Communication & Core',
];

const SUGGESTED_IMPROVE_SKILLS = [
  'Python',
  'Java',
  'C++',
  'Communication',
  'SQL',
  'Data Structures',
  'System Design',
  'TypeScript',
  'Docker & Cloud',
];

const QUICK_COMPANIES = ['Google', 'Amazon', 'Microsoft', 'Stripe', 'Atlassian', 'Zoho'];

function scoreTone(score: number): { bar: string; text: string; label: string } {
  if (score >= 80) {
    return { bar: 'bg-emerald-600', text: 'text-emerald-700', label: 'Strong' };
  }
  if (score >= 60) {
    return { bar: 'bg-amber-600', text: 'text-amber-700', label: 'Moderate' };
  }
  return { bar: 'bg-red-600', text: 'text-red-700', label: 'Needs Work' };
}

function statusLabelColor(status: 'Strong' | 'Moderate' | 'Missing'): string {
  if (status === 'Strong') return 'text-emerald-700';
  if (status === 'Moderate') return 'text-amber-700';
  return 'text-red-700';
}

export function ResumeAnalyzerView({
  resumeText,
  onChangeResumeText,
  uploadedFileName,
  onFileSelected,
  targetRole,
  onChangeTargetRole,
  targetCompany,
  onChangeTargetCompany,
  skillsToImprove,
  onToggleImproveSkill,
  onAddCustomImproveSkill,
  analysis,
  isAnalyzing,
  error,
  onRunAnalysis,
  companyResearch,
  isResearchingCompany,
  researchError,
  onRunCompanyResearch,
  onNavigateToJobs,
  onNavigateToShowcase,
}: ResumeAnalyzerViewProps) {
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [copiedIndex, setCopiedIndex] = useState<number | null>(null);
  const [fileError, setFileError] = useState<string | null>(null);
  const [customSkillInput, setCustomSkillInput] = useState('');

  const handleFileChange = async (e: ChangeEvent<HTMLInputElement>) => {
    setFileError(null);
    const file = e.target.files?.[0];
    if (!file) return;

    if (file.size > 6 * 1024 * 1024) {
      setFileError(
        'File exceeds 6 MB limit. Please upload a smaller PDF or text file.'
      );
      return;
    }

    const isText =
      file.type.startsWith('text/') ||
      file.name.endsWith('.txt') ||
      file.name.endsWith('.md');

    if (isText) {
      const text = await file.text();
      onChangeResumeText(text);
      onFileSelected(null);
      return;
    }

    if (file.type === 'application/pdf' || file.name.endsWith('.pdf')) {
      const buffer = await file.arrayBuffer();
      const bytes = new Uint8Array(buffer);
      let binary = '';
      for (let i = 0; i < bytes.byteLength; i += 1) {
        binary += String.fromCharCode(bytes[i]);
      }
      const base64 = btoa(binary);
      onFileSelected({
        name: file.name,
        mimeType: 'application/pdf',
        base64,
      });
      onChangeResumeText('');
      return;
    }

    setFileError(
      'Unsupported file format. Please upload a PDF, TXT, or Markdown resume.'
    );
  };

  const handleCopyBullet = async (text: string, idx: number) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedIndex(idx);
      setTimeout(() => setCopiedIndex(null), 1800);
    } catch {
      // Clipboard blocked in some embedded contexts
    }
  };

  const handleAddCustomSkill = () => {
    const trimmed = customSkillInput.trim();
    if (!trimmed) return;
    onAddCustomImproveSkill(trimmed);
    setCustomSkillInput('');
  };

  const canAnalyze = resumeText.trim().length >= 40 || Boolean(uploadedFileName);

  const allSelectableSkills = Array.from(
    new Set([...SUGGESTED_IMPROVE_SKILLS, ...skillsToImprove])
  );

  return (
    <div className="mx-auto max-w-[1280px] space-y-6">
      <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h2 className="font-display text-2xl font-bold tracking-tight text-slate-900">
            AI Resume Evaluation & Company Tailoring Guide
          </h2>
          <p className="mt-1 text-sm text-slate-600 max-w-3xl">
            Analyze your resume, choose the skills you want to improve (like Python, Java, C++, or Communication), and collect live hiring expectations from Google and career sites for your target company.
          </p>
        </div>
      </div>

      {error && (
        <div
          role="alert"
          className="flex items-center justify-between gap-3 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800"
        >
          <div className="flex items-start gap-3">
            <AlertCircle className="h-4 w-4 shrink-0 mt-0.5 text-red-600" />
            <div>{error}</div>
          </div>
          <button
            type="button"
            onClick={onRunAnalysis}
            disabled={isAnalyzing}
            className="rounded-md border border-red-300 bg-white px-3 py-1 text-xs font-medium text-red-800 hover:bg-red-100 whitespace-nowrap shrink-0"
          >
            Try Again
          </button>
        </div>
      )}

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 items-start">
        {/* Left Column: Intake Controls & Improvement Suggestion Box */}
        <section className="lg:col-span-5 rounded-lg border border-slate-200 bg-white p-5 space-y-5">
          <div className="flex items-center justify-between gap-2">
            <h3 className="font-display text-base font-semibold text-slate-900">
              Resume & Goal Setup
            </h3>
            <span className="text-xs text-slate-500">PDF, TXT, or Markdown</span>
          </div>

          {/* Sample Resume Quick-Load */}
          <div className="space-y-2">
            <p className="text-xs font-medium text-slate-600">
              Load a sample resume by experience level
            </p>
            <div className="flex flex-wrap gap-1.5">
              {SAMPLE_RESUMES.map((sample) => (
                <button
                  key={sample.id}
                  type="button"
                  onClick={() => {
                    onFileSelected(null);
                    onChangeResumeText(sample.content);
                    onChangeTargetRole(sample.roleFocus);
                    onChangeTargetCompany(sample.targetCompany);
                    setFileError(null);
                  }}
                  className="rounded-md border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-xs font-medium text-slate-700 transition-colors hover:border-slate-300 hover:bg-slate-100 whitespace-nowrap shrink-0"
                >
                  {sample.label}
                </button>
              ))}
            </div>
          </div>

          {/* File Upload Dropzone */}
          <div>
            <input
              ref={fileInputRef}
              type="file"
              accept=".pdf,.txt,.md,application/pdf,text/plain,text/markdown"
              onChange={handleFileChange}
              className="hidden"
            />
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="flex w-full items-center justify-between gap-3 rounded-md border border-dashed border-slate-300 bg-slate-50/70 px-4 py-3 text-left transition-colors hover:border-blue-600 hover:bg-blue-50/30"
            >
              <span className="flex items-center gap-3 min-w-0">
                <Upload className="h-4 w-4 shrink-0 text-slate-500" />
                <span className="min-w-0">
                  <span className="block text-sm font-medium text-slate-800 truncate">
                    {uploadedFileName ? uploadedFileName : 'Upload resume file'}
                  </span>
                  <span className="block text-xs text-slate-500">
                    {uploadedFileName
                      ? 'PDF attached and ready for analysis'
                      : 'Click to browse local PDF or TXT (max 6 MB)'}
                  </span>
                </span>
              </span>
              {uploadedFileName && (
                <span
                  onClick={(e) => {
                    e.stopPropagation();
                    onFileSelected(null);
                  }}
                  className="text-xs font-medium text-slate-600 hover:text-red-700 whitespace-nowrap shrink-0"
                >
                  Remove
                </span>
              )}
            </button>
            {fileError && (
              <p className="mt-1.5 text-xs text-red-700">{fileError}</p>
            )}
          </div>

          {/* Target Company & Role */}
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div className="space-y-1.5">
              <label
                htmlFor="target-company-input"
                className="block text-xs font-medium text-slate-700"
              >
                Target Company
              </label>
              <input
                id="target-company-input"
                type="text"
                value={targetCompany}
                onChange={(e) => onChangeTargetCompany(e.target.value)}
                placeholder="e.g. Google, Zoho, Amazon"
                className="w-full rounded-md border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-700 focus:outline-none focus:ring-1 focus:ring-blue-700"
              />
            </div>

            <div className="space-y-1.5">
              <label
                htmlFor="target-role-input"
                className="block text-xs font-medium text-slate-700"
              >
                Target Job Role
              </label>
              <input
                id="target-role-input"
                type="text"
                value={targetRole}
                onChange={(e) => onChangeTargetRole(e.target.value)}
                placeholder="e.g. Junior Python Developer"
                className="w-full rounded-md border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-700 focus:outline-none focus:ring-1 focus:ring-blue-700"
              />
            </div>
          </div>

          <div className="flex flex-wrap gap-1.5">
            {QUICK_COMPANIES.map((comp) => (
              <button
                key={comp}
                type="button"
                onClick={() => onChangeTargetCompany(comp)}
                className={`rounded-md px-2.5 py-1 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                  targetCompany.toLowerCase() === comp.toLowerCase()
                    ? 'bg-slate-900 text-white'
                    : 'border border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
                }`}
              >
                {comp}
              </button>
            ))}
          </div>

          {/* Skills You Want to Improve Suggestion Box */}
          <div className="rounded-md border border-slate-200 bg-slate-50/70 p-3.5 space-y-2.5">
            <div className="flex items-center justify-between gap-2">
              <p className="text-xs font-semibold text-slate-900">
                Skills You Want to Improve
              </p>
              <span className="font-mono text-xs text-slate-500 tabular-nums">
                {skillsToImprove.length} selected
              </span>
            </div>
            <p className="text-xs text-slate-600">
              Select foundational or advanced skills to get a tailored learning & resume phrasing plan.
            </p>
            <div className="flex flex-wrap gap-1.5">
              {allSelectableSkills.map((skill) => {
                const selected = skillsToImprove.includes(skill);
                return (
                  <button
                    key={skill}
                    type="button"
                    onClick={() => onToggleImproveSkill(skill)}
                    className={`rounded-md px-2.5 py-1 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                      selected
                        ? 'bg-blue-700 text-white'
                        : 'border border-slate-200 bg-white text-slate-700 hover:border-slate-300'
                    }`}
                  >
                    {selected ? `✓ ${skill}` : skill}
                  </button>
                );
              })}
            </div>
            <div className="flex gap-2 pt-1">
              <input
                type="text"
                value={customSkillInput}
                onChange={(e) => setCustomSkillInput(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    e.preventDefault();
                    handleAddCustomSkill();
                  }
                }}
                placeholder="Add another skill (e.g. Spring Boot, Public Speaking)"
                className="flex-1 rounded-md border border-slate-200 bg-white px-2.5 py-1.5 text-xs text-slate-900 placeholder:text-slate-400 focus:border-blue-700 focus:outline-none"
              />
              <button
                type="button"
                onClick={handleAddCustomSkill}
                className="inline-flex items-center gap-1 rounded-md border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-100 whitespace-nowrap shrink-0"
              >
                <Plus className="h-3.5 w-3.5" />
                <span>Add</span>
              </button>
            </div>
          </div>

          {/* Resume Textarea */}
          <div className="space-y-1.5">
            <div className="flex items-center justify-between">
              <label
                htmlFor="resume-text-area"
                className="block text-xs font-medium text-slate-700"
              >
                Resume content
              </label>
              <span className="font-mono text-xs text-slate-400 tabular-nums">
                {resumeText.length} chars
              </span>
            </div>
            <textarea
              id="resume-text-area"
              rows={9}
              value={resumeText}
              onChange={(e) => {
                onChangeResumeText(e.target.value);
                if (uploadedFileName && e.target.value.trim().length > 0) {
                  onFileSelected(null);
                }
              }}
              placeholder="Paste your education, projects, programming skills (Python, Java, C++), communication experience, or work history..."
              className="w-full rounded-md border border-slate-200 bg-white px-3 py-2.5 font-mono text-xs leading-relaxed text-slate-800 placeholder:text-slate-400 focus:border-blue-700 focus:outline-none focus:ring-1 focus:ring-blue-700"
            />
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
            <button
              type="button"
              onClick={onRunCompanyResearch}
              disabled={isResearchingCompany}
              className="inline-flex items-center gap-1.5 rounded-md border border-slate-200 bg-white px-3 py-2 text-xs font-medium text-slate-800 hover:bg-slate-50 disabled:opacity-50 whitespace-nowrap shrink-0"
            >
              <Globe className="h-3.5 w-3.5 text-blue-700" />
              <span>
                {isResearchingCompany
                  ? 'Searching Web...'
                  : `Search ${targetCompany || 'Company'} Tips`}
              </span>
            </button>

            <button
              type="button"
              onClick={onRunAnalysis}
              disabled={!canAnalyze || isAnalyzing}
              className="rounded-md bg-blue-700 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-blue-800 disabled:cursor-not-allowed disabled:opacity-50 whitespace-nowrap shrink-0"
            >
              {isAnalyzing ? 'Analyzing Resume...' : 'Analyze Resume'}
            </button>
          </div>
        </section>

        {/* Right Column: Analysis Output + Web-Grounded Company Guide */}
        <section className="lg:col-span-7 space-y-6">
          {/* Google Search Grounded Company Research Panel */}
          {researchError && (
            <div
              role="alert"
              className="flex items-center justify-between gap-3 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-xs text-red-800"
            >
              <div className="flex items-start gap-2.5">
                <AlertCircle className="h-4 w-4 shrink-0 mt-0.5 text-red-600" />
                <span>{researchError}</span>
              </div>
              <button
                type="button"
                onClick={onRunCompanyResearch}
                disabled={isResearchingCompany}
                className="rounded-md border border-red-300 bg-white px-2.5 py-1 text-xs font-medium text-red-800 hover:bg-red-100 whitespace-nowrap shrink-0"
              >
                Try Again
              </button>
            </div>
          )}

          {isResearchingCompany && (
            <div className="rounded-lg border border-slate-200 bg-white p-6 space-y-3">
              <div className="h-4 w-56 rounded bg-slate-200" />
              <div className="h-16 w-full rounded bg-slate-100" />
              <div className="h-16 w-full rounded bg-slate-100" />
            </div>
          )}

          {companyResearch && !isResearchingCompany && (
            <div className="rounded-lg border border-slate-200 bg-white p-6 space-y-4">
              <div className="flex flex-col gap-1 sm:flex-row sm:items-center sm:justify-between border-b border-slate-200 pb-3">
                <div>
                  <p className="text-xs font-medium text-blue-700">
                    Google Search Grounded Hiring Guide
                  </p>
                  <h3 className="font-display text-base font-bold text-slate-900">
                    How to Build Your Resume for {companyResearch.companyName} (
                    {companyResearch.targetRole})
                  </h3>
                </div>
                <span className="font-mono text-xs text-slate-500">
                  {companyResearch.webSources.length} web sources
                </span>
              </div>

              <div className="space-y-2 text-sm text-slate-700 leading-relaxed whitespace-pre-line">
                {companyResearch.guideText}
              </div>

              {companyResearch.webSources.length > 0 && (
                <div className="border-t border-slate-200 pt-3 space-y-2">
                  <p className="text-xs font-semibold text-slate-800">
                    Sources Collected from Google & Career Websites
                  </p>
                  <ul className="space-y-1">
                    {companyResearch.webSources.map((src, i) => (
                      <li key={i}>
                        <a
                          href={src.uri}
                          target="_blank"
                          rel="noreferrer"
                          className="inline-flex items-center gap-1.5 text-xs text-blue-700 hover:underline break-all"
                        >
                          <ExternalLink className="h-3 w-3 shrink-0" />
                          <span>{src.title}</span>
                        </a>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          )}

          {isAnalyzing && (
            <div className="rounded-lg border border-slate-200 bg-white p-6 space-y-5">
              <div className="flex items-center justify-between">
                <div className="space-y-2 w-2/3">
                  <div className="h-5 w-48 rounded bg-slate-200" />
                  <div className="h-4 w-72 rounded bg-slate-100" />
                </div>
                <div className="h-12 w-20 rounded bg-slate-200" />
              </div>
              <div className="grid grid-cols-2 gap-4 pt-2 sm:grid-cols-4">
                {[0, 1, 2, 3].map((idx) => (
                  <div key={idx} className="space-y-2 border-t border-slate-100 pt-3">
                    <div className="h-3 w-20 rounded bg-slate-100" />
                    <div className="h-6 w-12 rounded bg-slate-200" />
                    <div className="h-1.5 w-full rounded bg-slate-100" />
                  </div>
                ))}
              </div>
              <div className="space-y-3 border-t border-slate-100 pt-4">
                <div className="h-4 w-40 rounded bg-slate-200" />
                <div className="h-16 w-full rounded bg-slate-100" />
                <div className="h-16 w-full rounded bg-slate-100" />
              </div>
            </div>
          )}

          {!isAnalyzing && !analysis && (
            <div className="rounded-lg border border-slate-200 bg-white p-8 text-center">
              <FileText className="mx-auto h-8 w-8 text-slate-400" />
              <h3 className="mt-3 font-display text-base font-semibold text-slate-900">
                Ready for Resume Analysis & Skill Suggestions
              </h3>
              <p className="mt-1.5 mx-auto max-w-md text-sm text-slate-600 leading-relaxed">
                Pick an Entry-Level, Moderate, or Senior sample resume—or upload your own PDF—then click Analyze Resume for your readiness score, company-specific resume guide, and skill improvement plan.
              </p>
              <div className="mt-5 flex flex-wrap items-center justify-center gap-3">
                <button
                  type="button"
                  onClick={() => {
                    onFileSelected(null);
                    onChangeResumeText(SAMPLE_RESUMES[0].content);
                    onChangeTargetRole(SAMPLE_RESUMES[0].roleFocus);
                    onChangeTargetCompany(SAMPLE_RESUMES[0].targetCompany);
                  }}
                  className="rounded-md border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-800 hover:bg-slate-50"
                >
                  Load Entry-Level Sample (Python / Java / C++)
                </button>
              </div>
            </div>
          )}

          {!isAnalyzing && analysis && (
            <>
              {/* Score Overview & Subscores */}
              <div className="rounded-lg border border-slate-200 bg-white p-6">
                <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between border-b border-slate-200 pb-5">
                  <div className="space-y-1 min-w-0">
                    <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
                      <span>{analysis.currentTitle}</span>
                      <span aria-hidden="true">·</span>
                      <span>{analysis.experienceYears} experience</span>
                    </div>
                    <h3 className="font-display text-xl font-bold text-slate-900">
                      {analysis.candidateName}
                    </h3>
                    <p className="text-sm text-slate-600 leading-relaxed pt-1">
                      {analysis.summary}
                    </p>
                  </div>

                  <div className="shrink-0 sm:text-right">
                    <p className="text-xs font-medium text-slate-500">Readiness Score</p>
                    <div className="mt-0.5 flex items-baseline sm:justify-end gap-1">
                      <span className="font-mono text-3xl font-semibold text-slate-900 tabular-nums">
                        {analysis.overallScore}
                      </span>
                      <span className="font-mono text-sm text-slate-400 tabular-nums">
                        /100
                      </span>
                    </div>
                    <p
                      className={`text-xs font-medium ${scoreTone(analysis.overallScore).text}`}
                    >
                      {scoreTone(analysis.overallScore).label}
                    </p>
                  </div>
                </div>

                <div className="grid grid-cols-1 gap-5 pt-5 sm:grid-cols-2">
                  {(
                    [
                      ['Impact & Metrics', analysis.subscores.impactMetrics],
                      ['Technical Depth', analysis.subscores.technicalDepth],
                      ['ATS Clarity', analysis.subscores.atsClarity],
                      ['Practical Proof', analysis.subscores.practicalProof],
                    ] as const
                  ).map(([label, detail]) => {
                    const tone = scoreTone(detail.score);
                    return (
                      <div key={label} className="space-y-1.5">
                        <div className="flex items-center justify-between text-xs">
                          <span className="font-medium text-slate-800">{label}</span>
                          <span className="font-mono font-semibold text-slate-900 tabular-nums">
                            {detail.score}/100 · <span className={tone.text}>{tone.label}</span>
                          </span>
                        </div>
                        <div className="h-1.5 w-full overflow-hidden rounded-full bg-slate-100">
                          <div
                            className={`h-full ${tone.bar}`}
                            style={{ width: `${Math.min(100, Math.max(0, detail.score))}%` }}
                          />
                        </div>
                        <p className="text-xs text-slate-500 leading-relaxed">
                          {detail.rationale}
                        </p>
                      </div>
                    );
                  })}
                </div>

                <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-slate-200 pt-4">
                  <div className="text-xs text-slate-600">
                    <span className="font-medium text-slate-800">Top strengths: </span>
                    {analysis.topStrengths.slice(0, 3).join(' · ')}
                  </div>
                  <div className="flex items-center gap-3">
                    <button
                      type="button"
                      onClick={onNavigateToShowcase}
                      className="text-xs font-medium text-slate-700 hover:text-slate-900 underline underline-offset-4 whitespace-nowrap shrink-0"
                    >
                      Open Skill Showcase
                    </button>
                    <button
                      type="button"
                      onClick={onNavigateToJobs}
                      className="inline-flex items-center gap-1.5 rounded-md bg-slate-900 px-3 py-1.5 text-xs font-medium text-white hover:bg-slate-800 whitespace-nowrap shrink-0"
                    >
                      <span>Match Against Jobs</span>
                      <ArrowRight className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              </div>

              {/* Company-Specific Resume Tailoring Playbook */}
              {analysis.companyTailoringGuide && (
                <div className="rounded-lg border border-slate-200 bg-white p-6 space-y-4">
                  <div className="flex flex-col gap-1 sm:flex-row sm:items-center sm:justify-between border-b border-slate-200 pb-3">
                    <div>
                      <h3 className="font-display text-base font-semibold text-slate-900">
                        How to Make Your Resume for {analysis.companyTailoringGuide.company}
                      </h3>
                      <p className="text-xs text-slate-500">
                        Role focus: {analysis.companyTailoringGuide.roleFocus}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={onRunCompanyResearch}
                      disabled={isResearchingCompany}
                      className="inline-flex items-center gap-1.5 text-xs font-medium text-blue-700 hover:text-blue-800 whitespace-nowrap shrink-0"
                    >
                      <Globe className="h-3.5 w-3.5" />
                      <span>Verify Live on Google Search</span>
                    </button>
                  </div>

                  <div className="space-y-1.5">
                    <p className="text-xs font-semibold text-slate-800">
                      Key Skills {analysis.companyTailoringGuide.company} Asks For
                    </p>
                    <p className="font-mono text-xs text-slate-700 leading-relaxed">
                      {analysis.companyTailoringGuide.keySkillsAsked.join(' · ')}
                    </p>
                  </div>

                  <div className="space-y-1.5">
                    <p className="text-xs font-semibold text-slate-800">
                      Resume Structure & Content Checklist
                    </p>
                    <ul className="list-disc pl-5 space-y-1 text-sm text-slate-700">
                      {analysis.companyTailoringGuide.howToStructureResume.map((tip, i) => (
                        <li key={i}>{tip}</li>
                      ))}
                    </ul>
                  </div>

                  <div className="border-t border-slate-100 pt-3">
                    <p className="text-xs text-slate-600">
                      <span className="font-semibold text-slate-800">
                        Communication Signal:{' '}
                      </span>
                      {analysis.companyTailoringGuide.communicationTip}
                    </p>
                  </div>
                </div>
              )}

              {/* Skill Improvement Suggestion Box Results */}
              {analysis.skillImprovementPlan &&
                analysis.skillImprovementPlan.length > 0 && (
                  <div className="rounded-lg border border-slate-200 bg-white">
                    <div className="border-b border-slate-200 px-6 py-4">
                      <h3 className="font-display text-base font-semibold text-slate-900">
                        Skills to Improve — Action & Phrasing Suggestions
                      </h3>
                      <p className="mt-0.5 text-xs text-slate-500">
                        Practical steps and example resume bullets for the skills you selected and gaps detected.
                      </p>
                    </div>
                    <div className="divide-y divide-slate-200">
                      {analysis.skillImprovementPlan.map((item, idx) => (
                        <div key={idx} className="px-6 py-4 space-y-2">
                          <div className="flex items-center justify-between gap-2">
                            <span className="font-display text-sm font-semibold text-slate-900">
                              {item.skill}
                            </span>
                            <button
                              type="button"
                              onClick={() =>
                                handleCopyBullet(item.resumeExample, 100 + idx)
                              }
                              className="inline-flex items-center gap-1 rounded-md border border-slate-200 px-2.5 py-1 text-xs font-medium text-slate-700 hover:bg-slate-50"
                            >
                              {copiedIndex === 100 + idx ? (
                                <>
                                  <Check className="h-3 w-3 text-emerald-600" />
                                  <span>Copied Example</span>
                                </>
                              ) : (
                                <>
                                  <Copy className="h-3 w-3" />
                                  <span>Copy Example Bullet</span>
                                </>
                              )}
                            </button>
                          </div>
                          <p className="text-xs text-slate-500">
                            Gap: {item.currentGap}
                          </p>
                          <p className="text-sm text-slate-700">
                            Action: {item.actionStep}
                          </p>
                          <p className="rounded-md bg-slate-50 px-3 py-2 font-mono text-xs text-slate-800">
                            Example bullet: {item.resumeExample}
                          </p>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

              {/* Practical Proof Audit Table */}
              <div className="rounded-lg border border-slate-200 bg-white">
                <div className="border-b border-slate-200 px-6 py-4">
                  <h3 className="font-display text-base font-semibold text-slate-900">
                    Practical Development Proof Audit
                  </h3>
                  <p className="mt-0.5 text-xs text-slate-500">
                    How convincingly your resume signals hands-on engineering capability to hiring managers.
                  </p>
                </div>
                <div className="divide-y divide-slate-200">
                  {analysis.practicalProofAudit.map((row, index) => (
                    <div
                      key={`${row.dimension}-${index}`}
                      className="grid grid-cols-1 gap-2 px-6 py-4 sm:grid-cols-12 sm:gap-4"
                    >
                      <div className="sm:col-span-4">
                        <p className="text-sm font-medium text-slate-900">
                          {row.dimension}
                        </p>
                        <p
                          className={`mt-0.5 text-xs font-medium ${statusLabelColor(row.status)}`}
                        >
                          Signal: {row.status}
                        </p>
                      </div>
                      <div className="sm:col-span-8 space-y-1">
                        <p className="text-sm text-slate-700">{row.observation}</p>
                        <p className="text-xs text-slate-500">
                          Next step: {row.recommendation}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Technical & Communication Stack Inventory */}
              <div className="rounded-lg border border-slate-200 bg-white p-6 space-y-4">
                <div className="flex flex-col gap-1 sm:flex-row sm:items-center sm:justify-between">
                  <h3 className="font-display text-base font-semibold text-slate-900">
                    Detected Programming & Communication Skills
                  </h3>
                  <span className="font-mono text-xs text-slate-500 tabular-nums">
                    {analysis.extractedSkills.length} detected skills
                  </span>
                </div>

                <div className="divide-y divide-slate-200">
                  {CATEGORY_ORDER.map((category) => {
                    const items = analysis.extractedSkills.filter(
                      (s) => s.category === category
                    );
                    if (items.length === 0) return null;
                    return (
                      <div
                        key={category}
                        className="grid grid-cols-1 gap-2 py-3 sm:grid-cols-12 sm:items-baseline"
                      >
                        <div className="sm:col-span-3 text-xs font-medium text-slate-500">
                          {category}
                        </div>
                        <div className="sm:col-span-9 flex flex-wrap gap-x-4 gap-y-1.5">
                          {items.map((skill) => (
                            <span
                              key={skill.name}
                              className="text-sm text-slate-900"
                            >
                              <span className="font-medium">{skill.name}</span>
                              <span className="ml-1.5 text-xs text-slate-500">
                                ({skill.proficiencySignal})
                              </span>
                            </span>
                          ))}
                        </div>
                      </div>
                    );
                  })}
                </div>

                {analysis.missingKeywords.length > 0 && (
                  <div className="border-t border-slate-200 pt-4">
                    <p className="text-xs font-medium text-slate-700">
                      Recommended keywords to substantiate if applicable:
                    </p>
                    <p className="mt-1 font-mono text-xs text-slate-600 leading-relaxed">
                      {analysis.missingKeywords.join(' · ')}
                    </p>
                  </div>
                )}
              </div>

              {/* Actionable Bullet Rewrites */}
              {analysis.bulletRewrites.length > 0 && (
                <div className="rounded-lg border border-slate-200 bg-white">
                  <div className="border-b border-slate-200 px-6 py-4">
                    <h3 className="font-display text-base font-semibold text-slate-900">
                      High-Impact Bullet Rewrites
                    </h3>
                    <p className="mt-0.5 text-xs text-slate-500">
                      Concrete phrasing upgrades replacing passive tasks with measurable outcomes.
                    </p>
                  </div>
                  <div className="divide-y divide-slate-200">
                    {analysis.bulletRewrites.map((item, idx) => (
                      <div key={idx} className="px-6 py-4 space-y-3">
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-xs font-medium text-slate-500">
                            {item.section}
                          </span>
                          <button
                            type="button"
                            onClick={() => handleCopyBullet(item.improved, idx)}
                            className="inline-flex items-center gap-1.5 rounded-md border border-slate-200 px-2.5 py-1 text-xs font-medium text-slate-700 hover:bg-slate-50 whitespace-nowrap shrink-0"
                          >
                            {copiedIndex === idx ? (
                              <>
                                <Check className="h-3.5 w-3.5 text-emerald-600" />
                                <span>Copied</span>
                              </>
                            ) : (
                              <>
                                <Copy className="h-3.5 w-3.5" />
                                <span>Copy Rewrite</span>
                              </>
                            )}
                          </button>
                        </div>
                        <div className="space-y-2 text-sm">
                          <p className="text-slate-500 line-through decoration-slate-300">
                            {item.original}
                          </p>
                          <p className="font-medium text-slate-900">
                            {item.improved}
                          </p>
                          <p className="text-xs text-slate-500">
                            Why it works: {item.reason}
                          </p>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </>
          )}
        </section>
      </div>
    </div>
  );
}
