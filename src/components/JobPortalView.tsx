import { useMemo, useState } from 'react';
import {
  AlertCircle,
  Bookmark,
  Check,
  Copy,
  ExternalLink,
  Globe,
  Search,
  Send,
} from 'lucide-react';
import {
  ApplicationRecord,
  CompanyResearchResult,
  EngineeringTrack,
  JobListing,
  JobMatchResult,
  PayTier,
  ResumeAnalysis,
  WorkMode,
} from '../types';
import { computeQuickSkillOverlap } from '../utils/skillMatch';

interface JobPortalViewProps {
  jobs: JobListing[];
  analysis: ResumeAnalysis | null;
  matchResults: Record<string, JobMatchResult>;
  matchingJobId: string | null;
  matchError: string | null;
  onRunJobMatch: (job: JobListing) => void;
  jobCompanyResearch: Record<string, CompanyResearchResult>;
  researchingJobId: string | null;
  onResearchJobCompany: (job: JobListing) => void;
  applications: ApplicationRecord[];
  onSaveJob: (job: JobListing, matchScore: number | null) => void;
  onApplyJob: (job: JobListing, pitchNote: string, matchScore: number | null) => void;
  onGoToAnalyzer: () => void;
}

const PAY_TIERS: Array<'All' | PayTier> = [
  'All',
  'Basic / Entry',
  'Moderate',
  'High-Paying',
];

const WORK_MODES: Array<'All' | WorkMode> = ['All', 'Remote', 'Hybrid', 'On-site'];

const QUICK_SKILLS = [
  'All',
  'Python',
  'Java',
  'C++',
  'Communication',
  'TypeScript',
  'React',
  'SQL',
];

const TRACKS: Array<'All' | EngineeringTrack> = [
  'All',
  'Core Programming',
  'Full-Stack',
  'Backend & Systems',
  'Frontend & UI',
  'AI & Data',
  'Platform & DevOps',
];

function verdictColor(verdict: JobMatchResult['verdict']): string {
  if (verdict === 'Strong Match') return 'text-emerald-700';
  if (verdict === 'Good Fit') return 'text-blue-700';
  if (verdict === 'Stretch Role') return 'text-amber-700';
  return 'text-slate-600';
}

