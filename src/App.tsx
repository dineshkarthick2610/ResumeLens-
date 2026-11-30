import { useEffect, useState } from 'react';
import { ApplicationsView } from './components/ApplicationsView';
import { JobPortalView } from './components/JobPortalView';
import { ResumeAnalyzerView } from './components/ResumeAnalyzerView';
import { Sidebar } from './components/Sidebar';
import { SkillShowcaseView } from './components/SkillShowcaseView';
import { TopBar } from './components/TopBar';
import { JOB_LISTINGS } from './data/jobs';
import { SAMPLE_RESUMES } from './data/sampleResumes';
import {
  ApplicationRecord,
  ApplicationStatus,
  CompanyResearchResult,
  InterviewPrepQuestion,
  JobListing,
  JobMatchResult,
  ResumeAnalysis,
  SkillArtifact,
  WorkspaceView,
} from './types';

const STORAGE_APPS_KEY = 'resumelens_applications_v1';
const STORAGE_ARTIFACTS_KEY = 'resumelens_artifacts_v1';

const DEFAULT_ARTIFACTS: SkillArtifact[] = [
  {
    id: 'artifact-idempotent-ledger',
    title: 'Idempotent Webhook & Settlement Pipeline',
    category: 'Production System',
    summary:
      'Designed Redis distributed lock and PostgreSQL serializable transaction guards for high-volume payment webhook ingestion, eliminating duplicate settlement entries.',
    outcomeMetric: '99.98% delivery reliability · p95 latency 44ms',
    repoUrl: 'https://github.com/example/idempotent-ledger',
    liveUrl: '',
    skills: ['TypeScript', 'Node.js', 'PostgreSQL', 'Redis'],
  },
  {
    id: 'artifact-path-visualizer',
    title: 'C++ & Python Algorithmic Path Benchmark',
    category: 'Benchmark',
    summary:
      'Implemented Dijkstra and A* shortest-path solvers in C++ with an automated Python visualization harness comparing execution latencies across 1,000 graph topologies.',
    outcomeMetric: '3.8x faster C++ core · 100% unit test coverage',
    repoUrl: 'https://github.com/example/cpp-path-bench',
    liveUrl: '',
    skills: ['C++', 'Python', 'Data Structures', 'Communication'],
  },
];

