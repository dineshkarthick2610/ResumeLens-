export type WorkspaceView = 'analyzer' | 'jobs' | 'showcase' | 'applications';

export type SkillCategory =
  | 'Languages'
  | 'Frameworks'
  | 'Cloud & Infra'
  | 'Data & Storage'
  | 'Testing & Ops'
  | 'Communication & Core';

export interface ExtractedSkill {
  name: string;
  category: SkillCategory;
  proficiencySignal: 'Production Proven' | 'Applied Project' | 'Listed Only';
}

export interface SubscoreDetail {
  score: number;
  rationale: string;
}

export interface PracticalProofAuditItem {
  dimension: string;
  status: 'Strong' | 'Moderate' | 'Missing';
  observation: string;
  recommendation: string;
}

export interface BulletRewrite {
  section: string;
  original: string;
  improved: string;
  reason: string;
}

export interface SkillImprovementStep {
  skill: string;
  currentGap: string;
  actionStep: string;
  resumeExample: string;
}

export interface CompanyTailoringGuide {
  company: string;
  roleFocus: string;
  keySkillsAsked: string[];
  howToStructureResume: string[];
  communicationTip: string;
}

export interface ResumeAnalysis {
  candidateName: string;
  currentTitle: string;
  experienceYears: string;
  summary: string;
  overallScore: number;
  subscores: {
    impactMetrics: SubscoreDetail;
    technicalDepth: SubscoreDetail;
    atsClarity: SubscoreDetail;
    practicalProof: SubscoreDetail;
  };
  extractedSkills: ExtractedSkill[];
  practicalProofAudit: PracticalProofAuditItem[];
  bulletRewrites: BulletRewrite[];
  missingKeywords: string[];
  topStrengths: string[];
  skillImprovementPlan: SkillImprovementStep[];
  companyTailoringGuide?: CompanyTailoringGuide;
  analyzedAt: string;
}

export interface WebSource {
  title: string;
  uri: string;
}

export interface CompanyResearchResult {
  companyName: string;
  targetRole: string;
  skillsToImprove: string[];
  guideText: string;
  webSources: WebSource[];
  fetchedAt: string;
}

export type WorkMode = 'Remote' | 'Hybrid' | 'On-site';
export type SeniorityLevel = 'Entry-Level' | 'Moderate' | 'Senior' | 'Staff';
export type PayTier = 'Basic / Entry' | 'Moderate' | 'High-Paying';
export type EngineeringTrack =
  | 'Full-Stack'
  | 'Backend & Systems'
  | 'Frontend & UI'
  | 'AI & Data'
  | 'Platform & DevOps'
  | 'Core Programming';

export interface JobListing {
  id: string;
  title: string;
  company: string;
  companyStage: string;
  location: string;
  workMode: WorkMode;
  seniority: SeniorityLevel;
  payTier: PayTier;
  track: EngineeringTrack;
  salaryRange: string;
  postedAgo: string;
  summary: string;
  requiredSkills: string[];
  preferredSkills: string[];
  communicationSkills: string[];
  deliverables90Days: string[];
  practicalExpectation: string;
  howToMakeResume: string;
}

export interface TailoredBullet {
  focusArea: string;
  bullet: string;
}

export interface InterviewFocusItem {
  topic: string;
  question: string;
  whyTheyAsk: string;
}

export interface JobMatchResult {
  jobId: string;
  matchScore: number;
  verdict: 'Strong Match' | 'Good Fit' | 'Stretch Role' | 'Low Overlap';
  matchedSkills: string[];
  missingSkills: string[];
  tailoredBullets: TailoredBullet[];
  pitchSummary: string;
  interviewFocus: InterviewFocusItem[];
}

export interface SkillArtifact {
  id: string;
  title: string;
  category: 'Production System' | 'Open Source' | 'Architecture Note' | 'Benchmark';
  summary: string;
  outcomeMetric: string;
  repoUrl: string;
  liveUrl: string;
  skills: string[];
}

export type ApplicationStatus =
  | 'Saved'
  | 'Applied'
  | 'Technical Screen'
  | 'Final Round'
  | 'Offer';

export interface ApplicationRecord {
  jobId: string;
  jobTitle: string;
  company: string;
  salaryRange: string;
  workMode: WorkMode;
  status: ApplicationStatus;
  matchScore: number | null;
  pitchNote: string;
  updatedAt: string;
}

export interface InterviewPrepQuestion {
  category: string;
  question: string;
  contextFromResume: string;
  recruiterSignal: string;
}

export interface SampleResume {
  id: string;
  label: string;
  roleFocus: string;
  targetCompany: string;
  content: string;
}
