import { NextRequest, NextResponse } from "next/server";
import { generateStructuredJSON, isAIConfigured } from "@/lib/ai/client";
import {
  buildProfileContext,
  INTERVIEW_EVAL_SCHEMA,
  INTERVIEW_LIST_SCHEMA,
  INTERVIEW_QUESTION_SCHEMA,
} from "@/lib/ai/prompts";
import type {
  InterviewEvaluationResult,
  InterviewQuestionPayload,
  InterviewQuestionsList,
} from "@/lib/ai/types";

export async function POST(request: NextRequest) {
  if (!isAIConfigured()) {
    return NextResponse.json(
      {
        error:
          "AI is not configured. Set GEMINI_API_KEY or OPENAI_API_KEY in your environment.",
      },
      { status: 503 }
    );
  }

  try {
    const body = await request.json();
    const action = body.action as string;

    const profile = body.profile ?? null;
    const targetRole =
      typeof body.targetRole === "string" && body.targetRole.trim()
        ? body.targetRole.trim()
        : "Software Engineering Intern";
    const profileContext = profile
      ? buildProfileContext(profile)
      : "General computer science student.";

    if (action === "questions") {
      const prompt = `Generate 3 personalized mock interview questions for a ${targetRole} candidate.

Profile:
${profileContext}

Mix technical, behavioral, and system-design style questions appropriate to their level.
Return JSON: ${INTERVIEW_LIST_SCHEMA}`;

      const result = await generateStructuredJSON<InterviewQuestionsList>(prompt);
      return NextResponse.json({
        interviewQuestions: result.interviewQuestions?.slice(0, 3) ?? [],
      });
    }

    if (action === "question") {
      const questionIndex = Number(body.questionIndex) || 0;
      const previousQuestions: string[] = Array.isArray(body.previousQuestions)
        ? body.previousQuestions
        : [];

      const prompt = `You are conducting mock interview #${questionIndex + 1} for a ${targetRole} intern candidate.

Profile:
${profileContext}

Questions already asked (do not repeat):
${previousQuestions.length ? previousQuestions.join("\n") : "None"}

Generate the next interview question. Vary category across the session.
Return JSON: ${INTERVIEW_QUESTION_SCHEMA}`;

      const result =
        await generateStructuredJSON<InterviewQuestionPayload>(prompt);
      return NextResponse.json(result);
    }

    if (action === "evaluate") {
      const question = typeof body.question === "string" ? body.question : "";
      const transcript =
        typeof body.transcript === "string" ? body.transcript.trim() : "";

      if (!question || !transcript) {
        return NextResponse.json(
          { error: "question and transcript are required for evaluation." },
          { status: 400 }
        );
      }

      const prompt = `Evaluate this mock interview answer for a ${targetRole} candidate.

Interview question:
${question}

Candidate's spoken answer (transcribed):
${transcript}

Candidate profile (for context):
${profileContext}

Score clarity (structure, confidence, concision) and technical accuracy (correctness, depth, relevance).
Return JSON: ${INTERVIEW_EVAL_SCHEMA}`;

      const result =
        await generateStructuredJSON<InterviewEvaluationResult>(prompt);

      const normalized: InterviewEvaluationResult = {
        clarityScore: clampScore(result.clarityScore),
        technicalAccuracyScore: clampScore(result.technicalAccuracyScore),
        overallScore: clampScore(result.overallScore),
        feedback: result.feedback ?? "",
        improvements: result.improvements?.slice(0, 4) ?? [],
        highlights: result.highlights?.slice(0, 3) ?? [],
        suggestedFollowUp: result.suggestedFollowUp,
      };

      return NextResponse.json(normalized);
    }

    return NextResponse.json(
      { error: "Invalid action. Use: questions, question, or evaluate." },
      { status: 400 }
    );
  } catch (error) {
    console.error("[interview]", error);
    return NextResponse.json(
      {
        error:
          error instanceof Error ? error.message : "Interview AI request failed",
      },
      { status: 500 }
    );
  }
}

function clampScore(value: unknown): number {
  const n = typeof value === "number" ? value : Number(value);
  if (Number.isNaN(n)) return 0;
  return Math.min(100, Math.max(0, Math.round(n)));
}
