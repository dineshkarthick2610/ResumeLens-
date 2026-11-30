import { JobListing, ResumeAnalysis } from '../types';

export function computeQuickSkillOverlap(
  analysis: ResumeAnalysis | null,
  job: JobListing
): { matched: string[]; missing: string[]; quickPercent: number } | null {
  if (!analysis) return null;

  const candidateSkillSet = new Set(
    analysis.extractedSkills.map((s) => s.name.toLowerCase().trim())
  );

  const matched: string[] = [];
  const missing: string[] = [];

  for (const req of job.requiredSkills) {
    const reqLower = req.toLowerCase();
    const isMatch = Array.from(candidateSkillSet).some(
      (cs) => cs === reqLower || cs.includes(reqLower) || reqLower.includes(cs)
    );
    if (isMatch) {
      matched.push(req);
    } else {
      missing.push(req);
    }
  }

  const total = job.requiredSkills.length || 1;
  const quickPercent = Math.round((matched.length / total) * 100);
  return { matched, missing, quickPercent };
}

export function formatShortDate(iso: string): string {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return 'Recently';
  return d.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
}
