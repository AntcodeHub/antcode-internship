"use client";

import { useQuery } from "@tanstack/react-query";
import { PageHeader } from "@/components/student/page-header";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { useAppStore } from "@/store/use-app-store";
import { getStudentProfile } from "@/lib/firestore";
import { calculateIRS } from "@/lib/irs";
import { getRoleReadinessPercent } from "@/lib/skill-passport";

export default function CareerAnalyticsPage() {
  const { user } = useAppStore();

  const { data: profile } = useQuery({
    queryKey: ["student-profile", user?.id],
    queryFn: () => getStudentProfile(user?.id as string),
    enabled: !!user?.id,
  });

  if (!profile) {
    return <div className="py-20 text-center text-muted-foreground">Loading analytics…</div>;
  }

  const irs = calculateIRS(profile);
  const readiness = getRoleReadinessPercent(profile);

  const metrics = [
    { label: "Technical skills", value: irs.technicalSkills },
    { label: "Projects", value: irs.projects },
    { label: "Communication", value: irs.communication },
    { label: "Teamwork", value: irs.teamwork },
    { label: "Consistency", value: irs.consistency },
  ];

  const strengths = metrics.filter((m) => m.value >= 60).map((m) => m.label);
  const weaknesses = metrics.filter((m) => m.value < 50).map((m) => m.label);

  return (
    <div className="space-y-8 pb-16">
      <PageHeader
        title="Career Analytics"
        description="IRS breakdown, strengths vs weaknesses, and industry readiness."
      />

      <div className="grid lg:grid-cols-2 gap-6">
        <Card className="glass-card border-white/5">
          <CardHeader>
            <CardTitle>Internship readiness score</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-5xl font-bold text-primary mb-4">{irs.total}</p>
            <p className="text-muted-foreground text-sm mb-6">
              {readiness.percent}% aligned with {readiness.role} track
            </p>
            {metrics.map((m) => (
              <div key={m.label} className="mb-3">
                <div className="flex justify-between text-sm mb-1">
                  <span className="text-white">{m.label}</span>
                  <span>{m.value}</span>
                </div>
                <Progress value={m.value} className="h-2" />
              </div>
            ))}
          </CardContent>
        </Card>

        <Card className="glass-card border-white/5">
          <CardHeader>
            <CardTitle>Strength vs weakness</CardTitle>
          </CardHeader>
          <CardContent className="space-y-6">
            <div>
              <p className="text-sm font-medium text-green-500 mb-2">Strengths</p>
              {strengths.length ? (
                <ul className="list-disc list-inside text-muted-foreground">
                  {strengths.map((s) => (
                    <li key={s}>{s}</li>
                  ))}
                </ul>
              ) : (
                <p className="text-muted-foreground text-sm">Build more projects and skills</p>
              )}
            </div>
            <div>
              <p className="text-sm font-medium text-orange-400 mb-2">Areas to improve</p>
              {weaknesses.length ? (
                <ul className="list-disc list-inside text-muted-foreground">
                  {weaknesses.map((w) => (
                    <li key={w}>{w}</li>
                  ))}
                </ul>
              ) : (
                <p className="text-muted-foreground text-sm">Balanced profile — keep going!</p>
              )}
            </div>
            <div className="p-4 bg-white/5 rounded-xl">
              <p className="text-xs text-muted-foreground uppercase tracking-wider mb-1">
                Industry benchmark
              </p>
              <p className="text-white text-sm">
                Students with IRS 70+ receive ~2× more interview invites on AntCode.
              </p>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
