"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import {
  AlertCircle,
  CheckCircle2,
  FileSearch,
  Loader2,
  Sparkles,
  Upload,
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { Textarea } from "@/components/ui/textarea";
import { toast } from "sonner";
import type { CVAnalysisResult } from "@/lib/ai/types";
import type { StudentProfile } from "@/types";
import {
  getStoredCVAnalysis,
  saveCVAnalysis,
} from "@/lib/ai-coach-storage";

interface CVAnalyzerProps {
  profile: StudentProfile | null;
  targetRole?: string;
}

function profileToCvText(profile: StudentProfile): string {
  const lines = [
    `Name: ${profile.fullName}`,
    `University: ${profile.university} | ${profile.department} | ${profile.level}`,
    profile.bio ? `Bio: ${profile.bio}` : "",
    `Skills: ${profile.skills?.join(", ") || "None"}`,
    `Certifications: ${profile.verifiedCertifications?.join(", ") || "None"}`,
    profile.githubUrl ? `GitHub: ${profile.githubUrl}` : "",
    profile.linkedinUrl ? `LinkedIn: ${profile.linkedinUrl}` : "",
    "",
    "Projects:",
    ...(profile.projects?.map(
      (p) =>
        `- ${p.title}: ${p.description}${p.link ? ` (${p.link})` : ""} [${p.tech?.join(", ")}]`
    ) ?? ["None"]),
  ];
  return lines.filter(Boolean).join("\n");
}

export default function CVAnalyzer({
  profile,
  targetRole = "Fullstack Engineer Intern",
}: CVAnalyzerProps) {
  const [cvText, setCvText] = useState("");
  const [analysis, setAnalysis] = useState<CVAnalysisResult | null>(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const stored = getStoredCVAnalysis();
    if (stored) setAnalysis(stored);
  }, []);

  useEffect(() => {
    if (profile) {
      setCvText((prev) => prev || profileToCvText(profile));
    }
  }, [profile]);

  const runAnalysis = useCallback(async () => {
    if (!cvText.trim() && !profile) {
      toast.error("Add CV text or complete your profile first.");
      return;
    }

    setIsAnalyzing(true);
    try {
      const res = await fetch("/api/ai/cv-analyze", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          cvText: cvText.trim() || profileToCvText(profile!),
          profile,
          targetRole,
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Analysis failed");
      }

      setAnalysis(data as CVAnalysisResult);
      saveCVAnalysis(data as CVAnalysisResult);
      toast.success("CV analysis complete");
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Analysis failed");
    } finally {
      setIsAnalyzing(false);
    }
  }, [cvText, profile, targetRole]);

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.name.endsWith(".txt") && file.type !== "text/plain") {
      toast.error("Please upload a .txt file or paste your CV below.");
      e.target.value = "";
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      setCvText(String(reader.result ?? ""));
      toast.success("CV loaded — run analysis when ready.");
    };
    reader.readAsText(file);
    e.target.value = "";
  };

  const score = analysis?.cvScore ?? null;

  return (
    <Card className="glass-card border-white/5 relative overflow-hidden">
      <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-warning to-primary" />
      <CardHeader>
        <div className="flex justify-between items-center mb-2">
          <CardTitle className="text-xl font-heading flex items-center gap-2">
            CV Optimization <FileSearch size={20} className="text-warning" />
          </CardTitle>
          {score !== null ? (
            <span className="text-2xl font-bold text-warning">{score}%</span>
          ) : (
            <span className="text-xs text-muted-foreground">Not analyzed</span>
          )}
        </div>
        <Progress value={score ?? 0} className="h-2 bg-white/5" />
        {analysis?.summary && (
          <p className="text-sm text-muted-foreground mt-3 leading-relaxed">
            {analysis.summary}
          </p>
        )}
      </CardHeader>
      <CardContent className="space-y-6">
        <div className="space-y-2">
          <label className="text-xs font-bold uppercase tracking-widest text-muted-foreground">
            CV / Resume text
          </label>
          <Textarea
            value={cvText}
            onChange={(e) => setCvText(e.target.value)}
            placeholder="Paste your CV or use your profile data..."
            className="min-h-[120px] bg-white/5 border-white/10 rounded-xl"
          />
        </div>

        <div className="flex gap-2">
          <input
            ref={fileInputRef}
            type="file"
            accept=".txt,text/plain"
            className="hidden"
            onChange={handleFileUpload}
          />
          <Button
            type="button"
            variant="outline"
            className="flex-1 border-white/5 hover:bg-white/5 rounded-xl"
            onClick={() => fileInputRef.current?.click()}
          >
            <Upload size={16} className="mr-2" /> Upload .txt
          </Button>
          <Button
            className="flex-1 bg-primary text-white rounded-xl font-bold"
            onClick={runAnalysis}
            disabled={isAnalyzing}
          >
            {isAnalyzing ? (
              <>
                <Loader2 size={16} className="mr-2 animate-spin" /> Analyzing...
              </>
            ) : (
              <>
                <Sparkles size={16} className="mr-2" /> Run AI Analysis
              </>
            )}
          </Button>
        </div>

        {analysis && (
          <>
            {analysis.strengths.length > 0 && (
              <div className="space-y-3">
                <p className="text-xs font-bold uppercase tracking-widest text-muted-foreground">
                  Strengths
                </p>
                <div className="space-y-2">
                  {analysis.strengths.map((item) => (
                    <div key={item} className="flex items-start gap-2 text-sm">
                      <CheckCircle2
                        size={16}
                        className="text-success shrink-0 mt-0.5"
                      />
                      <span>{item}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            <div className="space-y-3">
              <p className="text-xs font-bold uppercase tracking-widest text-muted-foreground">
                Missing Elements
              </p>
              <div className="space-y-2">
                {(analysis.missingItems.length
                  ? analysis.missingItems
                  : ["Run analysis to see gaps"]
                ).map((item) => (
                  <div key={item} className="flex items-start gap-2 text-sm">
                    <AlertCircle
                      size={16}
                      className="text-danger shrink-0 mt-0.5"
                    />
                    <span>{item}</span>
                  </div>
                ))}
              </div>
            </div>

            {analysis.recommendations.length > 0 && (
              <div className="space-y-3">
                <p className="text-xs font-bold uppercase tracking-widest text-muted-foreground">
                  AI Recommendations
                </p>
                <ul className="space-y-2 text-sm text-muted-foreground list-disc pl-5">
                  {analysis.recommendations.map((rec) => (
                    <li key={rec}>{rec}</li>
                  ))}
                </ul>
              </div>
            )}
          </>
        )}
      </CardContent>
    </Card>
  );
}
