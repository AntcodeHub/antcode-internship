import { Internship, InternshipMatch, StudentProfile } from '@/types';

function normalize(text: string): string {
  return text.toLowerCase().replace(/[^a-z0-9+#.\s]/g, ' ');
}

function extractInternshipSkills(internship: Internship): string[] {
  const blob = normalize(
    [
      internship.title,
      internship.description,
      ...(internship.requirements || []),
    ].join(' ')
  );
  const tokens = new Set<string>();
  const keywords = [
    'react', 'next', 'vue', 'angular', 'javascript', 'typescript', 'node', 'python',
    'java', 'go', 'rust', 'sql', 'mongodb', 'postgres', 'aws', 'docker', 'kubernetes',
    'figma', 'ui', 'ux', 'mobile', 'flutter', 'android', 'ios', 'ai', 'ml', 'machine learning',
    'cybersecurity', 'security', 'graphql', 'rest', 'api', 'tailwind', 'css', 'html',
  ];
  keywords.forEach((k) => {
    if (blob.includes(k)) tokens.add(k);
  });
  return [...tokens];
}

export function matchInternshipToStudent(
  internship: Internship,
  profile: StudentProfile
): Omit<InternshipMatch, 'internship'> {
  const required = extractInternshipSkills(internship);
  const studentSkills = (profile.skills || []).map((s) => normalize(s));

  const matchedSkills: string[] = [];
  const missingSkills: string[] = [];

  required.forEach((req) => {
    const hit = studentSkills.some((s) => s.includes(req) || req.includes(s));
    if (hit) matchedSkills.push(req);
    else missingSkills.push(req);
  });

  let matchPercent = 50;
  if (required.length > 0) {
    matchPercent = Math.round((matchedSkills.length / required.length) * 100);
  }
  matchPercent = Math.min(
    100,
    Math.round(matchPercent * 0.7 + (profile.readinessScore?.total || 0) * 0.3)
  );

  if (internship.featured) matchPercent = Math.min(100, matchPercent + 5);

  const suggestions: string[] = [];
  if (missingSkills.length > 0) {
    suggestions.push(`Learn ${missingSkills.slice(0, 2).join(' and ')} to improve your match.`);
  }
  if ((profile.projects?.length || 0) < 2) {
    suggestions.push('Add at least one project that uses the stack mentioned in this role.');
  }
  if (!profile.resumeUrl) {
    suggestions.push('Upload your resume to strengthen your application.');
  }

  return { matchPercent, matchedSkills, missingSkills, suggestions };
}

export function rankInternshipsForStudent(
  internships: Internship[],
  profile: StudentProfile
): InternshipMatch[] {
  return internships
    .filter((i) => i.status === 'approved' || !i.status)
    .map((internship) => ({
      internship,
      ...matchInternshipToStudent(internship, profile),
    }))
    .sort((a, b) => b.matchPercent - a.matchPercent);
}

export function getLearningRoadmap(
  match: InternshipMatch,
  profile: StudentProfile
): { gaps: string[]; tasks: string[]; projectIdea: string } {
  const gaps = match.missingSkills.length
    ? match.missingSkills
    : ['core skills for this role'];
  const tasks = gaps.map(
    (g) => `Complete a short course or tutorial on ${g} (freeCodeCamp, MDN, or official docs).`
  );
  const projectIdea = `Build a small portfolio project using ${gaps.slice(0, 2).join(' + ') || 'the required stack'} and link it on your GitHub${profile.githubUrl ? '' : ' profile'}.`;
  return { gaps, tasks, projectIdea };
}
