import { StudentProfile, InternshipReadinessScore } from "@/types";

export function calculateIRS(profile: Partial<StudentProfile>): InternshipReadinessScore {
  const skillsCount = profile.skills?.length || 0;
  const projectsCount = profile.projects?.length || 0;
  
  // Weights (Total should be 100)
  // Technical Skills: 40 points
  // Projects: 30 points
  // Communication (Profile Completion): 30 points

  const technicalSkills = Math.min((skillsCount / 8) * 100, 100);
  const projects = Math.min((projectsCount / 4) * 100, 100);
  
  // Profile completion: Bio (10), University (5), Department (5), Level (5), ProfilePic (5)
  let completionScore = 0;
  if (profile.bio) completionScore += 10;
  if (profile.university) completionScore += 5;
  if (profile.department) completionScore += 5;
  if (profile.level) completionScore += 5;
  if (profile.profilePicture) completionScore += 5;
  
  const communication = (completionScore / 30) * 100;
  
  // For V2 mock logic, we'll keep Teamwork and Consistency as higher values if they have projects
  const teamwork = projectsCount > 0 ? 85 + Math.min(projectsCount * 2, 10) : 0;
  const consistency = profile.skills && profile.skills.length > 3 ? 90 : 70;

  const total = Math.round(
    (technicalSkills * 0.4) + 
    (projects * 0.3) + 
    (communication * 0.3)
  );

  return {
    total,
    technicalSkills: Math.round(technicalSkills),
    projects: Math.round(projects),
    communication: Math.round(communication),
    teamwork: Math.round(teamwork),
    consistency: Math.round(consistency),
  };
}

export function getReputationTier(score: number) {
  if (score >= 90) return "Diamond";
  if (score >= 80) return "Platinum";
  if (score >= 70) return "Gold";
  if (score >= 50) return "Silver";
  return "Bronze";
}
