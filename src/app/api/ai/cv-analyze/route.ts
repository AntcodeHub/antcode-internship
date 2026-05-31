import { NextRequest, NextResponse } from "next/server";
import { generateStructuredJSON, isAIConfigured } from "@/lib/ai/client";
import {
  buildProfileContext,
  CV_ANALYSIS_SCHEMA,
} from "@/lib/ai/prompts";
import type { CVAnalysisResult } from "@/lib/ai/types";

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
    const cvText = typeof body.cvText === "string" ? body.cvText.trim() : "";
    const profile = body.profile ?? null;
    const targetRole =
      typeof body.targetRole === "string" && body.targetRole.trim()
        ? body.targetRole.trim()
        : "Software Engineering Intern";

    if (!cvText && !profile) {
      return NextResponse.json(
        { error: "Provide cvText and/or profile data for analysis." },
        { status: 400 }
      );
    }

    const profileContext = profile
      ? buildProfileContext(profile)
      : "No platform profile provided.";

    const prompt = `Analyze this internship candidate's CV/profile for a ${targetRole} role.

Platform profile (may supplement the CV):
${profileContext}

CV / resume text:
${cvText || "(Derived from platform profile only — treat profile fields as the CV content.)"}

Return JSON matching exactly this schema:
${CV_ANALYSIS_SCHEMA}

Be specific to their skills, projects, and gaps. Score harshly but fairly for internship readiness.`;

    const result = await generateStructuredJSON<CVAnalysisResult>(prompt);

    const normalized: CVAnalysisResult = {
      cvScore: Math.min(100, Math.max(0, Math.round(result.cvScore))),
      missingItems: result.missingItems?.slice(0, 6) ?? [],
      recommendations: result.recommendations?.slice(0, 5) ?? [],
      strengths: result.strengths?.slice(0, 4) ?? [],
      summary: result.summary ?? "Analysis complete.",
    };

    return NextResponse.json(normalized);
  } catch (error) {
    console.error("[cv-analyze]", error);
    return NextResponse.json(
      {
        error:
          error instanceof Error ? error.message : "CV analysis failed",
      },
      { status: 500 }
    );
  }
}
