"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import {
  School,
  TrendingUp,
  Users,
  Briefcase,
  Loader2,
  BarChart3,
  Award,
} from "lucide-react";
import { useAppStore } from "@/store/use-app-store";
import { doc, onSnapshot, collection, query, where } from "firebase/firestore";
import { db } from "@/lib/firebase";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { UniversityPartner, StudentProfile, Application } from "@/types";

export default function UniversityDashboardPage() {
  const { user } = useAppStore();
  const [partner, setPartner] = useState<UniversityPartner | null>(null);
  const [students, setStudents] = useState<StudentProfile[]>([]);
  const [applications, setApplications] = useState<Application[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  const institutionName = partner?.institutionName || user?.displayName || "";

  // Real-time listeners for university data
  useEffect(() => {
    if (!user?.id || user.role !== "university") return;

    const unsubscribePartner = onSnapshot(doc(db, 'university_partners', user.id), (snapshot) => {
      if (snapshot.exists()) {
        setPartner(snapshot.data() as UniversityPartner);
      }
    });

    const unsubscribeStudents = onSnapshot(
      query(collection(db, 'student_profiles'), where('university', '==', institutionName)),
      (snapshot) => {
        const data = snapshot.docs.map(doc => ({ userId: doc.id, ...doc.data() } as StudentProfile));
        setStudents(data);
      }
    );

    const unsubscribeApplications = onSnapshot(collection(db, 'applications'), (snapshot) => {
      const data = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Application));
      // Filter applications for students from this university
      const universityStudentIds = students.map(s => s.userId);
      const universityApplications = data.filter(app => universityStudentIds.includes(app.studentId));
      setApplications(universityApplications);
      setIsLoading(false);
    });

    return () => {
      unsubscribePartner();
      unsubscribeStudents();
      unsubscribeApplications();
    };
  }, [user?.id, user?.role, institutionName]);

  if (user?.role !== "university") {
    return (
      <div className="text-center py-20">
        <p className="text-muted-foreground">
          This dashboard is for institutional partner accounts.
        </p>
        <Link href="/dashboard" className="text-primary font-bold mt-4 inline-block">
          Student dashboard
        </Link>
      </div>
    );
  }

  // Calculate stats from real-time data
  const stats = {
    totalStudents: students.length,
    placedStudents: applications.filter(a => a.status === 'Accepted').length,
    placementRate: students.length > 0 ? (applications.filter(a => a.status === 'Accepted').length / students.length) * 100 : 0,
    averageIRS: students.length > 0 ? students.reduce((sum, s) => sum + (s.readinessScore?.total || 0), 0) / students.length : 0,
    acceptedCount: applications.filter(a => a.status === 'Accepted').length,
    averageReadinessScore: students.length > 0 ? students.reduce((sum, s) => sum + (s.readinessScore?.total || 0), 0) / students.length : 0,
    studentsWithApplications: applications.length,
    interviewCount: applications.filter(a => a.status === 'Interview').length,
    institutionName,
    byDepartment: students.reduce((acc, s) => {
      const dept = s.department || 'Unknown';
      acc[dept] = (acc[dept] || 0) + 1;
      return acc;
    }, {} as Record<string, number>),
  };

  if (!institutionName) {
    return (
      <div className="text-center py-20 text-muted-foreground">
        Set your institution name in your account profile to load analytics.
      </div>
    );
  }

  return (
    <div className="space-y-10 max-w-6xl mx-auto">
      <div>
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-primary/10 text-primary text-xs font-bold border border-primary/20 mb-4">
          <School size={14} /> INSTITUTIONAL PORTAL
        </div>
        <h1 className="text-4xl font-bold font-heading tracking-tight">
          {institutionName}
        </h1>
        <p className="text-muted-foreground text-lg mt-2">
          Track placement rates and average Internship Readiness Scores for your
          students.
        </p>
      </div>

      {isLoading ? (
        <div className="flex justify-center py-20">
          <Loader2 className="w-8 h-8 animate-spin text-primary" />
        </div>
      ) : stats ? (
        <>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            <StatCard
              label="Registered students"
              value={String(stats.totalStudents)}
              icon={Users}
              color="text-blue-500"
            />
            <StatCard
              label="Placement rate"
              value={`${stats.placementRate}%`}
              icon={TrendingUp}
              color="text-success"
              sub={`${stats.acceptedCount} accepted offers`}
            />
            <StatCard
              label="Avg readiness (IRS)"
              value={`${stats.averageReadinessScore}%`}
              icon={BarChart3}
              color="text-primary"
            />
            <StatCard
              label="Active applicants"
              value={String(stats.studentsWithApplications)}
              icon={Briefcase}
              color="text-warning"
              sub={`${stats.interviewCount} in interview stage`}
            />
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            <Card className="glass-card border-white/5">
              <CardHeader>
                <CardTitle className="font-heading flex items-center gap-2">
                  <Award size={20} className="text-primary" /> Readiness overview
                </CardTitle>
                <CardDescription>
                  Average IRS across all students at {stats.institutionName}.
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex justify-between text-sm font-bold">
                  <span>Average IRS</span>
                  <span className="text-primary text-2xl">
                    {stats.averageReadinessScore}%
                  </span>
                </div>
                <Progress value={stats.averageReadinessScore} className="h-3" />
                <p className="text-xs text-muted-foreground">
                  Students with at least one application:{" "}
                  <strong>{stats.studentsWithApplications}</strong> of{" "}
                  {stats.totalStudents}
                </p>
              </CardContent>
            </Card>

            <Card className="glass-card border-white/5">
              <CardHeader>
                <CardTitle className="font-heading">Placement funnel</CardTitle>
                <CardDescription>
                  Hiring outcomes linked to your student body on AntCode.
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <FunnelRow label="Students on platform" value={stats.totalStudents} max={stats.totalStudents || 1} />
                <FunnelRow
                  label="Applied to internships"
                  value={stats.studentsWithApplications}
                  max={stats.totalStudents || 1}
                />
                <FunnelRow
                  label="Interview stage"
                  value={stats.interviewCount}
                  max={stats.totalStudents || 1}
                />
                <FunnelRow
                  label="Accepted placements"
                  value={stats.acceptedCount}
                  max={stats.totalStudents || 1}
                  highlight
                />
              </CardContent>
            </Card>
          </div>

          <Card className="glass-card border-white/5">
            <CardHeader>
              <CardTitle className="font-heading">By department</CardTitle>
              <CardDescription>
                Student count and average IRS per academic department.
              </CardDescription>
            </CardHeader>
            <CardContent>
              {stats.byDepartment.length ? (
                <div className="space-y-4">
                  {stats.byDepartment.map((row) => (
                    <div
                      key={row.department}
                      className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-4 rounded-xl bg-white/5 border border-white/5"
                    >
                      <div>
                        <p className="font-bold">{row.department}</p>
                        <p className="text-xs text-muted-foreground">
                          {row.count} student{row.count !== 1 ? "s" : ""}
                        </p>
                      </div>
                      <div className="flex items-center gap-4 min-w-[200px]">
                        <Progress value={row.avgIrs} className="h-2 flex-1" />
                        <span className="text-sm font-bold text-primary w-12 text-right">
                          {row.avgIrs}%
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-sm text-muted-foreground text-center py-8">
                  No department data yet. Students should complete profiles with
                  department fields.
                </p>
              )}
            </CardContent>
          </Card>
        </>
      ) : null}
    </div>
  );
}

function StatCard({
  label,
  value,
  icon: Icon,
  color,
  sub,
}: {
  label: string;
  value: string;
  icon: React.ComponentType<{ size?: number; className?: string }>;
  color: string;
  sub?: string;
}) {
  return (
    <Card className="glass-card border-white/5">
      <CardContent className="p-6 flex items-center gap-4">
        <div className={`w-12 h-12 rounded-xl bg-white/5 flex items-center justify-center ${color}`}>
          <Icon size={24} />
        </div>
        <div>
          <p className="text-xs text-muted-foreground font-bold uppercase">{label}</p>
          <p className="text-2xl font-bold">{value}</p>
          {sub && <p className="text-[10px] text-muted-foreground mt-1">{sub}</p>}
        </div>
      </CardContent>
    </Card>
  );
}

function FunnelRow({
  label,
  value,
  max,
  highlight,
}: {
  label: string;
  value: number;
  max: number;
  highlight?: boolean;
}) {
  const pct = Math.round((value / max) * 100);
  return (
    <div className="space-y-1">
      <div className="flex justify-between text-sm">
        <span className={highlight ? "font-bold text-success" : ""}>{label}</span>
        <span className="font-bold">{value}</span>
      </div>
      <Progress value={pct} className="h-1.5" />
    </div>
  );
}