export function JobPortalView({
  jobs,
  analysis,
  matchResults,
  matchingJobId,
  matchError,
  onRunJobMatch,
  jobCompanyResearch,
  researchingJobId,
  onResearchJobCompany,
  applications,
  onSaveJob,
  onApplyJob,
  onGoToAnalyzer,
}: JobPortalViewProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [payTierFilter, setPayTierFilter] = useState<'All' | PayTier>('All');
  const [workModeFilter, setWorkModeFilter] = useState<'All' | WorkMode>('All');
  const [skillFilter, setSkillFilter] = useState<string>('All');
  const [trackFilter, setTrackFilter] = useState<'All' | EngineeringTrack>('All');
  const [selectedJobId, setSelectedJobId] = useState<string>(jobs[0]?.id ?? '');
  const [pitchDraft, setPitchDraft] = useState<Record<string, string>>({});
  const [copiedBulletKey, setCopiedBulletKey] = useState<string | null>(null);
  const [applySuccessId, setApplySuccessId] = useState<string | null>(null);

  const filteredJobs = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const list = jobs.filter((job) => {
      if (payTierFilter !== 'All' && job.payTier !== payTierFilter) return false;
      if (workModeFilter !== 'All' && job.workMode !== workModeFilter) return false;
      if (trackFilter !== 'All' && job.track !== trackFilter) return false;
      if (skillFilter !== 'All') {
        const sLower = skillFilter.toLowerCase();
        const hasSkill =
          job.requiredSkills.some((s) => s.toLowerCase().includes(sLower)) ||
          job.preferredSkills.some((s) => s.toLowerCase().includes(sLower));
        if (!hasSkill) return false;
      }
      if (!q) return true;
      return (
        job.title.toLowerCase().includes(q) ||
        job.company.toLowerCase().includes(q) ||
        job.location.toLowerCase().includes(q) ||
        job.requiredSkills.some((s) => s.toLowerCase().includes(q)) ||
        job.preferredSkills.some((s) => s.toLowerCase().includes(q))
      );
    });

    if (analysis) {
      return [...list].sort((a, b) => {
        const scoreA =
          matchResults[a.id]?.matchScore ??
          computeQuickSkillOverlap(analysis, a)?.quickPercent ??
          0;
        const scoreB =
          matchResults[b.id]?.matchScore ??
          computeQuickSkillOverlap(analysis, b)?.quickPercent ??
          0;
        return scoreB - scoreA;
      });
    }
    return list;
  }, [
    jobs,
    searchQuery,
    payTierFilter,
    workModeFilter,
    skillFilter,
    trackFilter,
    analysis,
    matchResults,
  ]);

  const activeJob =
    filteredJobs.find((j) => j.id === selectedJobId) ?? filteredJobs[0] ?? null;

  const activeMatch = activeJob ? matchResults[activeJob.id] ?? null : null;
  const activeWebResearch = activeJob ? jobCompanyResearch[activeJob.id] ?? null : null;
  const quickOverlap = activeJob ? computeQuickSkillOverlap(analysis, activeJob) : null;
  const activeApp = activeJob
    ? applications.find((a) => a.jobId === activeJob.id)
    : undefined;

  const currentPitch = activeJob
    ? pitchDraft[activeJob.id] ??
      activeMatch?.pitchSummary ??
      (analysis
        ? `Applying for ${activeJob.title} at ${activeJob.company}. My background in ${analysis.extractedSkills
            .slice(0, 4)
            .map((s) => s.name)
            .join(', ')} aligns directly with your engineering team priorities.`
        : '')
    : '';

  const handleCopy = async (text: string, key: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedBulletKey(key);
      setTimeout(() => setCopiedBulletKey(null), 1600);
    } catch {
      // Clipboard unavailable
    }
  };

  return (
    <div className="mx-auto max-w-[1280px] space-y-5">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h2 className="font-display text-2xl font-bold tracking-tight text-slate-900">
            Engineering Job Portal — Entry, Moderate & High-Paying Roles
          </h2>
          <p className="mt-1 text-sm text-slate-600">
            Filter by role level, programming language (Python, Java, C++), communication skills, and view how to tailor your resume per company.
          </p>
        </div>

        {!analysis && (
          <button
            type="button"
            onClick={onGoToAnalyzer}
            className="text-xs font-medium text-blue-700 hover:text-blue-800 underline underline-offset-4 whitespace-nowrap shrink-0"
          >
            Analyze a resume to unlock skill matching
          </button>
        )}
      </div>

      {/* Search & Multi-Tier Filters */}
      <div className="rounded-lg border border-slate-200 bg-white p-4 space-y-3">
        <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
          <div className="relative flex-1 max-w-md">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search role, company, or skill (e.g. Python, Java, C++, Google)"
              aria-label="Search job listings"
              className="w-full rounded-md border border-slate-200 bg-slate-50/70 pl-9 pr-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-700 focus:bg-white focus:outline-none focus:ring-1 focus:ring-blue-700"
            />
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <div
              className="flex items-center gap-1 rounded-lg bg-slate-100 p-1"
              role="group"
              aria-label="Filter by role and salary tier"
            >
              {PAY_TIERS.map((tier) => (
                <button
                  key={tier}
                  type="button"
                  onClick={() => setPayTierFilter(tier)}
                  className={`rounded-md px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                    payTierFilter === tier
                      ? 'bg-white text-slate-900 shadow-xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {tier === 'All' ? 'All Levels' : tier}
                </button>
              ))}
            </div>

            <div
              className="flex items-center gap-1 rounded-lg bg-slate-100 p-1"
              role="group"
              aria-label="Filter by work mode"
            >
              {WORK_MODES.map((mode) => (
                <button
                  key={mode}
                  type="button"
                  onClick={() => setWorkModeFilter(mode)}
                  className={`rounded-md px-2.5 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                    workModeFilter === mode
                      ? 'bg-white text-slate-900 shadow-xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {mode}
                </button>
              ))}
            </div>

            <select
              aria-label="Filter by engineering track"
              value={trackFilter}
              onChange={(e) =>
                setTrackFilter(e.target.value as 'All' | EngineeringTrack)
              }
              className="rounded-md border border-slate-200 bg-white px-3 py-2 text-xs font-medium text-slate-700 focus:border-blue-700 focus:outline-none"
            >
              {TRACKS.map((track) => (
                <option key={track} value={track}>
                  {track === 'All' ? 'All Tracks' : track}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Quick Programming & Communication Skill Filter */}
        <div className="flex flex-wrap items-center gap-1.5 border-t border-slate-100 pt-3">
          <span className="text-xs font-medium text-slate-500 mr-1">
            Skill filter:
          </span>
          {QUICK_SKILLS.map((skill) => (
            <button
              key={skill}
              type="button"
              onClick={() => setSkillFilter(skill)}
              className={`rounded-md px-2.5 py-1 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                skillFilter === skill
                  ? 'bg-blue-700 text-white'
                  : 'border border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
              }`}
            >
              {skill === 'All' ? 'All Skills' : skill}
            </button>
          ))}
        </div>
      </div>

      {filteredJobs.length === 0 ? (
        <div className="rounded-lg border border-slate-200 bg-white p-10 text-center">
          <p className="font-display text-base font-semibold text-slate-900">
            No roles match your current filters
          </p>
          <p className="mt-1 text-sm text-slate-600">
            Try clearing your search query or switching level and skill filters.
          </p>
          <button
            type="button"
            onClick={() => {
              setSearchQuery('');
              setPayTierFilter('All');
              setWorkModeFilter('All');
              setSkillFilter('All');
              setTrackFilter('All');
            }}
            className="mt-4 rounded-md border border-slate-200 px-4 py-2 text-xs font-medium text-slate-800 hover:bg-slate-50"
          >
            Reset Filters
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 items-start">
          {/* Left Master List */}
          <div className="lg:col-span-5 rounded-lg border border-slate-200 bg-white divide-y divide-slate-200">
            {filteredJobs.map((job) => {
              const isSelected = activeJob?.id === job.id;
              const aiMatch = matchResults[job.id];
              const overlap = computeQuickSkillOverlap(analysis, job);
              const appStatus = applications.find((a) => a.jobId === job.id)?.status;

              return (
                <button
                  key={job.id}
                  type="button"
                  onClick={() => setSelectedJobId(job.id)}
                  className={`w-full text-left px-5 py-4 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-blue-700 ${
                    isSelected ? 'bg-slate-50' : 'hover:bg-slate-50/70'
                  }`}
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <p className="text-xs text-slate-500 truncate">
                        {job.company} · {job.payTier} · {job.workMode}
                      </p>
                      <h3 className="mt-1 font-display text-sm font-semibold text-slate-900">
                        {job.title}
                      </h3>
                    </div>

                    {(aiMatch || overlap) && (
                      <span className="font-mono text-xs font-semibold text-slate-900 tabular-nums shrink-0">
                        {aiMatch
                          ? `${aiMatch.matchScore}% AI fit`
                          : `${overlap?.quickPercent}% overlap`}
                      </span>
                    )}
                  </div>

                  <div className="mt-2 flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500">
                    <span className="font-mono tabular-nums text-slate-700">
                      {job.salaryRange}
                    </span>
                    <span>
                      {appStatus
                        ? `Status: ${appStatus}`
                        : `${job.location} · ${job.postedAgo}`}
                    </span>
                  </div>
                </button>
              );
            })}
          </div>

          {/* Right Job Inspector & AI Fit Panel */}
          {activeJob && (
            <div className="lg:col-span-7 space-y-5">
              <div className="rounded-lg border border-slate-200 bg-white p-6 space-y-5">
                <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between border-b border-slate-200 pb-5">
                  <div className="space-y-1.5 min-w-0">
                    <p className="text-xs text-slate-500">
                      {activeJob.company} · {activeJob.companyStage} · {activeJob.location}
                    </p>
                    <h3 className="font-display text-xl font-bold text-slate-900">
                      {activeJob.title}
                    </h3>
                    <p className="font-mono text-xs text-slate-700 tabular-nums">
                      {activeJob.salaryRange} · {activeJob.payTier} · {activeJob.workMode} ·{' '}
                      {activeJob.track}
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={() =>
                        onSaveJob(
                          activeJob,
                          activeMatch?.matchScore ?? quickOverlap?.quickPercent ?? null
                        )
                      }
                      className="inline-flex items-center gap-1.5 rounded-md border border-slate-200 bg-white px-3 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50 whitespace-nowrap shrink-0"
                    >
                      <Bookmark className="h-3.5 w-3.5" />
                      <span>{activeApp ? 'Saved' : 'Save Role'}</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => onRunJobMatch(activeJob)}
                      disabled={matchingJobId === activeJob.id}
                      className="rounded-md bg-blue-700 px-3.5 py-2 text-xs font-medium text-white hover:bg-blue-800 disabled:opacity-50 whitespace-nowrap shrink-0"
                    >
                      {matchingJobId === activeJob.id
                        ? 'Evaluating Fit...'
                        : activeMatch
                          ? 'Refresh AI Match'
                          : 'Run AI Fit & Tailoring'}
                    </button>
                  </div>
                </div>

                {matchError && (
                  <div
                    role="alert"
                    className="flex items-center justify-between gap-2.5 rounded-md border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs text-red-800"
                  >
                    <div className="flex items-start gap-2.5">
                      <AlertCircle className="h-4 w-4 shrink-0 mt-0.5 text-red-600" />
                      <span>{matchError}</span>
                    </div>
                    <button
                      type="button"
                      onClick={() => onRunJobMatch(activeJob)}
                      disabled={matchingJobId === activeJob.id}
                      className="rounded-md border border-red-300 bg-white px-2.5 py-1 text-xs font-medium text-red-800 hover:bg-red-100 whitespace-nowrap shrink-0"
                    >
                      Try Again
                    </button>
                  </div>
                )}

                <div className="space-y-4 text-sm text-slate-700 leading-relaxed">
                  <p>{activeJob.summary}</p>

                  {/* Company Resume & Skills Suggestion Box */}
                  <div className="rounded-md border border-slate-200 bg-slate-50/70 p-4 space-y-2.5">
                    <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
                      <h4 className="text-xs font-semibold text-slate-900">
                        How to Build Your Resume for {activeJob.company}
                      </h4>
                      <button
                        type="button"
                        onClick={() => onResearchJobCompany(activeJob)}
                        disabled={researchingJobId === activeJob.id}
                        className="inline-flex items-center gap-1.5 text-xs font-medium text-blue-700 hover:text-blue-800 disabled:opacity-50 whitespace-nowrap shrink-0"
                      >
                        <Globe className="h-3.5 w-3.5" />
                        <span>
                          {researchingJobId === activeJob.id
                            ? 'Searching Web...'
                            : `Collect ${activeJob.company} Info from Google`}
                        </span>
                      </button>
                    </div>
                    <p className="text-xs text-slate-700 leading-relaxed">
                      {activeJob.howToMakeResume}
                    </p>
                    <div className="border-t border-slate-200 pt-2">
                      <p className="text-xs font-medium text-slate-800">
                        Communication & Collaboration Skills Asked:
                      </p>
                      <p className="mt-0.5 text-xs text-slate-600">
                        {activeJob.communicationSkills.join(' · ')}
                      </p>
                    </div>
                  </div>

                  {/* Live Google Search Grounded Results for this Company */}
                  {activeWebResearch && (
                    <div className="rounded-md border border-blue-200 bg-blue-50/40 p-4 space-y-3">
                      <div className="flex items-center justify-between gap-2">
                        <p className="text-xs font-semibold text-blue-900">
                          Google Search Hiring & Resume Notes — {activeWebResearch.companyName}
                        </p>
                        <span className="font-mono text-xs text-blue-700">
                          {activeWebResearch.webSources.length} sources
                        </span>
                      </div>
                      <div className="text-xs text-slate-700 leading-relaxed whitespace-pre-line">
                        {activeWebResearch.guideText}
                      </div>
                      {activeWebResearch.webSources.length > 0 && (
                        <div className="border-t border-blue-200/70 pt-2 space-y-1">
                          {activeWebResearch.webSources.map((src, i) => (
                            <a
                              key={i}
                              href={src.uri}
                              target="_blank"
                              rel="noreferrer"
                              className="flex items-center gap-1.5 text-xs text-blue-700 hover:underline break-all"
                            >
                              <ExternalLink className="h-3 w-3 shrink-0" />
                              <span>{src.title}</span>
                            </a>
                          ))}
                        </div>
                      )}
                    </div>
                  )}

                  <div className="border-t border-slate-100 pt-4">
                    <h4 className="text-xs font-semibold text-slate-900">
                      What you will build in the first 90 days
                    </h4>
                    <ul className="mt-2 space-y-1.5 list-disc pl-5 text-sm text-slate-700">
                      {activeJob.deliverables90Days.map((item, idx) => (
                        <li key={idx}>{item}</li>
                      ))}
                    </ul>
                  </div>

                  <div className="border-t border-slate-100 pt-4 space-y-2">
                    <h4 className="text-xs font-semibold text-slate-900">
                      Required & Preferred Stack
                    </h4>
                    <p className="font-mono text-xs text-slate-800">
                      Core: {activeJob.requiredSkills.join(' · ')}
                    </p>
                    <p className="font-mono text-xs text-slate-500">
                      Bonus: {activeJob.preferredSkills.join(' · ')}
                    </p>
                  </div>

                  <div className="border-t border-slate-100 pt-4">
                    <h4 className="text-xs font-semibold text-slate-900">
                      Recruiter Evaluation Focus
                    </h4>
                    <p className="mt-1 text-xs text-slate-600">
                      {activeJob.practicalExpectation}
                    </p>
                  </div>
                </div>
              </div>

              {/* AI Match & Tailoring Breakdown */}
              {matchingJobId === activeJob.id && (
                <div className="rounded-lg border border-slate-200 bg-white p-6 space-y-4">
                  <div className="h-5 w-52 rounded bg-slate-200" />
                  <div className="h-16 w-full rounded bg-slate-100" />
                  <div className="h-24 w-full rounded bg-slate-100" />
                </div>
              )}

              {activeMatch && matchingJobId !== activeJob.id && (
                <div className="rounded-lg border border-slate-200 bg-white p-6 space-y-5">
                  <div className="flex items-start justify-between gap-4 border-b border-slate-200 pb-4">
                    <div>
                      <p className="text-xs font-medium text-slate-500">
                        AI Resume-to-Role Comparison
                      </p>
                      <h4
                        className={`mt-0.5 font-display text-lg font-bold ${verdictColor(activeMatch.verdict)}`}
                      >
                        {activeMatch.verdict}
                      </h4>
                    </div>
                    <div className="text-right">
                      <span className="font-mono text-2xl font-semibold text-slate-900 tabular-nums">
                        {activeMatch.matchScore}%
                      </span>
                      <p className="text-xs text-slate-500">Estimated Fit</p>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 text-xs">
                    <div>
                      <p className="font-semibold text-emerald-700">
                        Matched Requirements ({activeMatch.matchedSkills.length})
                      </p>
                      <p className="mt-1 font-mono text-slate-700 leading-relaxed">
                        {activeMatch.matchedSkills.length > 0
                          ? activeMatch.matchedSkills.join(' · ')
                          : 'None directly detected'}
                      </p>
                    </div>
                    <div>
                      <p className="font-semibold text-amber-700">
                        Skills to Improve / Add ({activeMatch.missingSkills.length})
                      </p>
                      <p className="mt-1 font-mono text-slate-700 leading-relaxed">
                        {activeMatch.missingSkills.length > 0
                          ? activeMatch.missingSkills.join(' · ')
                          : 'No major core stack gaps'}
                      </p>
                    </div>
                  </div>

                  <div className="border-t border-slate-200 pt-4 space-y-3">
                    <h4 className="text-xs font-semibold text-slate-900">
                      Tailored Resume Bullets for {activeJob.company}
                    </h4>
                    <div className="divide-y divide-slate-100">
                      {activeMatch.tailoredBullets.map((item, idx) => {
                        const key = `${activeJob.id}-${idx}`;
                        return (
                          <div key={key} className="py-2.5 flex items-start justify-between gap-3">
                            <div className="space-y-0.5">
                              <p className="text-xs font-medium text-slate-500">
                                {item.focusArea}
                              </p>
                              <p className="text-sm text-slate-800">{item.bullet}</p>
                            </div>
                            <button
                              type="button"
                              onClick={() => handleCopy(item.bullet, key)}
                              className="rounded-md border border-slate-200 p-1.5 text-slate-500 hover:bg-slate-50 hover:text-slate-900 shrink-0"
                              aria-label="Copy tailored bullet"
                            >
                              {copiedBulletKey === key ? (
                                <Check className="h-3.5 w-3.5 text-emerald-600" />
                              ) : (
                                <Copy className="h-3.5 w-3.5" />
                              )}
                            </button>
                          </div>
                        );
                      })}
                    </div>
                  </div>

                  <div className="border-t border-slate-200 pt-4 space-y-2.5">
                    <h4 className="text-xs font-semibold text-slate-900">
                      Likely Technical Screen Questions
                    </h4>
                    <div className="space-y-3">
                      {activeMatch.interviewFocus.map((q, idx) => (
                        <div key={idx} className="text-sm">
                          <p className="text-xs font-medium text-slate-500">{q.topic}</p>
                          <p className="font-medium text-slate-900">{q.question}</p>
                          <p className="mt-0.5 text-xs text-slate-600">{q.whyTheyAsk}</p>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              )}

              {/* Quick Apply Form */}
              <div className="rounded-lg border border-slate-200 bg-white p-6 space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <h4 className="font-display text-sm font-semibold text-slate-900">
                    Submit Application to {activeJob.company}
                  </h4>
                  {activeApp && (
                    <span className="text-xs font-medium text-emerald-700">
                      Current status: {activeApp.status}
                    </span>
                  )}
                </div>

                <label
                  htmlFor="application-pitch"
                  className="block text-xs text-slate-600"
                >
                  Recruiter note highlighting practical experience & communication
                </label>
                <textarea
                  id="application-pitch"
                  rows={3}
                  value={currentPitch}
                  onChange={(e) =>
                    setPitchDraft((prev) => ({
                      ...prev,
                      [activeJob.id]: e.target.value,
                    }))
                  }
                  placeholder="Highlight a relevant project in Python/Java/C++, production system win, or communication strength..."
                  className="w-full rounded-md border border-slate-200 bg-slate-50/70 px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-700 focus:bg-white focus:outline-none focus:ring-1 focus:ring-blue-700"
                />

                <div className="flex items-center justify-between gap-3 pt-1">
                  <span className="text-xs text-slate-500">
                    {applySuccessId === activeJob.id
                      ? 'Application recorded in Applications Tracker.'
                      : 'Tracked locally in your Applications board.'}
                  </span>
                  <button
                    type="button"
                    onClick={() => {
                      onApplyJob(
                        activeJob,
                        currentPitch,
                        activeMatch?.matchScore ?? quickOverlap?.quickPercent ?? null
                      );
                      setApplySuccessId(activeJob.id);
                    }}
                    className="inline-flex items-center gap-1.5 rounded-md bg-slate-900 px-4 py-2 text-xs font-medium text-white hover:bg-slate-800 whitespace-nowrap shrink-0"
                  >
                    <Send className="h-3.5 w-3.5" />
                    <span>
                      {activeApp?.status === 'Applied'
                        ? 'Update Application'
                        : 'Submit Application'}
                    </span>
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
