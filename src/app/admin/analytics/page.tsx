"use client";

import { useQuery } from "@tanstack/react-query";
import { BarChart3, Users, Building2, TrendingUp, Brain, Trophy } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { adminFetch } from "@/lib/admin-fetch";
import { StatCard } from "@/components/admin/stat-card";
import { cn } from "@/lib/utils";

async function fetchAnalytics() {
  const res = await adminFetch("/api/admin/analytics");
  if (!res.ok) throw new Error("Failed to load analytics");
  return res.json();
}

export default function AnalyticsPage() {
  const { data, isLoading, error } = useQuery({
    queryKey: ["admin-analytics"],
    queryFn: fetchAnalytics,
  });

  if (isLoading) {
    return (
      <div className="flex justify-center py-24">
        <div className="animate-spin h-10 w-10 border-b-2 border-primary rounded-full" />
      </div>
    );
  }

  if (error || !data) {
    return <p className="text-red-400">Failed to load analytics</p>;
  }

  const { platform, students, companies, applications, internships } = data;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-white">Analytics & Insights</h1>
        <p className="text-muted-foreground">Platform, student, and company intelligence</p>
      </div>

      <Tabs defaultValue="platform" className="space-y-6">
        <TabsList className="bg-white/5 border border-white/10">
          <TabsTrigger value="platform">Platform</TabsTrigger>
          <TabsTrigger value="students">Students</TabsTrigger>
          <TabsTrigger value="companies">Companies</TabsTrigger>
          <TabsTrigger value="internships">Internships</TabsTrigger>
        </TabsList>

        <TabsContent value="platform" className="space-y-6">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            <StatCard title="Total users" value={platform.totalUsers} icon={Users} />
            <StatCard title="Students" value={platform.totalStudents} icon={Users} color="bg-green-500/20 text-green-500" />
            <StatCard title="Companies" value={platform.totalCompanies} icon={Building2} color="bg-blue-500/20 text-blue-500" />
            <StatCard title="MAU (est.)" value={platform.mauEstimate} icon={TrendingUp} color="bg-purple-500/20 text-purple-500" />
          </div>
          <div className="grid grid-cols-2 lg:grid-cols-3 gap-4">
            <StatCard title="Internships (30d)" value={platform.internshipGrowth30d} icon={BarChart3} />
            <StatCard title="Applications (30d)" value={platform.applicationVolume30d} icon={BarChart3} />
            <StatCard title="Pending approvals" value={platform.pendingInternships} icon={BarChart3} color="bg-yellow-500/20 text-yellow-500" />
          </div>
          <Card className="glass-card border-white/5">
            <CardHeader>
              <CardTitle className="text-white">Conversion funnel</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex justify-between items-center p-4 bg-white/5 rounded-lg">
                <span className="text-muted-foreground">Student → Application</span>
                <span className="text-2xl font-bold text-primary">{platform.conversionStudentToApplication}%</span>
              </div>
              <div className="flex justify-between items-center p-4 bg-white/5 rounded-lg">
                <span className="text-muted-foreground">Application → Acceptance</span>
                <span className="text-2xl font-bold text-green-500">{platform.conversionApplicationToAcceptance}%</span>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="students" className="space-y-6">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            <StatCard title="Total students" value={students.total} icon={Users} />
            <StatCard title="Active" value={students.active} icon={Users} color="bg-green-500/20 text-green-500" />
            <StatCard title="Verified" value={students.verified} icon={Users} />
            <StatCard title="Avg IRS" value={students.avgReadinessScore} icon={Brain} color="bg-purple-500/20 text-purple-500" />
          </div>
          <Card className="glass-card border-white/5">
            <CardHeader>
              <CardTitle className="text-white flex items-center gap-2">
                <Brain className="h-5 w-5" /> Skill distribution
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-2">
              {Object.entries(students.skillDistribution as Record<string, number>).map(([skill, count]) => (
                <div key={skill} className="flex items-center gap-3">
                  <span className="text-muted-foreground w-24 capitalize">{skill}</span>
                  <div className="flex-1 h-2 bg-white/10 rounded-full overflow-hidden">
                    <div
                      className="h-full bg-primary rounded-full"
                      style={{
                        width: `${Math.min(100, (count / Math.max(students.total, 1)) * 100)}%`,
                      }}
                    />
                  </div>
                  <span className="text-white text-sm w-8">{count}</span>
                </div>
              ))}
            </CardContent>
          </Card>
          <Card className="glass-card border-white/5">
            <CardHeader>
              <CardTitle className="text-white flex items-center gap-2">
                <Trophy className="h-5 w-5" /> Top performers (IRS)
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-2">
                {students.topPerformers?.map((s: { fullName: string; score: number; tier: string }, i: number) => (
                  <div key={i} className="flex justify-between p-3 bg-white/5 rounded-lg">
                    <span className="text-white">{s.fullName}</span>
                    <span className="text-primary font-bold">{s.score} · {s.tier}</span>
                  </div>
                ))}
              </div>
              <p className="text-sm text-muted-foreground mt-4">
                Avg profile completion: {students.avgProfileCompletion}%
              </p>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="companies" className="space-y-6">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            <StatCard title="Total companies" value={companies.total} icon={Building2} />
            <StatCard title="Verified" value={companies.verified} icon={Building2} color="bg-green-500/20 text-green-500" />
            <StatCard title="Active" value={companies.active} icon={Building2} />
            <StatCard title="Suspicious" value={companies.suspiciousCount} icon={Building2} color="bg-red-500/20 text-red-500" />
          </div>
          <Card className="glass-card border-white/5">
            <CardHeader>
              <CardTitle className="text-white">Hiring performance by company</CardTitle>
            </CardHeader>
            <CardContent className="space-y-2 max-h-96 overflow-y-auto">
              {companies.postingFrequency?.slice(0, 15).map((c: {
                companyName: string;
                recentPostings: number;
                hiringSuccessRate: number;
                suspicious: boolean;
              }) => (
                <div
                  key={c.companyName}
                  className={cn(
                    "flex justify-between p-3 rounded-lg",
                    c.suspicious ? "bg-red-500/10 border border-red-500/20" : "bg-white/5"
                  )}
                >
                  <div>
                    <p className="text-white font-medium">{c.companyName}</p>
                    <p className="text-xs text-muted-foreground">{c.recentPostings} posts (30d)</p>
                  </div>
                  <span className="text-primary font-bold">{c.hiringSuccessRate}% hire rate</span>
                </div>
              ))}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="internships" className="space-y-6">
          <div className="grid grid-cols-2 gap-4">
            <StatCard title="Suspected spam apps" value={applications.spamCount} icon={BarChart3} color="bg-orange-500/20 text-orange-500" />
            <StatCard title="Open disputes" value={applications.pipeline.openDisputes} icon={BarChart3} />
          </div>
          <Card className="glass-card border-white/5">
            <CardHeader>
              <CardTitle className="text-white">Top internships by applications</CardTitle>
            </CardHeader>
            <CardContent className="space-y-2 max-h-96 overflow-y-auto">
              {internships.performance?.slice(0, 12).map((i: {
                id: string;
                title: string;
                companyName: string;
                applicationsCount: number;
                acceptanceRate: number;
                engagementScore: number;
              }) => (
                <div key={i.id} className="flex justify-between p-3 bg-white/5 rounded-lg">
                  <div>
                    <p className="text-white font-medium">{i.title}</p>
                    <p className="text-xs text-muted-foreground">{i.companyName}</p>
                  </div>
                  <div className="text-right text-sm">
                    <p className="text-white">{i.applicationsCount} apps</p>
                    <p className="text-green-500">{i.acceptanceRate}% accepted</p>
                  </div>
                </div>
              ))}
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
