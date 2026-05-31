"use client";

import { useEffect, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { ShieldCheck, Sparkles, Target, Award, Github, FolderGit2 } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { Badge } from "@/components/ui/badge";
import { PageHeader } from "@/components/student/page-header";
import { useAppStore } from "@/store/use-app-store";
import { getStudentProfile, updateStudentProfile } from "@/lib/firestore";
import {
  buildSkillPassport,
  computeProfileCompletion,
  generateAiSkillSummary,
  getRoleReadinessPercent,
  CAREER_LABELS,
} from "@/lib/skill-passport";
import { calculateIRS } from "@/lib/irs";
import Link from "next/link";
import { toast } from "sonner";

export default function SkillPassportPage() {
  const { user } = useAppStore();
  const [summary, setSummary] = useState("");

  const { data: profile, isLoading } = useQuery({
    queryKey: ["student-profile", user?.id],
    queryFn: () => getStudentProfile(user?.id as string),
    enabled: !!user?.id,
  });

  useEffect(() => {
    if (profile?.aiSkillSummary) setSummary(profile.aiSkillSummary);
  }, [profile?.aiSkillSummary]);

  if (isLoading || !profile) {
    return <div className="py-20 text-center text-muted-foreground">Loading Skill Passport…</div>;
  }

  const skills = buildSkillPassport(profile);
  const irs = calculateIRS(profile);
  const readiness = getRoleReadinessPercent(profile);
  const completion = computeProfileCompletion(profile);

  const levelColor = (level: string) => {
    if (level === "Advanced") return "bg-green-500/20 text-green-500";
    if (level === "Intermediate") return "bg-blue-500/20 text-blue-500";
    return "bg-yellow-500/20 text-yellow-500";
  };

  const handleGenerateSummary = async () => {
    const text = generateAiSkillSummary(profile);
    setSummary(text);
    await updateStudentProfile(user!.id, {
      aiSkillSummary: text,
      completionPercentage: completion,
    });
    toast.success("AI summary saved to your passport");
  };

  return (
    <div className="space-y-8 pb-16">
      <PageHeader
        title="Skill Passport"
        description="Evidence-based skills validated by projects, assessments, and certifications."
      >
        <Link href="/dashboard/settings">
          <Button variant="outline" className="border-white/10">Edit profile</Button>
        </Link>
      </PageHeader>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <Card className="lg:col-span-2 glass-card border-white/5">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Target className="text-primary h-5 w-5" />
              Role readiness
            </CardTitle>
            <CardDescription>
              {profile.careerGoal
                ? CAREER_LABELS[profile.careerGoal]
                : "Set a career goal in Settings"}
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-end gap-4">
              <span className="text-5xl font-bold text-primary">{readiness.percent}%</span>
              <span className="text-muted-foreground pb-2">ready for {readiness.role}</span>
            </div>
            <Progress value={readiness.percent} className="h-3" />
            {readiness.gaps.length > 0 && (
              <p className="text-sm text-muted-foreground">
                Focus next: {readiness.gaps.join(", ")}
              </p>
            )}
          </CardContent>
        </Card>

        <Card className="glass-card border-white/5">
          <CardHeader>
            <CardTitle>Profile completeness</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-3xl font-bold text-white mb-2">{completion}%</p>
            <Progress value={completion} className="h-2 mb-4" />
            <p className="text-xs text-muted-foreground">IRS score: {irs.total}/100</p>
          </CardContent>
        </Card>
      </div>

      <Card className="glass-card border-white/5">
        <CardHeader className="flex flex-row items-center justify-between">
          <div>
            <CardTitle className="flex items-center gap-2">
              <Sparkles className="h-5 w-5 text-accent" /> AI skill summary
            </CardTitle>
          </div>
          <Button size="sm" onClick={handleGenerateSummary}>Generate</Button>
        </CardHeader>
        <CardContent>
          <p className="text-muted-foreground leading-relaxed">
            {summary || "Generate an AI summary of your career identity for recruiters."}
          </p>
        </CardContent>
      </Card>

      <Card className="glass-card border-white/5">
        <CardHeader>
          <CardTitle>Verified skills</CardTitle>
          <CardDescription>Levels based on projects, assessments, and GitHub evidence</CardDescription>
        </CardHeader>
        <CardContent>
          {skills.length === 0 ? (
            <p className="text-muted-foreground">Add skills in Settings to build your passport.</p>
          ) : (
            <div className="grid gap-3 md:grid-cols-2">
              {skills.map((skill) => (
                <div
                  key={skill.name}
                  className="p-4 rounded-xl bg-white/5 border border-white/10 flex flex-col gap-2"
                >
                  <div className="flex justify-between items-start">
                    <span className="font-medium text-white">{skill.name}</span>
                    <span className={`text-xs px-2 py-1 rounded-full ${levelColor(skill.level)}`}>
                      {skill.level}
                    </span>
                  </div>
                  <div className="flex flex-wrap gap-1">
                    {skill.evidence.map((e) => (
                      <Badge key={e} variant="outline" className="text-[10px] border-white/10">
                        {e === "certification" && <ShieldCheck className="h-3 w-3 mr-1" />}
                        {e === "project" && <FolderGit2 className="h-3 w-3 mr-1" />}
                        {e === "github" && <Github className="h-3 w-3 mr-1" />}
                        {e}
                      </Badge>
                    ))}
                    {skill.verified && (
                      <Badge className="bg-green-500/20 text-green-500 text-[10px]">verified</Badge>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      {(profile.projects?.length || 0) > 0 && (
        <Card className="glass-card border-white/5">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Award className="h-5 w-5" /> Project evidence
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            {profile.projects.map((p) => (
              <div key={p.title} className="p-4 rounded-xl bg-white/5">
                <p className="font-medium text-white">{p.title}</p>
                <p className="text-sm text-muted-foreground mt-1">{p.description}</p>
                <div className="flex flex-wrap gap-1 mt-2">
                  {p.tech?.map((t) => (
                    <Badge key={t} variant="secondary" className="text-xs">
                      {t}
                    </Badge>
                  ))}
                </div>
              </div>
            ))}
          </CardContent>
        </Card>
      )}
    </div>
  );
}
