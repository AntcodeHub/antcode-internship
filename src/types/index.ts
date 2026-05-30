export type UserRole = 'student' | 'company' | 'admin';

export interface User {
  id: string;
  role: UserRole;
  email: string;
  createdAt: any;
}

export interface Project {
  id: string;
  title: string;
  description: string;
  githubLink?: string;
  liveDemo?: string;
}

export interface Skill {
  name: string;
  level: 'Beginner' | 'Intermediate' | 'Advanced';
  rating: number; // 1-5
}

export interface StudentProfile {
  userId: string;
  fullName: string;
  university: string;
  department: string;
  level: string;
  bio?: string;
  skills: Skill[];
  projects: Project[];
  profilePicture?: string;
  completionPercentage: number;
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
