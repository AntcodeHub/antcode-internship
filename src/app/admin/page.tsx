"use client";

import { useState, useEffect } from "react";
import {
  Users,
  Building2,
  Briefcase,
  Clock,
  CheckCircle2,
  FileText,
  TrendingUp,
  ArrowRight,
  Plus,
  ShieldCheck,
  BarChart3
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { cn } from "@/lib/utils";
import Link from "next/link";
import { motion } from "framer-motion";
import { collection, onSnapshot } from "firebase/firestore";
import { db } from "@/lib/firebase";
import { StudentProfile, Company, Internship, Application } from "@/types";

const quickActions = [
  { title: "Internship approvals", description: "Approve, feature, and monitor postings", href: "/admin/internships", icon: Briefcase },
  { title: "Applications control", description: "Spam, disputes, and overrides", href: "/admin/applications", icon: FileText },
  { title: "Platform analytics", description: "DAU, conversions, skill insights", href: "/admin/analytics", icon: BarChart3 },
  { title: "AI monitoring", description: "Match logs and weight tuning", href: "/admin/ai-monitoring", icon: ShieldCheck },
  { title: "Moderation", description: "Reports, fraud, audit logs", href: "/admin/moderation", icon: ShieldCheck },
  { title: "User control center", description: "Roles, bans, and access", href: "/admin/users", icon: Users },
];

export default function AdminDashboard() {
  const [students, setStudents] = useState<StudentProfile[]>([]);
  const [companies, setCompanies] = useState<Company[]>([]);
  const [internships, setInternships] = useState<Internship[]>([]);
  const [applications, setApplications] = useState<Application[]>([]);

  // Real-time listeners for admin statistics
  useEffect(() => {
    const unsubscribeStudents = onSnapshot(collection(db, 'student_profiles'), (snapshot) => {
      const data = snapshot.docs.map(doc => ({ userId: doc.id, ...doc.data() } as StudentProfile));
      setStudents(data);
    });

    const unsubscribeCompanies = onSnapshot(collection(db, 'companies'), (snapshot) => {
      const data = snapshot.docs.map(doc => ({ userId: doc.id, ...doc.data() } as Company));
      setCompanies(data);
    });

    const unsubscribeInternships = onSnapshot(collection(db, 'internships'), (snapshot) => {
      const data = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Internship));
      setInternships(data);
    });

    const unsubscribeApplications = onSnapshot(collection(db, 'applications'), (snapshot) => {
      const data = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Application));
      setApplications(data);
    });

    return () => {
      unsubscribeStudents();
      unsubscribeCompanies();
      unsubscribeInternships();
      unsubscribeApplications();
    };
  }, []);

  // Calculate stats from real data
  const stats = [
    {
      title: "Total Students",
      value: students.length.toString(),
      icon: Users,
      color: "bg-blue-500/20 text-blue-500",
      trend: "+12%"
    },
    {
      title: "Total Companies",
      value: companies.length.toString(),
      icon: Building2,
      color: "bg-purple-500/20 text-purple-500",
      trend: "+8%"
    },
    {
      title: "Total Internships",
      value: internships.length.toString(),
      icon: Briefcase,
      color: "bg-green-500/20 text-green-500",
      trend: "+15%"
    },
    {
      title: "Pending Approvals",
      value: internships.filter(i => i.status === 'pending').length.toString(),
      icon: Clock,
      color: "bg-yellow-500/20 text-yellow-500",
      trend: "0%"
    },
    {
      title: "Active Internships",
      value: internships.filter(i => i.status === 'approved').length.toString(),
      icon: CheckCircle2,
      color: "bg-emerald-500/20 text-emerald-500",
      trend: "+5%"
    },
    {
      title: "Total Applications",
      value: applications.length.toString(),
      icon: FileText,
      color: "bg-pink-500/20 text-pink-500",
      trend: "+20%"
    },
  ];

  const recentActivities = [
    ...(students.slice(-3).reverse().map((s, i) => ({
      id: `student-${i}`,
      type: "student" as const,
      message: `New student registered: ${s.fullName}`,
      time: `${(i + 1) * 5} minutes ago`
    }))),
    ...(companies.slice(-2).reverse().map((c, i) => ({
      id: `company-${i}`,
      type: "company" as const,
      message: `New company registered: ${c.companyName}`,
      time: `${(i + 1) * 15} minutes ago`
    }))),
  ].slice(0, 5);

  return (
    <div className="space-y-8">
      {/* Statistics Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {stats.map((stat, index) => {
          const Icon = stat.icon;
          return (
            <motion.div
              key={stat.title}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.1 }}
            >
              <Card className="glass-card border-white/5 hover:border-white/10 transition-all">
                <CardContent className="p-6">
                  <div className="flex items-center justify-between mb-4">
                    <div className={cn("w-12 h-12 rounded-xl flex items-center justify-center", stat.color)}>
                      <Icon size={24} />
                    </div>
                    <div className="flex items-center gap-1 text-sm text-muted-foreground">
                      <TrendingUp size={16} className={stat.trend.startsWith("+") ? "text-green-500" : "text-red-500"} />
                      <span className={stat.trend.startsWith("+") ? "text-green-500" : "text-red-500"}>{stat.trend}</span>
                    </div>
                  </div>
                  <h3 className="text-3xl font-bold text-white mb-1">{stat.value}</h3>
                  <p className="text-muted-foreground">{stat.title}</p>
                </CardContent>
              </Card>
            </motion.div>
          );
        })}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Recent Activity Feed */}
        <motion.div
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.4 }}
          className="lg:col-span-2"
        >
          <Card className="glass-card border-white/5">
            <CardHeader className="border-b border-white/5">
              <CardTitle className="text-white">Recent Activity</CardTitle>
            </CardHeader>
            <CardContent className="p-6">
              <div className="space-y-4">
                {recentActivities.map((activity) => (
                  <div
                    key={activity.id}
                    className="flex items-start gap-4 p-4 rounded-lg bg-white/5 hover:bg-white/10 transition-all"
                  >
                    <div
                      className={cn(
                        "w-2 h-2 rounded-full mt-2",
                        activity.type === "student" && "bg-blue-500",
                        activity.type === "company" && "bg-purple-500"
                      )}
                    />
                    <div className="flex-1">
                      <p className="text-white font-medium">{activity.message}</p>
                      <p className="text-sm text-muted-foreground mt-1">{activity.time}</p>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </motion.div>

        {/* Quick Actions */}
        <motion.div
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.5 }}
        >
          <Card className="glass-card border-white/5">
            <CardHeader className="border-b border-white/5">
              <CardTitle className="text-white">Quick Actions</CardTitle>
            </CardHeader>
            <CardContent className="p-6">
              <div className="space-y-3">
                {quickActions.map((action) => {
                  const Icon = action.icon;
                  return (
                    <Link key={action.title} href={action.href}>
                      <Button
                        variant="ghost"
                        className="w-full justify-start h-auto p-4 hover:bg-white/5 text-left"
                      >
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 bg-primary/20 rounded-lg flex items-center justify-center">
                            <Icon size={20} className="text-primary" />
                          </div>
                          <div className="flex-1">
                            <p className="text-white font-medium">{action.title}</p>
                            <p className="text-sm text-muted-foreground">{action.description}</p>
                          </div>
                          <ArrowRight size={16} className="text-muted-foreground" />
                        </div>
                      </Button>
                    </Link>
                  );
                })}
              </div>
            </CardContent>
          </Card>
        </motion.div>
      </div>

      {/* Charts Section - Placeholder for now */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.6 }}
      >
        <Card className="glass-card border-white/5">
          <CardHeader className="border-b border-white/5">
            <CardTitle className="text-white">Growth Overview</CardTitle>
          </CardHeader>
          <CardContent className="p-6">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div className="p-6 bg-white/5 rounded-lg">
                <h4 className="text-lg font-semibold text-white mb-2">Student Registrations</h4>
                <p className="text-3xl font-bold text-primary">+234</p>
                <p className="text-sm text-muted-foreground mt-1">This month</p>
              </div>
              <div className="p-6 bg-white/5 rounded-lg">
                <h4 className="text-lg font-semibold text-white mb-2">Company Registrations</h4>
                <p className="text-3xl font-bold text-secondary">+12</p>
                <p className="text-sm text-muted-foreground mt-1">This month</p>
              </div>
              <div className="p-6 bg-white/5 rounded-lg">
                <h4 className="text-lg font-semibold text-white mb-2">Internship Growth</h4>
                <p className="text-3xl font-bold text-green-500">+45</p>
                <p className="text-sm text-muted-foreground mt-1">This month</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </motion.div>
    </div>
  );
}
