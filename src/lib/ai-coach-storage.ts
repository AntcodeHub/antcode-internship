import type { CVAnalysisResult } from "@/lib/ai/types";
import type { InterviewEvaluationResult } from "@/lib/ai/types";

const CV_KEY = "antcode-cv-analysis";
const SESSIONS_KEY = "antcode-interview-sessions";

export interface StoredInterviewSession {
  id: string;
  completedAt: string;
  questionsCount: number;
  averageScore: number;
  evaluations: InterviewEvaluationResult[];
}

export function getStoredCVAnalysis(): CVAnalysisResult | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = localStorage.getItem(CV_KEY);
    return raw ? (JSON.parse(raw) as CVAnalysisResult) : null;
  } catch {
    return null;
  }
}

export function saveCVAnalysis(result: CVAnalysisResult): void {
  localStorage.setItem(CV_KEY, JSON.stringify(result));
}

export function getInterviewSessions(): StoredInterviewSession[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = localStorage.getItem(SESSIONS_KEY);
    return raw ? (JSON.parse(raw) as StoredInterviewSession[]) : [];
  } catch {
    return [];
  }
}

export function saveInterviewSession(session: StoredInterviewSession): void {
  const existing = getInterviewSessions();
  localStorage.setItem(
    SESSIONS_KEY,
    JSON.stringify([session, ...existing].slice(0, 20))
  );
}

export function getSessionStats(): {
  count: number;
  averagePerformance: number;
} {
  const sessions = getInterviewSessions();
  if (!sessions.length) {
    return { count: 0, averagePerformance: 0 };
  }
  const total = sessions.reduce((sum, s) => sum + s.averageScore, 0);
  return {
    count: sessions.length,
    averagePerformance: Math.round(total / sessions.length),
  };
}
