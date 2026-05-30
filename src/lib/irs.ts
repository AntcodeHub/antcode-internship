import { StudentProfile, InternshipReadinessScore } from "@/types";

export function calculateIRS(profile: Partial<StudentProfile>): InternshipReadinessScore {
  const skillsCount = profile.skills?.length || 0;
  const verifiedCount = profile.verifiedCertifications?.length || 0;
  const projectsCount = profile.projects?.length || 0;
  
  // Weights (Total should be 100)
  // Technical Skills: 40 points (Base skills + Verification bonus)
  // Projects: 30 points
  // Communication (Profile Completion): 30 points

  // Technical Skills calculation:
  // Base skills (up to 8) = 20 points
  // Verifications (up to 4) = 20 points
  const baseSkillsScore = Math.min((skillsCount / 8) * 20, 20);
  const verificationScore = Math.min((verifiedCount / 4) * 20, 20);
  const technicalSkills = baseSkillsScore + verificationScore;

  const projects = Math.min((projectsCount / 4) * 100, 100);
  
  // Profile completion: Bio (10), University (5), Department (5), Level (5), ProfilePic (5)
  let completionScore = 0;
  if (profile.bio) completionScore += 10;
  if (profile.university) completionScore += 5;
  if (profile.department) completionScore += 5;
  if (profile.level) completionScore += 5;
  if (profile.profilePicture) completionScore += 5;
  
  const communication = (completionScore / 30) * 100;
  
  // Teamwork bonus for having multiple projects
  const teamwork = projectsCount > 1 ? 90 : projectsCount === 1 ? 75 : 0;
  
  // Consistency bonus for having both skills and verified certs
  const consistency = (skillsCount > 2 && verifiedCount > 0) ? 95 : 70;

  const total = Math.round(
    (technicalSkills * 2.5) * 0.4 + // Scale technicalSkills (0-40) to 0-100 then 0.4 weight
    (projects * 0.3) + 
    (communication * 0.3)
  );

  return {
    total: Math.min(total, 100),
    technicalSkills: Math.round(Math.min(technicalSkills * 2.5, 100)),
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
