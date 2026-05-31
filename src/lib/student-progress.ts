import { Application, ApplicationStatus, StudentProfile } from '@/types';

export function computeApplicationStats(applications: Application[]) {
  const total = applications.length;
  const accepted = applications.filter((a) => a.status === 'Accepted').length;
  const rejected = applications.filter((a) => a.status === 'Rejected').length;
  const interview = applications.filter((a) => a.status === 'Interview').length;
  const underReview = applications.filter((a) => a.status === 'Under Review').length;

  const acceptanceRate = total > 0 ? Math.round((accepted / total) * 100) : 0;

  const byStatus: Record<ApplicationStatus, number> = {
    Applied: 0,
    'Under Review': 0,
    Interview: 0,
    Accepted: 0,
    Rejected: 0,
  };
  applications.forEach((a) => {
    byStatus[a.status] = (byStatus[a.status] || 0) + 1;
  });

  return { total, accepted, rejected, interview, underReview, acceptanceRate, byStatus };
}

export function computeSkillGrowth(profile: StudentProfile) {
  return {
    skillsCount: profile.skills?.length || 0,
    projectsCount: profile.projects?.length || 0,
    certificationsCount: profile.verifiedCertifications?.length || 0,
    irs: profile.readinessScore?.total || 0,
    completion: profile.completionPercentage || 0,
  };
}
