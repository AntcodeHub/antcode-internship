export interface CVAnalysisResult {
  cvScore: number;
  missingItems: string[];
  recommendations: string[];
  strengths: string[];
  summary: string;
}

export interface InterviewQuestionPayload {
  question: string;
  category: "technical" | "behavioral" | "system-design";
  followUpHint?: string;
}

export interface InterviewEvaluationResult {
  clarityScore: number;
  technicalAccuracyScore: number;
  overallScore: number;
  feedback: string;
  improvements: string[];
  highlights: string[];
  suggestedFollowUp?: string;
}

export interface InterviewQuestionsList {
  interviewQuestions: string[];
}

export type AIProviderName = "gemini" | "openai";
