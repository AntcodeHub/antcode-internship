import { calculateIRS } from '@/lib/irs';
import { CareerGoal, SkillEntry, SkillLevel, StudentProfile } from '@/types';

const CAREER_LABELS: Record<CareerGoal, string> = {
  frontend: 'Frontend Developer',
  backend: 'Backend Developer',
  fullstack: 'Fullstack Developer',
  ai: 'AI / Machine Learning Engineer',
  cybersecurity: 'Cybersecurity Analyst',
  mobile: 'Mobile Developer',
  design: 'UI/UX Designer',
};

const CAREER_SKILL_HINTS: Record<CareerGoal, string[]> = {
  frontend: ['react', 'javascript', 'typescript', 'css', 'html', 'next', 'vue', 'tailwind'],
  backend: ['node', 'python', 'java', 'api', 'sql', 'postgres', 'django', 'spring'],
  fullstack: ['react', 'node', 'typescript', 'sql', 'api', 'next'],
  ai: ['python', 'machine learning', 'tensorflow', 'pytorch', 'nlp', 'ai', 'ml'],
  cybersecurity: ['security', 'network', 'linux', 'penetration', 'cryptography'],
  mobile: ['flutter', 'react native', 'swift', 'kotlin', 'android', 'ios'],
  design: ['figma', 'ui', 'ux', 'design', 'prototype'],
};

function inferSkillLevel(
  skill: string,
  profile: StudentProfile
): { level: SkillLevel; verified: boolean; evidence: SkillEntry['evidence'] } {
  const verified = (profile.verifiedCertifications || []).some(
    (c) => c.toLowerCase() === skill.toLowerCase()
  );
  const projectHits = (profile.projects || []).filter((p) =>
    p.tech?.some((t) => t.toLowerCase().includes(skill.toLowerCase())) ||
    p.title?.toLowerCase().includes(skill.toLowerCase())
  ).length;

  const evidence: SkillEntry['evidence'] = [];
  if (verified) evidence.push('certification');
  if (projectHits > 0) evidence.push('project');
  if (profile.githubUrl) evidence.push('github');

  let level: SkillLevel = 'Beginner';
  if (verified && projectHits >= 2) level = 'Advanced';
  else if (verified || projectHits >= 2) level = 'Intermediate';
  else if (projectHits >= 1) level = 'Beginner';

  return { level, verified, evidence };
}

export function buildSkillPassport(profile: StudentProfile): SkillEntry[] {
  const skills = profile.skills || [];
  return skills.map((name) => {
    const { level, verified, evidence } = inferSkillLevel(name, profile);
    return { name, level, verified, evidence };
  });
}

export function computeProfileCompletion(profile: Partial<StudentProfile>): number {
  let score = 0;
  if (profile.fullName) score += 10;
  if (profile.bio && profile.bio.length > 20) score += 15;
  if (profile.university) score += 10;
  if (profile.department) score += 10;
  if (profile.level) score += 10;
  if (profile.careerGoal) score += 10;
  if ((profile.skills?.length || 0) >= 3) score += 15;
  if ((profile.projects?.length || 0) >= 1) score += 15;
  if (profile.githubUrl || profile.linkedinUrl) score += 10;
  if (profile.resumeUrl) score += 5;
  return Math.min(score, 100);
}

export function generateAiSkillSummary(profile: StudentProfile): string {
  const irs = calculateIRS(profile);
  const goal = profile.careerGoal ? CAREER_LABELS[profile.careerGoal] : 'technology';
  const topSkills = (profile.skills || []).slice(0, 5).join(', ') || 'emerging skills';
  const projectCount = profile.projects?.length || 0;
  return `${profile.fullName || 'This student'} is building toward a ${goal} path with strengths in ${topSkills}. With ${projectCount} portfolio project(s) and an IRS of ${irs.total}/100, they show ${irs.total >= 70 ? 'strong' : irs.total >= 45 ? 'growing' : 'early-stage'} internship readiness.`;
}

export function getRoleReadinessPercent(
  profile: StudentProfile,
  goal?: CareerGoal
): { role: string; percent: number; matched: string[]; gaps: string[] } {
  const career = goal || profile.careerGoal || 'fullstack';
  const hints = CAREER_SKILL_HINTS[career] || [];
  const studentSkills = (profile.skills || []).map((s) => s.toLowerCase());

  const matched = hints.filter((h) =>
    studentSkills.some((s) => s.includes(h) || h.includes(s))
  );
  const gaps = hints.filter((h) => !matched.includes(h)).slice(0, 5);
  const percent = hints.length > 0 ? Math.round((matched.length / hints.length) * 100) : 0;

  return {
    role: CAREER_LABELS[career],
    percent: Math.min(percent + Math.round(calculateIRS(profile).total * 0.2), 100),
    matched: matched.map((m) => m.charAt(0).toUpperCase() + m.slice(1)),
    gaps: gaps.map((g) => g.charAt(0).toUpperCase() + g.slice(1)),
  };
}

export { CAREER_LABELS, CAREER_SKILL_HINTS };
