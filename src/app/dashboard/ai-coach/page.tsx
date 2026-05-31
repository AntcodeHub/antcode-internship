"use client";

import Link from "next/link";
import {
  Sparkles,
  Rocket,
  CheckCircle2,
  Zap,
  AlertCircle,
  BrainCircuit,
  Loader2,
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { useAppStore } from "@/store/use-app-store";
import { useQuery } from "@tanstack/react-query";
import { getStudentProfile } from "@/lib/firestore";
import { calculateIRS } from "@/lib/irs";
import CVAnalyzer from "@/components/ai-coach/CVAnalyzer";
import MockInterviewSimulator from "@/components/ai-coach/MockInterviewSimulator";
import { getStoredCVAnalysis } from "@/lib/ai-coach-storage";
import { useEffect, useState } from "react";

const TARGET_ROLE = "Fullstack Engineer Intern";

export default function AICoachPage() {
  const { user } = useAppStore();
  const [cvScore, setCvScore] = useState<number | null>(null);

  const { data: profile, isLoading } = useQuery({
    queryKey: ["student-profile", user?.id],
    queryFn: () => getStudentProfile(user?.id as string),
    enabled: !!user?.id,
  });

  const irs = profile
    ? calculateIRS(profile)
    : {
        total: 0,
        technicalSkills: 0,
        projects: 0,
        communication: 0,
        teamwork: 0,
        consistency: 0,
      };

  useEffect(() => {
    const stored = getStoredCVAnalysis();
    if (stored) setCvScore(stored.cvScore);
  }, []);

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <Loader2 className="w-8 h-8 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div className="space-y-10 max-w-6xl mx-auto">
      <div className="flex flex-col md:flex-row justify-between items-start gap-6">
        <div className="space-y-2">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-primary/10 text-primary text-xs font-bold border border-primary/20">
            <Sparkles size={14} className="animate-pulse" /> AI-POWERED MENTOR
          </div>
          <h1 className="text-4xl font-bold font-heading tracking-tight">AI Career Coach</h1>
          <p className="text-muted-foreground text-lg">
            Live LLM CV analysis and voice-enabled mock interviews.
          </p>
        </div>
        <Link href="#interview">
          <Button className="bg-white text-black hover:bg-white/90 rounded-xl px-8 font-bold h-12 shadow-xl shadow-white/5">
            <BrainCircuit className="mr-2 w-5 h-5" /> Start Mock Interview
          </Button>
        </Link>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <CVAnalyzer profile={profile ?? null} targetRole={TARGET_ROLE} />

        <Card className="lg:col-span-2 glass-card border-white/5">
          <CardHeader>
            <CardTitle className="text-xl font-heading flex items-center gap-2">
              Internship Preparation <Rocket size={20} className="text-primary" />
            </CardTitle>
            <CardDescription>
              Based on your target role: {TARGET_ROLE}
              {cvScore !== null && (
                <span className="block mt-1 text-warning">
                  Latest AI CV score: {cvScore}%
                </span>
              )}
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              <div className="space-y-4">
                <p className="text-xs font-bold uppercase tracking-widest text-muted-foreground">
                  Recommended Tech Stack
                </p>
                <div className="space-y-3">
                  {buildTechRecommendations(profile ?? null).map((tech) => (
                    <div
                      key={tech.name}
                      className="flex items-center justify-between p-3 rounded-xl bg-white/5 border border-white/5"
                    >
                      <div className="flex items-center gap-3">
                        <tech.icon size={18} className={tech.color} />
                        <span className="font-medium">{tech.name}</span>
                      </div>
                      <span className={`text-[10px] font-bold uppercase ${tech.color}`}>
                        {tech.status}
                      </span>
                    </div>
                  ))}
                </div>
              </div>

              <div className="space-y-4">
                <p className="text-xs font-bold uppercase tracking-widest text-muted-foreground">
                  Readiness (IRS)
                </p>
                <div className="p-4 rounded-xl border border-primary/20 bg-primary/5">
                  <h4 className="font-bold text-sm mb-1">Overall readiness</h4>
                  <p className="text-3xl font-bold text-primary mb-2">{irs.total}%</p>
                  <p className="text-xs text-muted-foreground">
                    Technical {irs.technicalSkills}% · Projects {irs.projects}% · Profile{" "}
                    {irs.communication}%
                  </p>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      <div id="interview">
        <MockInterviewSimulator profile={profile ?? null} targetRole={TARGET_ROLE} />
      </div>
    </div>
  );
}

function buildTechRecommendations(
  profile: Awaited<ReturnType<typeof getStudentProfile>>
) {
  const skills = new Set(
    (profile?.skills ?? []).map((s) => s.toLowerCase())
  );
  const has = (name: string) =>
    [...skills].some((s) => s.includes(name.toLowerCase()));

  return [
    {
      name: "Next.js",
      status: has("next") ? "Mastered" : "In Progress",
      icon: has("next") ? CheckCircle2 : Zap,
      color: has("next") ? "text-success" : "text-warning",
    },
    {
      name: "PostgreSQL",
      status: has("postgres") || has("sql") ? "Mastered" : "In Progress",
      icon: has("postgres") ? CheckCircle2 : Zap,
      color: has("postgres") ? "text-success" : "text-warning",
    },
    {
      name: "Docker",
      status: has("docker") ? "Mastered" : "Not Started",
      icon: has("docker") ? CheckCircle2 : AlertCircle,
      color: has("docker") ? "text-success" : "text-muted-foreground",
    },
  ];
}
