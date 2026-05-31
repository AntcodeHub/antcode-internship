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

export type ApplicationStatus =
  | 'Applied'
  | 'Under Review'
  | 'Interview'
  | 'Accepted'
  | 'Rejected';

export interface StudentProfile {
  userId: string;
  fullName: string;
  username?: string;
  email?: string;

  university: string;
  region?: string;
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
  isActive?: boolean;
  isVerified?: boolean;
  createdAt?: any;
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
  email?: string;
  companySize?: string;
  isActive?: boolean;
  isVerified?: boolean;
  createdAt?: any;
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
  status?: 'pending' | 'approved' | 'rejected' | 'closed';
}

export interface Application {
  id: string;
  internshipId: string;
  companyId: string;
  studentId: string;
  status: ApplicationStatus;
  appliedAt: any;
  updatedAt?: any;
  interviewScheduledAt?: any;
  interviewMeetingLink?: string;
  interviewNotes?: string;
  recruiterNotes?: string;
}

export interface UniversityPartner {
  userId: string;
  institutionName: string;
  region?: string;
}

export interface UniversityPlacementStats {
  institutionName: string;
  totalStudents: number;
  studentsWithApplications: number;
  placementRate: number;
  averageReadinessScore: number;
  acceptedCount: number;
  interviewCount: number;
  byDepartment: { department: string; count: number; avgIrs: number }[];
}

export type NotificationType =
  | 'application_update'
  | 'challenge_invitation'
  | 'rank_change'
  | 'team_match'
  | 'assessment_result'
  | 'interview_scheduled'
  | 'message';

export interface Notification {
  id: string;
  userId: string;
  type: NotificationType;
  title: string;
  message: string;
  link?: string;
  read: boolean;
  createdAt: any;
  metadata?: {
    applicationId?: string;
    challengeId?: string;
    previousRank?: number;
    newRank?: number;
    matchId?: string;
    assessmentId?: string;
    score?: number;
  };
}
