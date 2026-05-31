"use client";

import { useQuery } from "@tanstack/react-query";
import { FileText, CheckCircle2, TrendingUp, Brain } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { PageHeader } from "@/components/student/page-header";
import { useAppStore } from "@/store/use-app-store";
import { getStudentProfile, getApplicationsForStudent } from "@/lib/firestore";
import { computeApplicationStats, computeSkillGrowth } from "@/lib/student-progress";
import { calculateIRS } from "@/lib/irs";

export default function ProgressDashboardPage() {
  const { user } = useAppStore();

  const { data: profile } = useQuery({
    queryKey: ["student-profile", user?.id],
    queryFn: () => getStudentProfile(user?.id as string),
    enabled: !!user?.id,
  });

  const { data: applications = [] } = useQuery({
    queryKey: ["applications", user?.id],
    queryFn: () => getApplicationsForStudent(user?.id as string),
    enabled: !!user?.id,
  });

  const stats = computeApplicationStats(applications);
  const growth = profile ? computeSkillGrowth(profile) : null;
  const irs = profile ? calculateIRS(profile) : null;

  return (
    <div className="space-y-8 pb-16">
      <PageHeader
        title="Progress Dashboard"
        description="Track applications, acceptance rate, and skill growth over time."
      />

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { label: "Applications", value: stats.total, icon: FileText },
          { label: "Acceptance rate", value: `${stats.acceptanceRate}%`, icon: CheckCircle2 },
          { label: "Interviews", value: stats.interview, icon: TrendingUp },
          { label: "IRS score", value: irs?.total ?? 0, icon: Brain },
        ].map(({ label, value, icon: Icon }) => (
          <Card key={label} className="glass-card border-white/5">
            <CardContent className="p-5">
              <Icon className="h-5 w-5 text-primary mb-2" />
              <p className="text-2xl font-bold text-white">{value}</p>
              <p className="text-sm text-muted-foreground">{label}</p>
            </CardContent>
          </Card>
        ))}
      </div>

      <Card className="glass-card border-white/5">
        <CardHeader>
          <CardTitle>Application pipeline</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          {Object.entries(stats.byStatus).map(([status, count]) => (
            <div key={status}>
              <div className="flex justify-between text-sm mb-1">
                <span className="text-white">{status}</span>
                <span className="text-muted-foreground">{count}</span>
              </div>
              <Progress
                value={stats.total > 0 ? (count / stats.total) * 100 : 0}
                className="h-2"
              />
            </div>
          ))}
        </CardContent>
      </Card>

      {growth && (
        <Card className="glass-card border-white/5">
          <CardHeader>
            <CardTitle>Skills growth snapshot</CardTitle>
          </CardHeader>
          <CardContent className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <div className="p-4 bg-white/5 rounded-xl text-center">
              <p className="text-2xl font-bold text-primary">{growth.skillsCount}</p>
              <p className="text-xs text-muted-foreground">Skills listed</p>
            </div>
            <div className="p-4 bg-white/5 rounded-xl text-center">
              <p className="text-2xl font-bold text-primary">{growth.projectsCount}</p>
              <p className="text-xs text-muted-foreground">Projects</p>
            </div>
            <div className="p-4 bg-white/5 rounded-xl text-center">
              <p className="text-2xl font-bold text-primary">{growth.certificationsCount}</p>
              <p className="text-xs text-muted-foreground">Certifications</p>
            </div>
            <div className="p-4 bg-white/5 rounded-xl text-center">
              <p className="text-2xl font-bold text-primary">{growth.completion}%</p>
              <p className="text-xs text-muted-foreground">Profile complete</p>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
