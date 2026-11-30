import { FormEvent, useState } from 'react';
import {
  AlertCircle,
  Check,
  Copy,
  ExternalLink,
  Plus,
  Trash2,
} from 'lucide-react';
import {
  InterviewPrepQuestion,
  ResumeAnalysis,
  SkillArtifact,
} from '../types';

interface SkillShowcaseViewProps {
  analysis: ResumeAnalysis | null;
  artifacts: SkillArtifact[];
  onAddArtifact: (artifact: Omit<SkillArtifact, 'id'>) => void;
  onRemoveArtifact: (id: string) => void;
  interviewQuestions: InterviewPrepQuestion[];
  isGeneratingPrep: boolean;
  prepError: string | null;
  onGenerateInterviewPrep: (focusArea: string) => void;
  onGoToAnalyzer: () => void;
}

const FOCUS_AREAS = [
  'System Design & Scale',
  'Frontend Architecture & Performance',
  'Backend Reliability & Databases',
  'Applied AI & Evaluation',
];

const ARTIFACT_CATEGORIES: SkillArtifact['category'][] = [
  'Production System',
  'Open Source',
  'Architecture Note',
  'Benchmark',
];

export function SkillShowcaseView({
  analysis,
  artifacts,
  onAddArtifact,
  onRemoveArtifact,
  interviewQuestions,
  isGeneratingPrep,
  prepError,
  onGenerateInterviewPrep,
  onGoToAnalyzer,
}: SkillShowcaseViewProps) {
  const [imgError, setImgError] = useState(false);
  const [focusArea, setFocusArea] = useState(FOCUS_AREAS[0]);
  const [copiedBrief, setCopiedBrief] = useState(false);

  const [showAddForm, setShowAddForm] = useState(false);
  const [title, setTitle] = useState('');
  const [category, setCategory] =
    useState<SkillArtifact['category']>('Production System');
  const [summary, setSummary] = useState('');
  const [outcomeMetric, setOutcomeMetric] = useState('');
  const [repoUrl, setRepoUrl] = useState('');
  const [liveUrl, setLiveUrl] = useState('');
  const [skillsText, setSkillsText] = useState('');

  const handleCreateArtifact = (e: FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !summary.trim()) return;

    onAddArtifact({
      title: title.trim(),
      category,
      summary: summary.trim(),
      outcomeMetric: outcomeMetric.trim() || 'Verified deployment',
      repoUrl: repoUrl.trim(),
      liveUrl: liveUrl.trim(),
      skills: skillsText
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean),
    });

    setTitle('');
    setSummary('');
    setOutcomeMetric('');
    setRepoUrl('');
    setLiveUrl('');
    setSkillsText('');
    setShowAddForm(false);
  };

  const handleCopyRecruiterBrief = async () => {
    const lines: string[] = [];
    lines.push(
      `# Candidate Practical Skill Brief — ${analysis?.candidateName ?? 'Engineering Candidate'}`
    );
    if (analysis) {
      lines.push(
        `${analysis.currentTitle} · ${analysis.experienceYears} experience · Readiness ${analysis.overallScore}/100`
      );
      lines.push('');
      lines.push(`## Summary`);
      lines.push(analysis.summary);
      lines.push('');
      lines.push(`## Verified Technical Stack`);
      lines.push(analysis.extractedSkills.map((s) => s.name).join(', '));
    }
    lines.push('');
    lines.push('## Practical Proof Artifacts');
    for (const art of artifacts) {
      lines.push(`- **${art.title}** (${art.category}) — ${art.outcomeMetric}`);
      lines.push(`  ${art.summary}`);
      if (art.repoUrl) lines.push(`  Repo: ${art.repoUrl}`);
      if (art.liveUrl) lines.push(`  Demo: ${art.liveUrl}`);
    }

    try {
      await navigator.clipboard.writeText(lines.join('\n'));
      setCopiedBrief(true);
      setTimeout(() => setCopiedBrief(false), 1800);
    } catch {
      // Clipboard unavailable
    }
  };

  const candidateName = analysis?.candidateName ?? 'Engineering Candidate';
  const initials = candidateName
    .split(' ')
    .map((n) => n[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();

  return (
    <div className="mx-auto max-w-[1280px] space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h2 className="font-display text-2xl font-bold tracking-tight text-slate-900">
            Practical Skill Showcase & Recruiter Brief
          </h2>
          <p className="mt-1 text-sm text-slate-600 max-w-2xl">
            Pair your analyzed resume with verifiable code repositories, measurable benchmarks, and tailored technical interview readiness.
          </p>
        </div>

        <button
          type="button"
          onClick={handleCopyRecruiterBrief}
          className="inline-flex items-center gap-1.5 rounded-md border border-slate-200 bg-white px-4 py-2 text-xs font-medium text-slate-800 hover:bg-slate-50 whitespace-nowrap shrink-0"
        >
          {copiedBrief ? (
            <>
              <Check className="h-3.5 w-3.5 text-emerald-600" />
              <span>Copied Markdown Brief</span>
            </>
          ) : (
            <>
              <Copy className="h-3.5 w-3.5" />
              <span>Copy Recruiter Brief</span>
            </>
          )}
        </button>
      </div>

      {/* Candidate Profile Banner */}
      <section className="rounded-lg border border-slate-200 bg-white p-6">
        <div className="flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-4 min-w-0">
            {!imgError ? (
              <img
                src="/src/assets/images/avatar_candidate_1796046393624.jpg"
                alt={`${candidateName} profile headshot`}
                referrerPolicy="no-referrer"
                onError={() => setImgError(true)}
                className="h-16 w-16 rounded-lg object-cover border border-slate-200 shrink-0"
              />
            ) : (
              <div className="flex h-16 w-16 items-center justify-center rounded-lg border border-slate-200 bg-slate-100 font-display text-lg font-semibold text-slate-700 shrink-0">
                {initials}
              </div>
            )}

            <div className="min-w-0">
              <h3 className="font-display text-lg font-bold text-slate-900 truncate">
                {candidateName}
              </h3>
              <p className="text-sm text-slate-600 truncate">
                {analysis
                  ? `${analysis.currentTitle} · ${analysis.experienceYears} experience`
                  : 'Analyze a resume to auto-populate verified credentials and stack'}
              </p>
              {analysis && (
                <p className="mt-1 font-mono text-xs text-slate-500 truncate">
                  {analysis.extractedSkills
                    .slice(0, 6)
                    .map((s) => s.name)
                    .join(' · ')}
                </p>
              )}
            </div>
          </div>

          {analysis ? (
            <div className="grid grid-cols-3 gap-6 border-t border-slate-200 pt-4 sm:border-t-0 sm:border-l sm:pl-6 sm:pt-0 shrink-0">
              <div>
                <p className="text-xs text-slate-500">Readiness</p>
                <p className="font-mono text-lg font-semibold text-slate-900 tabular-nums">
                  {analysis.overallScore}/100
                </p>
              </div>
              <div>
                <p className="text-xs text-slate-500">Practical Proof</p>
                <p className="font-mono text-lg font-semibold text-slate-900 tabular-nums">
                  {analysis.subscores.practicalProof.score}/100
                </p>
              </div>
              <div>
                <p className="text-xs text-slate-500">Artifacts</p>
                <p className="font-mono text-lg font-semibold text-slate-900 tabular-nums">
                  {artifacts.length}
                </p>
              </div>
            </div>
          ) : (
            <button
              type="button"
              onClick={onGoToAnalyzer}
              className="rounded-md bg-blue-700 px-4 py-2 text-xs font-medium text-white hover:bg-blue-800 whitespace-nowrap shrink-0"
            >
              Analyze Resume First
            </button>
          )}
        </div>
      </section>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 items-start">
        {/* Left: Practical Proof Artifacts */}
        <section className="lg:col-span-7 rounded-lg border border-slate-200 bg-white">
          <div className="flex items-center justify-between gap-3 border-b border-slate-200 px-6 py-4">
            <div>
              <h3 className="font-display text-base font-semibold text-slate-900">
                Practical Engineering Artifacts
              </h3>
              <p className="mt-0.5 text-xs text-slate-500">
                Concrete code, live deployments, and architecture outcomes for technical recruiters.
              </p>
            </div>
            <button
              type="button"
              onClick={() => setShowAddForm((prev) => !prev)}
              className="inline-flex items-center gap-1.5 rounded-md border border-slate-200 px-3 py-1.5 text-xs font-medium text-slate-800 hover:bg-slate-50 whitespace-nowrap shrink-0"
            >
              <Plus className="h-3.5 w-3.5" />
              <span>{showAddForm ? 'Cancel' : 'Add Artifact'}</span>
            </button>
          </div>

          {showAddForm && (
            <form
              onSubmit={handleCreateArtifact}
              className="border-b border-slate-200 bg-slate-50/70 p-6 space-y-4"
            >
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div className="space-y-1">
                  <label className="block text-xs font-medium text-slate-700">
                    Project or System Title
                  </label>
                  <input
                    type="text"
                    required
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    placeholder="e.g. Idempotent Payment Webhook Engine"
                    className="w-full rounded-md border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 focus:border-blue-700 focus:outline-none"
                  />
                </div>

                <div className="space-y-1">
                  <label className="block text-xs font-medium text-slate-700">
                    Artifact Type
                  </label>
                  <select
                    value={category}
                    onChange={(e) =>
                      setCategory(e.target.value as SkillArtifact['category'])
                    }
                    className="w-full rounded-md border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 focus:border-blue-700 focus:outline-none"
                  >
                    {ARTIFACT_CATEGORIES.map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="space-y-1">
                <label className="block text-xs font-medium text-slate-700">
                  Measured Outcome / Metric
                </label>
                <input
                  type="text"
                  value={outcomeMetric}
                  onChange={(e) => setOutcomeMetric(e.target.value)}
                  placeholder="e.g. 99.98% delivery reliability · p95 latency 42ms"
                  className="w-full rounded-md border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 focus:border-blue-700 focus:outline-none"
                />
              </div>

              <div className="space-y-1">
                <label className="block text-xs font-medium text-slate-700">
                  Technical Summary & Trade-offs
                </label>
                <textarea
                  rows={2}
                  required
                  value={summary}
                  onChange={(e) => setSummary(e.target.value)}
                  placeholder="Describe the architecture, testing strategy, and problem solved..."
                  className="w-full rounded-md border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 focus:border-blue-700 focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                <div className="space-y-1">
                  <label className="block text-xs font-medium text-slate-700">
                    GitHub / Repo URL
                  </label>
                  <input
                    type="url"
                    value={repoUrl}
                    onChange={(e) => setRepoUrl(e.target.value)}
                    placeholder="https://github.com/..."
                    className="w-full rounded-md border border-slate-200 bg-white px-3 py-2 text-xs text-slate-900 focus:border-blue-700 focus:outline-none"
                  />
                </div>
                <div className="space-y-1">
                  <label className="block text-xs font-medium text-slate-700">
                    Live Demo URL
                  </label>
                  <input
                    type="url"
                    value={liveUrl}
                    onChange={(e) => setLiveUrl(e.target.value)}
                    placeholder="https://..."
                    className="w-full rounded-md border border-slate-200 bg-white px-3 py-2 text-xs text-slate-900 focus:border-blue-700 focus:outline-none"
                  />
                </div>
                <div className="space-y-1">
                  <label className="block text-xs font-medium text-slate-700">
                    Skills (comma separated)
                  </label>
                  <input
                    type="text"
                    value={skillsText}
                    onChange={(e) => setSkillsText(e.target.value)}
                    placeholder="TypeScript, Redis, Playwright"
                    className="w-full rounded-md border border-slate-200 bg-white px-3 py-2 text-xs text-slate-900 focus:border-blue-700 focus:outline-none"
                  />
                </div>
              </div>

              <div className="flex justify-end">
                <button
                  type="submit"
                  className="rounded-md bg-blue-700 px-4 py-2 text-xs font-medium text-white hover:bg-blue-800"
                >
                  Save Proof Artifact
                </button>
              </div>
            </form>
          )}

          {artifacts.length === 0 ? (
            <div className="p-8 text-center">
              <p className="text-sm font-medium text-slate-900">
                No engineering artifacts added yet
              </p>
              <p className="mt-1 text-xs text-slate-500">
                Add a repository, live demo, or architecture writeup to substantiate your resume claims.
              </p>
            </div>
          ) : (
            <div className="divide-y divide-slate-200">
              {artifacts.map((art) => (
                <div key={art.id} className="px-6 py-5 space-y-2.5">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <p className="text-xs text-slate-500">
                        {art.category} ·{' '}
                        <span className="font-mono text-emerald-700">
                          {art.outcomeMetric}
                        </span>
                      </p>
                      <h4 className="mt-0.5 font-display text-base font-semibold text-slate-900">
                        {art.title}
                      </h4>
                    </div>
                    <button
                      type="button"
                      onClick={() => onRemoveArtifact(art.id)}
                      className="rounded-md p-1.5 text-slate-400 hover:bg-slate-100 hover:text-red-700"
                      aria-label={`Remove ${art.title}`}
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>

                  <p className="text-sm text-slate-700 leading-relaxed">
                    {art.summary}
                  </p>

                  <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
                    <p className="font-mono text-xs text-slate-500">
                      {art.skills.join(' · ')}
                    </p>
                    <div className="flex items-center gap-4 text-xs font-medium">
                      {art.repoUrl && (
                        <a
                          href={art.repoUrl}
                          target="_blank"
                          rel="noreferrer"
                          className="inline-flex items-center gap-1 text-slate-700 hover:text-blue-700"
                        >
                          <span>Repository</span>
                          <ExternalLink className="h-3 w-3" />
                        </a>
                      )}
                      {art.liveUrl && (
                        <a
                          href={art.liveUrl}
                          target="_blank"
                          rel="noreferrer"
                          className="inline-flex items-center gap-1 text-blue-700 hover:text-blue-800"
                        >
                          <span>Live Demo</span>
                          <ExternalLink className="h-3 w-3" />
                        </a>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>

        {/* Right: Practical Technical Interview Prep */}
        <section className="lg:col-span-5 rounded-lg border border-slate-200 bg-white p-6 space-y-4">
          <div>
            <h3 className="font-display text-base font-semibold text-slate-900">
              Practical Interview Readiness
            </h3>
            <p className="mt-0.5 text-xs text-slate-500">
              Generate scenario-based technical questions grounded in your resume experience.
            </p>
          </div>

          <div className="flex flex-col gap-2 sm:flex-row">
            <select
              aria-label="Interview focus area"
              value={focusArea}
              onChange={(e) => setFocusArea(e.target.value)}
              className="flex-1 rounded-md border border-slate-200 bg-white px-3 py-2 text-xs font-medium text-slate-800 focus:border-blue-700 focus:outline-none"
            >
              {FOCUS_AREAS.map((area) => (
                <option key={area} value={area}>
                  {area}
                </option>
              ))}
            </select>
            <button
              type="button"
              onClick={() => onGenerateInterviewPrep(focusArea)}
              disabled={isGeneratingPrep}
              className="rounded-md bg-slate-900 px-3.5 py-2 text-xs font-medium text-white hover:bg-slate-800 disabled:opacity-50 whitespace-nowrap shrink-0"
            >
              {isGeneratingPrep ? 'Generating...' : 'Generate Prompts'}
            </button>
          </div>

          {prepError && (
            <div
              role="alert"
              className="flex items-start gap-2 rounded-md border border-red-200 bg-red-50 px-3 py-2.5 text-xs text-red-800"
            >
              <AlertCircle className="h-4 w-4 shrink-0 mt-0.5 text-red-600" />
              <span>{prepError}</span>
            </div>
          )}

          {isGeneratingPrep && (
            <div className="space-y-3 pt-2">
              {[0, 1, 2].map((idx) => (
                <div key={idx} className="space-y-1.5 border-t border-slate-100 pt-3">
                  <div className="h-3 w-24 rounded bg-slate-200" />
                  <div className="h-10 w-full rounded bg-slate-100" />
                </div>
              ))}
            </div>
          )}

          {!isGeneratingPrep && interviewQuestions.length === 0 && (
            <div className="border-t border-slate-200 pt-4 text-xs text-slate-500 leading-relaxed">
              Select a technical focus area above and click Generate Prompts to practice explaining architectural decisions from your resume.
            </div>
          )}

          {!isGeneratingPrep && interviewQuestions.length > 0 && (
            <div className="divide-y divide-slate-200 border-t border-slate-200">
              {interviewQuestions.map((item, idx) => (
                <div key={idx} className="py-4 space-y-1.5">
                  <p className="text-xs font-medium text-blue-700">{item.category}</p>
                  <p className="text-sm font-semibold text-slate-900 leading-snug">
                    {item.question}
                  </p>
                  <p className="text-xs text-slate-600">
                    Resume anchor: {item.contextFromResume}
                  </p>
                  <p className="text-xs text-slate-500">
                    Recruiter listens for: {item.recruiterSignal}
                  </p>
                </div>
              ))}
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