export default function App() {
  const [activeView, setActiveView] = useState<WorkspaceView>('analyzer');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const [resumeText, setResumeText] = useState<string>(SAMPLE_RESUMES[0].content);
  const [uploadedFile, setUploadedFile] = useState<{
    name: string;
    mimeType: string;
    base64: string;
  } | null>(null);
  const [targetRole, setTargetRole] = useState<string>(SAMPLE_RESUMES[0].roleFocus);
  const [targetCompany, setTargetCompany] = useState<string>(
    SAMPLE_RESUMES[0].targetCompany
  );
  const [skillsToImprove, setSkillsToImprove] = useState<string[]>([
    'Python',
    'Communication',
    'System Design',
  ]);

  const [analysis, setAnalysis] = useState<ResumeAnalysis | null>(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [analyzeError, setAnalyzeError] = useState<string | null>(null);

  const [companyResearch, setCompanyResearch] =
    useState<CompanyResearchResult | null>(null);
  const [isResearchingCompany, setIsResearchingCompany] = useState(false);
  const [researchError, setResearchError] = useState<string | null>(null);

  const [jobCompanyResearch, setJobCompanyResearch] = useState<
    Record<string, CompanyResearchResult>
  >({});
  const [researchingJobId, setResearchingJobId] = useState<string | null>(null);

  const [matchResults, setMatchResults] = useState<Record<string, JobMatchResult>>({});
  const [matchingJobId, setMatchingJobId] = useState<string | null>(null);
  const [matchError, setMatchError] = useState<string | null>(null);

  const [interviewQuestions, setInterviewQuestions] = useState<InterviewPrepQuestion[]>(
    []
  );
  const [isGeneratingPrep, setIsGeneratingPrep] = useState(false);
  const [prepError, setPrepError] = useState<string | null>(null);

  const [applications, setApplications] = useState<ApplicationRecord[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_APPS_KEY);
      if (saved) return JSON.parse(saved) as ApplicationRecord[];
    } catch {
      // Ignore storage failure
    }
    return [];
  });

  const [artifacts, setArtifacts] = useState<SkillArtifact[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_ARTIFACTS_KEY);
      if (saved) return JSON.parse(saved) as SkillArtifact[];
    } catch {
      // Ignore storage failure
    }
    return DEFAULT_ARTIFACTS;
  });

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_APPS_KEY, JSON.stringify(applications));
    } catch {
      // Ignore storage failure
    }
  }, [applications]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_ARTIFACTS_KEY, JSON.stringify(artifacts));
    } catch {
      // Ignore storage failure
    }
  }, [artifacts]);

  const handleToggleImproveSkill = (skill: string) => {
    setSkillsToImprove((prev) =>
      prev.includes(skill) ? prev.filter((s) => s !== skill) : [...prev, skill]
    );
  };

  const handleAddCustomImproveSkill = (skill: string) => {
    setSkillsToImprove((prev) =>
      prev.some((s) => s.toLowerCase() === skill.toLowerCase())
        ? prev
        : [...prev, skill]
    );
  };

  const handleRunAnalysis = async () => {
    setAnalyzeError(null);
    setIsAnalyzing(true);

    try {
      const response = await fetch('/api/analyze-resume', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          resumeText,
          targetRole,
          targetCompany,
          skillsToImprove,
          fileData: uploadedFile
            ? { mimeType: uploadedFile.mimeType, base64: uploadedFile.base64 }
            : undefined,
        }),
      });

      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.error || 'Resume analysis failed.');
      }

      setAnalysis(data as ResumeAnalysis);
      setMatchResults({});
    } catch (err) {
      setAnalyzeError(
        err instanceof Error ? err.message : 'Unable to analyze resume.'
      );
    } finally {
      setIsAnalyzing(false);
    }
  };

  const handleRunCompanyResearch = async () => {
    setResearchError(null);
    setIsResearchingCompany(true);

    try {
      const response = await fetch('/api/company-research', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          companyName: targetCompany || 'Google',
          targetRole: targetRole || 'Software Engineer',
          skillsToImprove,
          resumeText,
        }),
      });

      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.error || 'Company web research failed.');
      }

      setCompanyResearch(data as CompanyResearchResult);
    } catch (err) {
      setResearchError(
        err instanceof Error ? err.message : 'Unable to search company guidelines.'
      );
    } finally {
      setIsResearchingCompany(false);
    }
  };

  const handleResearchJobCompany = async (job: JobListing) => {
    setMatchError(null);
    setResearchingJobId(job.id);

    try {
      const response = await fetch('/api/company-research', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          companyName: job.company,
          targetRole: job.title,
          skillsToImprove:
            skillsToImprove.length > 0 ? skillsToImprove : job.requiredSkills.slice(0, 4),
          resumeText,
        }),
      });

      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.error || 'Company web research failed.');
      }

      setJobCompanyResearch((prev) => ({
        ...prev,
        [job.id]: data as CompanyResearchResult,
      }));
    } catch (err) {
      setMatchError(
        err instanceof Error ? err.message : 'Unable to fetch company hiring notes.'
      );
    } finally {
      setResearchingJobId(null);
    }
  };

  const handleRunJobMatch = async (job: JobListing) => {
    setMatchError(null);
    setMatchingJobId(job.id);

    try {
      const response = await fetch('/api/match-job', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          resumeText,
          fileData: uploadedFile
            ? { mimeType: uploadedFile.mimeType, base64: uploadedFile.base64 }
            : undefined,
          job,
        }),
      });

      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.error || 'Job match evaluation failed.');
      }

      const result = data as JobMatchResult;
      setMatchResults((prev) => ({
        ...prev,
        [job.id]: result,
      }));
    } catch (err) {
      setMatchError(
        err instanceof Error ? err.message : 'Unable to run job match.'
      );
    } finally {
      setMatchingJobId(null);
    }
  };

  const handleGenerateInterviewPrep = async (focusArea: string) => {
    setPrepError(null);
    setIsGeneratingPrep(true);

    try {
      const response = await fetch('/api/interview-prep', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          resumeText,
          fileData: uploadedFile
            ? { mimeType: uploadedFile.mimeType, base64: uploadedFile.base64 }
            : undefined,
          focusArea,
          targetRole: targetRole || analysis?.currentTitle,
        }),
      });

      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.error || 'Failed to generate interview prompts.');
      }

      setInterviewQuestions((data.questions ?? []) as InterviewPrepQuestion[]);
    } catch (err) {
      setPrepError(
        err instanceof Error ? err.message : 'Unable to generate interview prompts.'
      );
    } finally {
      setIsGeneratingPrep(false);
    }
  };

  const handleSaveJob = (job: JobListing, matchScore: number | null) => {
    setApplications((prev) => {
      const existing = prev.find((a) => a.jobId === job.id);
      if (existing) return prev;
      const next: ApplicationRecord = {
        jobId: job.id,
        jobTitle: job.title,
        company: job.company,
        salaryRange: job.salaryRange,
        workMode: job.workMode,
        status: 'Saved',
        matchScore,
        pitchNote: '',
        updatedAt: new Date().toISOString(),
      };
      return [next, ...prev];
    });
  };

  const handleApplyJob = (
    job: JobListing,
    pitchNote: string,
    matchScore: number | null
  ) => {
    setApplications((prev) => {
      const existing = prev.find((a) => a.jobId === job.id);
      const updatedRecord: ApplicationRecord = {
        jobId: job.id,
        jobTitle: job.title,
        company: job.company,
        salaryRange: job.salaryRange,
        workMode: job.workMode,
        status: existing && existing.status !== 'Saved' ? existing.status : 'Applied',
        matchScore: matchScore ?? existing?.matchScore ?? null,
        pitchNote: pitchNote.trim(),
        updatedAt: new Date().toISOString(),
      };
      if (existing) {
        return prev.map((a) => (a.jobId === job.id ? updatedRecord : a));
      }
      return [updatedRecord, ...prev];
    });
  };

  const handleUpdateApplicationStatus = (
    jobId: string,
    status: ApplicationStatus
  ) => {
    setApplications((prev) =>
      prev.map((a) =>
        a.jobId === jobId
          ? { ...a, status, updatedAt: new Date().toISOString() }
          : a
      )
    );
  };

  const handleRemoveApplication = (jobId: string) => {
    setApplications((prev) => prev.filter((a) => a.jobId !== jobId));
  };

  const handleAddArtifact = (artifact: Omit<SkillArtifact, 'id'>) => {
    setArtifacts((prev) => [
      { ...artifact, id: `artifact-${Date.now()}` },
      ...prev,
    ]);
  };

  const handleRemoveArtifact = (id: string) => {
    setArtifacts((prev) => prev.filter((a) => a.id !== id));
  };

  const topBarAction = (() => {
    if (activeView === 'analyzer') {
      return {
        label: isAnalyzing ? 'Analyzing...' : 'Analyze Resume',
        onClick: handleRunAnalysis,
        disabled:
          isAnalyzing ||
          (resumeText.trim().length < 40 && !uploadedFile),
      };
    }
    if (activeView === 'jobs') {
      return {
        label: 'View Applications',
        onClick: () => setActiveView('applications'),
        disabled: false,
      };
    }
    if (activeView === 'showcase') {
      return {
        label: 'Browse Matching Jobs',
        onClick: () => setActiveView('jobs'),
        disabled: false,
      };
    }
    return {
      label: 'Explore Jobs',
      onClick: () => setActiveView('jobs'),
      disabled: false,
    };
  })();

  return (
    <div className="min-h-screen flex bg-slate-50 text-slate-900">
      <Sidebar
        activeView={activeView}
        onSelectView={setActiveView}
        analysis={analysis}
        applicationCount={applications.length}
        jobCount={JOB_LISTINGS.length}
        mobileOpen={mobileMenuOpen}
        onCloseMobile={() => setMobileMenuOpen(false)}
      />

      <div className="flex-1 min-w-0 flex flex-col">
        <TopBar
          activeView={activeView}
          onOpenMobileMenu={() => setMobileMenuOpen(true)}
          primaryActionLabel={topBarAction.label}
          onPrimaryAction={topBarAction.onClick}
          primaryActionDisabled={topBarAction.disabled}
        />

        <main className="flex-1 px-5 py-6 lg:px-8 lg:py-8">
          {activeView === 'analyzer' && (
            <ResumeAnalyzerView
              resumeText={resumeText}
              onChangeResumeText={setResumeText}
              uploadedFileName={uploadedFile?.name ?? null}
              onFileSelected={setUploadedFile}
              targetRole={targetRole}
              onChangeTargetRole={setTargetRole}
              targetCompany={targetCompany}
              onChangeTargetCompany={setTargetCompany}
              skillsToImprove={skillsToImprove}
              onToggleImproveSkill={handleToggleImproveSkill}
              onAddCustomImproveSkill={handleAddCustomImproveSkill}
              analysis={analysis}
              isAnalyzing={isAnalyzing}
              error={analyzeError}
              onRunAnalysis={handleRunAnalysis}
              companyResearch={companyResearch}
              isResearchingCompany={isResearchingCompany}
              researchError={researchError}
              onRunCompanyResearch={handleRunCompanyResearch}
              onNavigateToJobs={() => setActiveView('jobs')}
              onNavigateToShowcase={() => setActiveView('showcase')}
            />
          )}

          {activeView === 'jobs' && (
            <JobPortalView
              jobs={JOB_LISTINGS}
              analysis={analysis}
              matchResults={matchResults}
              matchingJobId={matchingJobId}
              matchError={matchError}
              onRunJobMatch={handleRunJobMatch}
              jobCompanyResearch={jobCompanyResearch}
              researchingJobId={researchingJobId}
              onResearchJobCompany={handleResearchJobCompany}
              applications={applications}
              onSaveJob={handleSaveJob}
              onApplyJob={handleApplyJob}
              onGoToAnalyzer={() => setActiveView('analyzer')}
            />
          )}

          {activeView === 'showcase' && (
            <SkillShowcaseView
              analysis={analysis}
              artifacts={artifacts}
              onAddArtifact={handleAddArtifact}
              onRemoveArtifact={handleRemoveArtifact}
              interviewQuestions={interviewQuestions}
              isGeneratingPrep={isGeneratingPrep}
              prepError={prepError}
              onGenerateInterviewPrep={handleGenerateInterviewPrep}
              onGoToAnalyzer={() => setActiveView('analyzer')}
            />
          )}

          {activeView === 'applications' && (
            <ApplicationsView
              applications={applications}
              onUpdateStatus={handleUpdateApplicationStatus}
              onRemoveApplication={handleRemoveApplication}
              onBrowseJobs={() => setActiveView('jobs')}
            />
          )}
        </main>
      </div>
    </div>
  );
}
