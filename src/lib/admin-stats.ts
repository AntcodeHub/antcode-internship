import {
  Application,
  Company,
  Internship,
  StudentProfile,
} from '@/types';

const SKILL_BUCKETS = [
  'frontend',
  'backend',
  'fullstack',
  'ai',
  'mobile',
  'design',
  'devops',
  'data',
] as const;

function toDate(value: unknown): Date | null {
  if (!value) return null;
  if (typeof (value as { toDate?: () => Date }).toDate === 'function') {
    return (value as { toDate: () => Date }).toDate();
  }
  const d = new Date(value as string);
  return Number.isNaN(d.getTime()) ? null : d;
}

function daysAgo(n: number) {
  const d = new Date();
  d.setDate(d.getDate() - n);
  return d;
}

function categorizeSkill(skill: string): string {
  const s = skill.toLowerCase();
  if (/react|vue|angular|css|html|frontend|next\.?js|tailwind/.test(s)) return 'frontend';
  if (/node|python|java|go|rust|backend|api|django|spring/.test(s)) return 'backend';
  if (/machine learning|ml|ai|tensorflow|pytorch|nlp|llm/.test(s)) return 'ai';
  if (/flutter|react native|ios|android|swift|kotlin|mobile/.test(s)) return 'mobile';
  if (/figma|ui|ux|design/.test(s)) return 'design';
  if (/docker|kubernetes|aws|devops|ci\/cd/.test(s)) return 'devops';
  if (/sql|data|analytics|pandas/.test(s)) return 'data';
  if (/fullstack|full-stack/.test(s)) return 'fullstack';
  return 'other';
}

export function computeInternshipPerformance(
  internshipId: string,
  applications: Application[]
) {
  const apps = applications.filter((a) => a.internshipId === internshipId);
  const accepted = apps.filter((a) => a.status === 'Accepted').length;
  const interviews = apps.filter((a) => a.status === 'Interview').length;
  const rejected = apps.filter((a) => a.status === 'Rejected').length;
  const total = apps.length;
  return {
    applicationsCount: total,
    acceptedCount: accepted,
    interviewCount: interviews,
    rejectedCount: rejected,
    acceptanceRate: total > 0 ? Math.round((accepted / total) * 100) : 0,
    engagementScore: total > 0 ? Math.round(((interviews + accepted) / total) * 100) : 0,
  };
}

export function detectSpamApplications(applications: Application[]) {
  const spamIds = new Set<string>();
  const byStudent = new Map<string, Application[]>();

  applications.forEach((app) => {
    const list = byStudent.get(app.studentId) || [];
    list.push(app);
    byStudent.set(app.studentId, list);
  });

  const oneDayAgo = daysAgo(1);

  byStudent.forEach((apps) => {
    const recent = apps.filter((a) => {
      const d = toDate(a.appliedAt);
      return d && d >= oneDayAgo;
    });
    if (recent.length >= 8) {
      recent.forEach((a) => spamIds.add(a.id));
    }

    const byInternship = new Map<string, number>();
    apps.forEach((a) => {
      byInternship.set(a.internshipId, (byInternship.get(a.internshipId) || 0) + 1);
    });
    byInternship.forEach((count, internshipId) => {
      if (count > 1) {
        apps
          .filter((a) => a.internshipId === internshipId)
          .forEach((a) => spamIds.add(a.id));
      }
    });
  });

  return spamIds;
}

export function computeStudentAnalytics(students: StudentProfile[]) {
  const skillDistribution: Record<string, number> = {};
  SKILL_BUCKETS.forEach((b) => {
    skillDistribution[b] = 0;
  });
  skillDistribution.other = 0;

  let totalIrs = 0;
  let irsCount = 0;
  const topPerformers: { userId: string; fullName: string; score: number; tier: string }[] = [];

  students.forEach((s) => {
    (s.skills || []).forEach((skill) => {
      const bucket = categorizeSkill(skill);
      skillDistribution[bucket] = (skillDistribution[bucket] || 0) + 1;
    });
    const score = s.readinessScore?.total ?? 0;
    if (score > 0) {
      totalIrs += score;
      irsCount += 1;
    }
    topPerformers.push({
      userId: s.userId,
      fullName: s.fullName,
      score,
      tier: s.tier,
    });
  });

  topPerformers.sort((a, b) => b.score - a.score);

  const activeStudents = students.filter((s) => s.isActive !== false).length;
  const verifiedStudents = students.filter((s) => s.isVerified).length;
  const avgCompletion =
    students.length > 0
      ? Math.round(
          students.reduce((sum, s) => sum + (s.completionPercentage || 0), 0) / students.length
        )
      : 0;

  return {
    total: students.length,
    active: activeStudents,
    verified: verifiedStudents,
    avgReadinessScore: irsCount > 0 ? Math.round(totalIrs / irsCount) : 0,
    avgProfileCompletion: avgCompletion,
    skillDistribution,
    topPerformers: topPerformers.slice(0, 10),
  };
}

