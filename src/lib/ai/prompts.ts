import type { StudentProfile } from "@/types";

export function buildProfileContext(profile: Partial<StudentProfile>): string {
  return JSON.stringify(
    {
      fullName: profile.fullName,
      university: profile.university,
      department: profile.department,
      level: profile.level,
      bio: profile.bio,
      skills: profile.skills,
      projects: profile.projects,
      verifiedCertifications: profile.verifiedCertifications,
      githubUrl: profile.githubUrl,
      linkedinUrl: profile.linkedinUrl,
    },
    null,
    2
  );
}

export const CV_ANALYSIS_SCHEMA = `{
  "cvScore": number (0-100),
  "missingItems": string[] (3-6 specific gaps),
  "recommendations": string[] (3-5 actionable improvements),
  "strengths": string[] (2-4 strong points),
  "summary": string (2-3 sentences)
}`;

export const INTERVIEW_QUESTION_SCHEMA = `{
  "question": string,
  "category": "technical" | "behavioral" | "system-design",
  "followUpHint": string (optional coaching tip for the candidate)
}`;

export const INTERVIEW_EVAL_SCHEMA = `{
  "clarityScore": number (0-100),
  "technicalAccuracyScore": number (0-100),
  "overallScore": number (0-100),
  "feedback": string (2-4 sentences),
  "improvements": string[] (2-4 items),
  "highlights": string[] (1-3 items),
  "suggestedFollowUp": string (optional)
}`;

export const INTERVIEW_LIST_SCHEMA = `{
  "interviewQuestions": string[] (exactly 3 personalized questions)
}`;
