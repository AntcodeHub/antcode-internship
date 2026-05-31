import { GoogleGenerativeAI } from "@google/generative-ai";
import type { AIProviderName } from "./types";

function parseJsonFromText<T>(text: string): T {
  const trimmed = text.trim();
  try {
    return JSON.parse(trimmed) as T;
  } catch {
    const match = trimmed.match(/\{[\s\S]*\}/);
    if (!match) {
      throw new Error("AI response did not contain valid JSON");
    }
    return JSON.parse(match[0]) as T;
  }
}

function getProvider(): AIProviderName {
  const explicit = process.env.AI_PROVIDER?.toLowerCase();
  if (explicit === "openai" || explicit === "gemini") {
    return explicit;
  }
  if (process.env.OPENAI_API_KEY && !process.env.GEMINI_API_KEY) {
    return "openai";
  }
  return "gemini";
}

async function generateWithGemini(prompt: string): Promise<string> {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    throw new Error("GEMINI_API_KEY is not configured");
  }

  const genAI = new GoogleGenerativeAI(apiKey);
  const model = genAI.getGenerativeModel({
    model: process.env.GEMINI_MODEL || "gemini-2.0-flash",
    generationConfig: {
      temperature: 0.4,
      responseMimeType: "application/json",
    },
  });

  const result = await model.generateContent(prompt);
  const text = result.response.text();
  if (!text) {
    throw new Error("Empty response from Gemini");
  }
  return text;
}

async function generateWithOpenAI(prompt: string): Promise<string> {
  const apiKey = process.env.OPENAI_API_KEY;
  if (!apiKey) {
    throw new Error("OPENAI_API_KEY is not configured");
  }

  const response = await fetch("https://api.openai.com/v1/chat/completions", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${apiKey}`,
    },
    body: JSON.stringify({
      model: process.env.OPENAI_MODEL || "gpt-4o-mini",
      temperature: 0.4,
      response_format: { type: "json_object" },
      messages: [
        {
          role: "system",
          content:
            "You are an expert career coach for tech internship candidates. Always respond with valid JSON only, no markdown.",
        },
        { role: "user", content: prompt },
      ],
    }),
  });

  if (!response.ok) {
    const err = await response.text();
    throw new Error(`OpenAI API error: ${response.status} ${err}`);
  }

  const data = (await response.json()) as {
    choices?: { message?: { content?: string } }[];
  };
  const text = data.choices?.[0]?.message?.content;
  if (!text) {
    throw new Error("Empty response from OpenAI");
  }
  return text;
}

export async function generateStructuredJSON<T>(prompt: string): Promise<T> {
  const provider = getProvider();

  let raw: string;
  try {
    raw =
      provider === "openai"
        ? await generateWithOpenAI(prompt)
        : await generateWithGemini(prompt);
  } catch (primaryError) {
    const hasFallback =
      provider === "gemini"
        ? !!process.env.OPENAI_API_KEY
        : !!process.env.GEMINI_API_KEY;

    if (!hasFallback) {
      throw primaryError;
    }

    raw =
      provider === "gemini"
        ? await generateWithOpenAI(prompt)
        : await generateWithGemini(prompt);
  }

  return parseJsonFromText<T>(raw);
}

export function isAIConfigured(): boolean {
  return !!(process.env.GEMINI_API_KEY || process.env.OPENAI_API_KEY);
}
