"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import {
  Plus,
  Users,
  Briefcase,
  MessageSquare,
  Shield,
  BarChart3,
  Kanban,
  ChevronRight,
  Loader2,
} from "lucide-react";
import { motion } from "framer-motion";
import { useAppStore } from "@/store/use-app-store";
import { collection, query, where, onSnapshot, doc } from "firebase/firestore";
import { db } from "@/lib/firebase";
import { calculateIRS } from "@/lib/irs";
import PostInternshipModal from "@/components/dashboard/PostInternshipModal";
import { Internship, Application, StudentProfile } from "@/types";

export default function CompanyDashboard() {
  const { user } = useAppStore();
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [internships, setInternships] = useState<Internship[]>([]);
  const [applications, setApplications] = useState<Application[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const companyId = user?.id ?? "";

  // Real-time listeners for company data
  useEffect(() => {
    if (!companyId) return;

    const unsubscribeInternships = onSnapshot(
      query(collection(db, 'internships'), where('companyId', '==', companyId)),
      (snapshot) => {
        const data = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Internship));
        setInternships(data);
      }
    );

    const unsubscribeApplications = onSnapshot(
      query(collection(db, 'applications'), where('companyId', '==', companyId)),
      (snapshot) => {
        const data = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Application));
        setApplications(data);
        setIsLoading(false);
      }
    );

    return () => {
      unsubscribeInternships();
      unsubscribeApplications();
    };
  }, [companyId]);

  const interviewCount =
    applications?.filter((a) => a.status === "Interview").length ?? 0;
  const reviewCount =
    applications?.filter((a) => a.status === "Under Review").length ?? 0;

  const stats = [
    {
      label: "Active Internships",
      value: String(internships?.length ?? 0),
      icon: Briefcase,
      color: "text-blue-500",
    },
    {
      label: "Total Applicants",
      value: String(applications?.length ?? 0),
      icon: Users,
      color: "text-purple-500",
    },
    {
      label: "Interviews",
      value: String(interviewCount),
      icon: MessageSquare,
      color: "text-green-500",
    },
    {
      label: "In Review",
      value: String(reviewCount),
      icon: BarChart3,
      color: "text-orange-500",
    },
  ];

  const recentApplicants = (applications ?? []).slice(0, 5);

  if (user?.role !== "company") {
    return (
      <div className="text-center py-20">
        <p className="text-muted-foreground mb-4">This page is for company recruiters.</p>
        <Link href="/dashboard">
          <Button>Student dashboard</Button>
        </Link>
      </div>
    );
  }

  return (
    <div className="space-y-10">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h1 className="text-3xl font-bold font-heading tracking-tight">Company Dashboard</h1>
          <p className="text-muted-foreground">
            Manage internships, discover talent, and run your ATS pipeline.
          </p>
        </div>
        <Button
          onClick={() => setIsModalOpen(true)}
          className="bg-primary text-white h-12 px-6 rounded-xl font-bold"
        >
          <Plus className="w-5 h-5 mr-2" /> Post New Internship
        </Button>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <Link href="/dashboard/company/talent">
          <Card className="glass-card border-primary/20 hover:border-primary/40 transition-all cursor-pointer group">
            <CardContent className="p-6 flex items-center justify-between">
              <div className="flex items-center gap-4">
                <BarChart3 className="text-primary w-8 h-8" />
                <div>
                  <p className="font-bold font-heading">Talent Analytics</p>
                  <p className="text-sm text-muted-foreground">
                    Filter by IRS, skills & region
                  </p>
                </div>
              </div>
              <ChevronRight className="group-hover:translate-x-1 transition-transform" />
            </CardContent>
          </Card>
        </Link>
        <Link href="/dashboard/company/ats">
          <Card className="glass-card border-primary/20 hover:border-primary/40 transition-all cursor-pointer group">
            <CardContent className="p-6 flex items-center justify-between">
              <div className="flex items-center gap-4">
                <Kanban className="text-primary w-8 h-8" />
                <div>
                  <p className="font-bold font-heading">ATS Pipeline</p>
                  <p className="text-sm text-muted-foreground">
                    Move candidates & schedule interviews
                  </p>
                </div>
              </div>
              <ChevronRight className="group-hover:translate-x-1 transition-transform" />
            </CardContent>
          </Card>
        </Link>
      </div>

      <PostInternshipModal open={isModalOpen} onOpenChange={setIsModalOpen} />

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        {stats.map((stat, i) => (
          <motion.div
            key={stat.label}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.1 }}
          >
            <Card className="glass-card border-white/5">
              <CardContent className="p-6 flex items-center gap-4">
                <div
                  className={`w-12 h-12 rounded-xl bg-white/5 flex items-center justify-center ${stat.color}`}
                >
                  <stat.icon size={24} />
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">{stat.label}</p>
                  <p className="text-2xl font-bold">{stat.value}</p>
                </div>
              </CardContent>
            </Card>
          </motion.div>
        ))}
      </div>

      <Card className="glass-card border-white/5">
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle className="font-heading">Recent applicants</CardTitle>
              <CardDescription>
                Latest candidates in your hiring pipeline.
              </CardDescription>
            </div>
            <Link href="/dashboard/company/ats">
              <Button variant="ghost" className="text-primary font-bold">
                Open ATS <ChevronRight size={16} className="ml-1" />
              </Button>
            </Link>
          </div>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <div className="flex justify-center py-12">
              <Loader2 className="animate-spin text-primary" />
            </div>
          ) : recentApplicants.length ? (
            <div className="space-y-4">
              {recentApplicants.map((app) => (
                <ApplicantRow key={app.id} studentId={app.studentId} status={app.status} />
              ))}
            </div>
          ) : (
            <p className="text-center text-muted-foreground py-12">
              No applications yet. Post an internship to start receiving candidates.
            </p>
          )}
        </CardContent>
      </Card>

      <Card className="glass-card border-white/5">
        <CardContent className="flex items-center gap-4 p-6">
          <div className="w-10 h-10 rounded-full bg-blue-500/10 text-blue-500 flex items-center justify-center">
            <Shield size={20} />
          </div>
          <div>
            <p className="text-sm font-bold">Verification Status</p>
            <p className="text-xs text-muted-foreground">Premium Company Badge Active</p>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

function ApplicantRow({
  studentId,
  status,
}: {
  studentId: string;
  status: string;
}) {
  const [student, setStudent] = useState<StudentProfile | null>(null);

  useEffect(() => {
    const unsubscribe = onSnapshot(doc(db, 'student_profiles', studentId), (snapshot) => {
      if (snapshot.exists()) {
        setStudent(snapshot.data() as StudentProfile);
      } else {
        setStudent(null);
      }
    });

    return () => unsubscribe();
  }, [studentId]);

  const irs = student ? calculateIRS(student).total : 0;

  return (
    <div className="flex items-center justify-between p-4 rounded-xl border border-white/5 bg-white/5">
      <div className="flex items-center gap-4">
        <div className="w-10 h-10 rounded-full bg-primary/20 flex items-center justify-center font-bold text-primary">
          {(student?.fullName ?? "?")[0]}
        </div>
        <div>
          <p className="font-bold">{student?.fullName ?? "Candidate"}</p>
          <p className="text-xs text-muted-foreground">
            {student?.university ?? "—"} · {status}
          </p>
        </div>
      </div>
      <p className="text-sm font-bold text-primary">{irs}% IRS</p>
    </div>
  );
}