export function computeCompanyAnalytics(
  companies: Company[],
  internships: Internship[],
  applications: Application[]
) {
  const thirtyDaysAgo = daysAgo(30);
  const postingFrequency = companies.map((c) => {
    const posts = internships.filter((i) => i.companyId === c.userId);
    const recentPosts = posts.filter((i) => {
      const d = toDate(i.createdAt);
      return d && d >= thirtyDaysAgo;
    });
    const companyApps = applications.filter((a) => a.companyId === c.userId);
    const accepted = companyApps.filter((a) => a.status === 'Accepted').length;
    const hiringRate =
      companyApps.length > 0 ? Math.round((accepted / companyApps.length) * 100) : 0;

    return {
      userId: c.userId,
      companyName: c.companyName,
      totalPostings: posts.length,
      recentPostings: recentPosts.length,
      applicationsReceived: companyApps.length,
      hiringSuccessRate: hiringRate,
      isVerified: c.isVerified ?? c.verified,
      isActive: c.isActive !== false,
      suspicious:
        !c.isVerified &&
        posts.length > 5 &&
        hiringRate === 0 &&
        companyApps.length > 20,
    };
  });

  return {
    total: companies.length,
    verified: companies.filter((c) => c.isVerified || c.verified).length,
    active: companies.filter((c) => c.isActive !== false).length,
    suspiciousCount: postingFrequency.filter((c) => c.suspicious).length,
    postingFrequency: postingFrequency.sort((a, b) => b.recentPostings - a.recentPostings),
  };
}

export function computePlatformAnalytics(
  students: StudentProfile[],
  companies: Company[],
  internships: Internship[],
  applications: Application[],
  usersCount: number
) {
  const thirtyDaysAgo = daysAgo(30);
  const activeStudents = students.filter((s) => {
    const d = toDate(s.createdAt);
    return s.isActive !== false && d && d >= thirtyDaysAgo;
  }).length;

  const recentInternships = internships.filter((i) => {
    const d = toDate(i.createdAt);
    return d && d >= thirtyDaysAgo;
  }).length;

  const recentApplications = applications.filter((a) => {
    const d = toDate(a.appliedAt);
    return d && d >= thirtyDaysAgo;
  }).length;

  const accepted = applications.filter((a) => a.status === 'Accepted').length;
  const appToAccept =
    applications.length > 0 ? Math.round((accepted / applications.length) * 100) : 0;

  const studentsWithApps = new Set(applications.map((a) => a.studentId)).size;
  const studentToApplication =
    students.length > 0 ? Math.round((studentsWithApps / students.length) * 100) : 0;

  return {
    totalUsers: usersCount,
    totalStudents: students.length,
    totalCompanies: companies.length,
    dauEstimate: activeStudents,
    mauEstimate: activeStudents,
    internshipGrowth30d: recentInternships,
    applicationVolume30d: recentApplications,
    conversionStudentToApplication: studentToApplication,
    conversionApplicationToAcceptance: appToAccept,
    pendingInternships: internships.filter((i) => i.status === 'pending').length,
    featuredInternships: internships.filter((i) => i.featured).length,
  };
}

export function computeApplicationPipeline(applications: Application[]) {
  const stages: Application['status'][] = [
    'Applied',
    'Under Review',
    'Interview',
    'Accepted',
    'Rejected',
  ];
  const counts = stages.map((status) => ({
    status,
    count: applications.filter((a) => a.status === status).length,
  }));
  const openDisputes = applications.filter((a) => a.disputeStatus === 'open').length;
  const spamIds = detectSpamApplications(applications);
  return { stages: counts, openDisputes, spamCount: spamIds.size };
}
