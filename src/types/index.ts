export type UserRole = 'student' | 'company' | 'admin' | 'mentor' | 'university';
export type ReputationTier = 'Bronze' | 'Silver' | 'Gold' | 'Platinum' | 'Diamond';

export interface InternshipReadinessScore {
  total: number; // 0-100
  technicalSkills: number; // 0-100
  projects: number; // 0-100
  communication: number; // 0-100
  teamwork: number; // 0-100
  consistency: number; // 0-100
}

export interface StudentProfile {
  userId: string;
  fullName: string;
  username?: string;
  university: string;
  department: string;
  level: string;
  bio?: string;
  skills: string[];
  projects: {
    title: string;
    description: string;
    link?: string;
    github?: string;
    tech: string[];
  }[];
  profilePicture?: string;
  githubUrl?: string;
  linkedinUrl?: string;
  twitterUrl?: string;
  completionPercentage: number;
  readinessScore: InternshipReadinessScore;
  tier: ReputationTier;
  verifiedCertifications: string[];
}

export interface Assessment {
  id: string;
  title: string;
  category: string;
  difficulty: 'Beginner' | 'Intermediate' | 'Advanced';
  duration: number; // minutes
  questionsCount: number;
}

export interface Challenge {
  id: string;
  title: string;
  description: string;
  difficulty: 'Easy' | 'Medium' | 'Hard';
  rewardPoints: number;
  deadline: any;
  participantsCount: number;
}

export interface AICoachFeedback {
  cvScore: number;
  missingItems: string[];
  recommendations: string[];
  interviewQuestions: string[];
}

export interface Company {
  userId: string;
  companyName: string;
  description: string;
  industry: string;
  website: string;
  location: string;
  logo?: string;
  verified: boolean;
}

export interface Internship {
  id: string;
  companyId: string;
  companyName: string;
  companyLogo?: string;
  title: string;
  description: string;
  requirements: string[];
  location: string;
  type: 'Remote' | 'Onsite' | 'Hybrid';
  stipend?: string;
  deadline: any;
  createdAt: any;
}

export interface Application {
  id: string;
  internshipId: string;
  studentId: string;
  status: 'Applied' | 'Under Review' | 'Interview' | 'Accepted' | 'Rejected';
  appliedAt: any;
}
