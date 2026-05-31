export type UserRole = 'student' | 'company' | 'admin' | 'mentor' | 'university';
export type ReputationTier = 'Bronze' | 'Silver' | 'Gold' | 'Platinum' | 'Diamond';
export type SkillLevel = 'Beginner' | 'Intermediate' | 'Advanced';
export type CareerGoal =
  | 'frontend'
  | 'backend'
  | 'fullstack'
  | 'ai'
  | 'cybersecurity'
  | 'mobile'
  | 'design';

export interface SkillEntry {
  name: string;
  level: SkillLevel;
  verified: boolean;
  evidence: ('project' | 'assessment' | 'certification' | 'github')[];
}

export interface StudentPreferences {
  profilePublic?: boolean;
  showEmailOnPortfolio?: boolean;
  emailApplications?: boolean;
  emailRecommendations?: boolean;
  emailChallenges?: boolean;
}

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
  careerGoal?: CareerGoal;
  aiSkillSummary?: string;
  resumeUrl?: string;
  skillEntries?: SkillEntry[];
  preferences?: StudentPreferences;
  isActive?: boolean;
  isVerified?: boolean;
  mentorId?: string | null;
  createdAt?: any;
}

export interface MentorUser {
  userId: string;
  fullName?: string;
  displayName?: string;
  email?: string;
  expertise?: string[];
  assignedStudents?: string[];
  isActive?: boolean;
  createdAt?: any;
}

export interface Assessment {
  id: string;
  title: string;
  category: string;
  difficulty: 'Beginner' | 'Intermediate' | 'Advanced';
  duration: number; // minutes
  questionsCount: number;
  status?: 'active' | 'inactive';
  description?: string;
  companyId?: string;
  createdAt?: any;
  updatedAt?: any;
}

export interface Challenge {
  id: string;
  title: string;
  description: string;
  difficulty: 'Easy' | 'Medium' | 'Hard';
  rewardPoints: number;
  deadline: any;
  participantsCount: number;
  status?: 'active' | 'inactive';
  companyId?: string;
  createdAt?: any;
  updatedAt?: any;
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

export type InternshipStatus = 'pending' | 'approved' | 'rejected' | 'closed';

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
  updatedAt?: any;
  status?: InternshipStatus;
  featured?: boolean;
  rejectionReason?: string;
  flaggedAsFraud?: boolean;
  adminNotes?: string;
  viewCount?: number;
}

export interface InternshipMatch {
  internship: Internship;
  matchPercent: number;
  matchedSkills: string[];
  missingSkills: string[];
  suggestions: string[];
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
  isSpam?: boolean;
  adminOverride?: boolean;
  adminOverrideReason?: string;
  disputeStatus?: 'none' | 'open' | 'resolved';
  disputeNotes?: string;
}

export interface PlatformSettings {
  platformName: string;
  contactEmail: string;
  maintenanceMode: boolean;
  registrationEnabled: boolean;
  internshipApprovalMode: 'manual' | 'auto';
  featureFlags: {
    aiMatching: boolean;
    leaderboard: boolean;
  };
  aiMatchingWeights: {
    complementarySkills: number;
    sharedSkills: number;
    readinessScore: number;
    regionMatch: number;
  };
  leaderboardCycle: 'weekly' | 'monthly';
  termsOfService: string;
  privacyPolicy: string;
}

export type ReportType =
  | 'fake_profile'
  | 'spam_internship'
  | 'abusive_user'
  | 'fraud'
  | 'other';

export type ReportStatus = 'open' | 'reviewing' | 'resolved' | 'dismissed';

export interface ModerationReport {
  id: string;
  type: ReportType;
  status: ReportStatus;
  reporterId?: string;
  targetType: 'user' | 'internship' | 'application' | 'company';
  targetId: string;
  reason: string;
  adminNotes?: string;
  createdAt: any;
  resolvedAt?: any;
  resolvedBy?: string;
}

export interface AuditLogEntry {
  id: string;
  adminId: string;
  adminEmail?: string;
  action: string;
  targetType: string;
  targetId: string;
  details?: Record<string, unknown>;
  createdAt: any;
}

export interface AIMatchLog {
  id: string;
  requestedBy?: string;
  skills: string[];
  matchCount: number;
  topMatchIds: string[];
  flaggedIncorrect?: boolean;
  createdAt: any;
}

export interface CMSPost {
  id: string;
  title: string;
  slug: string;
  excerpt: string;
  content: string;
  category: 'blog' | 'career_tip' | 'update' | 'resource';
  published: boolean;
  authorId?: string;
  createdAt: any;
  updatedAt?: any;
}

export interface LeaderboardConfig {
  cycle: 'weekly' | 'monthly';
  cycleStartedAt: any;
  rewardsEnabled: boolean;
  topRewardsDescription?: string;
  cheatingFlags: string[];
}

export type NotificationType =
  | 'application_update'
  | 'challenge_invitation'
  | 'rank_change'
  | 'team_match'
  | 'assessment_result'
  | 'interview_scheduled'
  | 'message'
  | 'announcement'
  | 'policy_update'
  | 'system_alert'
  | 'feature_update';

export interface UniversityPartner {
  userId: string;
  institutionName: string;
  region?: string;
  email?: string;
  isActive?: boolean;
  isVerified?: boolean;
  createdAt?: any;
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
