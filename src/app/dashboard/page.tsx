"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { motion } from "framer-motion";
import {
  Trophy,
  Target,
  Brain,
  Users,
  Zap,
  ShieldCheck,
  ChevronRight,
  TrendingUp,
  Award,
  Sparkles,
  BarChart3,
  FileSearch,
  MessageSquareCode,
  Github,
  Loader2,
  Briefcase,
  BookOpen,
  LineChart,
} from "lucide-react";
import { computeProfileCompletion } from "@/lib/skill-passport";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";

import { useAppStore } from "@/store/use-app-store";
import { doc, onSnapshot } from "firebase/firestore";
import { db } from "@/lib/firebase";
import { calculateIRS, getReputationTier } from "@/lib/irs";
import { StudentProfile } from "@/types";

export default function StudentDashboardV2() {
  const { user } = useAppStore();
  const router = useRouter();
  const [profile, setProfile] = useState<StudentProfile | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    if (user?.role === "company") router.replace("/dashboard/company");
    if (user?.role === "university") router.replace("/dashboard/university");
  }, [user?.role, router]);

  // Real-time listener for student profile
  useEffect(() => {
    if (!user?.id) return;

    const unsubscribe = onSnapshot(doc(db, 'student_profiles', user.id), (snapshot) => {
      if (snapshot.exists()) {
        setProfile(snapshot.data() as StudentProfile);
      } else {
        setProfile(null);
      }
      setIsLoading(false);
    });

    return () => unsubscribe();
  }, [user?.id]);

  const irs = profile ? calculateIRS(profile) : {
    total: 0,
    technicalSkills: 0,
    projects: 0,
    communication: 0,
    teamwork: 0,
    consistency: 0,
  };

  const tier = getReputationTier(irs.total);
  const profileCompletion = profile ? computeProfileCompletion(profile) : 0;

  const quickLinks = [
    { label: "Skill Passport", href: "/dashboard/skill-passport", icon: Award, desc: `${profileCompletion}% complete` },
    { label: "AI Matches", href: "/dashboard/matches", icon: Sparkles, desc: "Internship fit" },
    { label: "Discover", href: "/internships", icon: Briefcase, desc: "Browse roles" },
    { label: "Applications", href: "/dashboard/applications", icon: FileSearch, desc: "Track status" },
    { label: "Learn", href: "/dashboard/learn", icon: BookOpen, desc: "Close skill gaps" },
    { label: "Progress", href: "/dashboard/progress", icon: LineChart, desc: "Your stats" },
  ];

  const readinessMetrics = [
    { label: "Technical Skills", value: irs.technicalSkills, color: "bg-success" },
    { label: "Projects", value: irs.projects, color: "bg-blue-500" },
    { label: "Communication", value: irs.communication, color: "bg-purple-500" },
    { label: "Teamwork", value: irs.teamwork, color: "bg-accent" },
    { label: "Consistency", value: irs.consistency, color: "bg-warning" },
  ];

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <Loader2 className="w-8 h-8 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div className="space-y-8 pb-12">
      {/* Header with Reputation Tier */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-end gap-6">
        <div>
          <div className="flex items-center gap-3 mb-2">
            <h1 className="text-4xl font-bold font-heading">Reputation System</h1>
            <div className={`px-4 py-1 rounded-full bg-gradient-to-r ${
              tier === 'Diamond' ? 'from-primary to-accent' : 
              tier === 'Platinum' ? 'from-blue-500 to-primary' : 
              tier === 'Gold' ? 'from-warning to-orange-500' : 'from-slate-500 to-slate-700'
            } text-white text-xs font-bold flex items-center gap-2 shadow-lg shadow-primary/20`}>
              <Trophy size={14} /> {tier.toUpperCase()} TIER
            </div>
          </div>
          <p className="text-muted-foreground text-lg italic">"Your skills speak louder than your CV."</p>
        </div>
        <div className="flex gap-4">
          <Button variant="outline" className="border-white/5 bg-white/5 h-12 rounded-xl px-6">
            <Github className="mr-2 w-4 h-4" /> Sync GitHub
          </Button>
          <Link href="/dashboard/portfolio">
            <Button className="bg-primary text-white h-12 rounded-xl px-8 font-bold shadow-xl shadow-primary/20">
              Generate Portfolio
            </Button>
          </Link>
        </div>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
        {quickLinks.map((item) => (
          <Link key={item.href} href={item.href}>
            <Card className="glass-card border-white/5 hover:border-primary/30 transition-all h-full cursor-pointer">
              <CardContent className="p-4 space-y-2">
                <item.icon className="text-primary" size={22} />
                <p className="font-bold text-sm">{item.label}</p>
                <p className="text-[10px] text-muted-foreground">{item.desc}</p>
              </CardContent>
            </Card>
          </Link>
        ))}
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-4 gap-8">
        {/* Main Score Card (Innovative IRS) */}
        <Card className="xl:col-span-3 glass-card border-white/5 relative overflow-hidden group">
          <div className="absolute top-0 right-0 w-64 h-64 bg-primary/10 rounded-full blur-[100px] -translate-y-1/2 translate-x-1/2 group-hover:bg-primary/20 transition-all duration-700" />
          
          <CardHeader className="pb-0">
            <div className="flex justify-between items-start">
              <div>
                <CardTitle className="text-2xl font-heading flex items-center gap-2">
                  Internship Readiness Score <ShieldCheck className="text-success" size={20} />
                </CardTitle>
                <CardDescription>Verified by AntCode Talent Algorithms</CardDescription>
              </div>
              <div className="text-right">
                <span className="text-6xl font-bold font-heading text-gradient">{irs.total}</span>
                <span className="text-xl font-bold text-muted-foreground">/100</span>
              </div>
            </div>
          </CardHeader>

          <CardContent className="pt-8">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-8">
              {readinessMetrics.map((metric) => (
                <div key={metric.label} className="space-y-4">
                  <div className="flex flex-col items-center text-center">
                    <div className="relative w-20 h-20 flex items-center justify-center mb-2">
                      <svg className="w-full h-full -rotate-90">
                        <circle
                          cx="40"
                          cy="40"
                          r="36"
                          stroke="currentColor"
                          strokeWidth="4"
                          fill="transparent"
                          className="text-white/5"
                        />
                        <motion.circle
                          cx="40"
                          cy="40"
                          r="36"
                          stroke="currentColor"
                          strokeWidth="4"
                          fill="transparent"
                          strokeDasharray="226.2"
                          initial={{ strokeDashoffset: 226.2 }}
                          animate={{ strokeDashoffset: 226.2 - (226.2 * metric.value) / 100 }}
                          transition={{ duration: 1.5, ease: "easeOut" }}
                          className={metric.label === "Technical Skills" ? "text-success" : metric.label === "Projects" ? "text-blue-500" : "text-primary"}
                        />
                      </svg>
                      <span className="absolute text-sm font-bold">{metric.value}%</span>
                    </div>
                    <p className="text-xs font-bold uppercase tracking-wider text-muted-foreground">{metric.label}</p>
                  </div>
                </div>
              ))}
            </div>

            <div className="mt-12 p-6 rounded-2xl bg-primary/5 border border-primary/10 flex items-center justify-between">
              <div className="flex items-center gap-4">
                <div className="w-10 h-10 rounded-full bg-primary/20 flex items-center justify-center">
                  <TrendingUp className="text-primary" size={20} />
                </div>
                <div>
                  <p className="text-sm font-bold">Top 1% Global Ranking</p>
                  <p className="text-xs text-muted-foreground">You are currently outperforming 99.2% of students in your region.</p>
                </div>
              </div>
              <Link href="/dashboard/challenges">
                <Button variant="ghost" className="text-primary font-bold">View Leaderboard <ChevronRight size={16} /></Button>
              </Link>
            </div>
          </CardContent>
        </Card>

        {/* AI Career Coach Sidebar Widget */}
        <div className="space-y-8">
          <Card className="glass-card border-white/5 bg-gradient-to-br from-surface to-background relative overflow-hidden group">
            <div className="absolute top-0 left-0 w-full h-full bg-[url('https://www.transparenttextures.com/patterns/noise-lines.png')] opacity-5" />
            <CardHeader>
              <div className="flex items-center gap-2 text-primary">
                <Sparkles size={18} className="animate-pulse" />
                <CardTitle className="text-lg font-heading">AI Career Coach</CardTitle>
              </div>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="p-4 rounded-xl bg-white/5 border border-white/5 space-y-3">
                <div className="flex justify-between items-center mb-1">
                  <span className="text-xs font-bold text-muted-foreground uppercase">CV SCORE</span>
                  <span className="text-sm font-bold text-warning">73%</span>
                </div>
                <div className="h-1.5 w-full bg-white/5 rounded-full overflow-hidden">
                  <div className="h-full bg-warning w-[73%]" />
                </div>
                <p className="text-[10px] text-muted-foreground">
                  AI Missing: - Cloud Experience, - System Design
                </p>
              </div>

              <div className="space-y-3">
                <p className="text-xs font-bold text-muted-foreground uppercase">RECOMMENDED NEXT STEPS</p>
                <div className="space-y-2">
                  {[
                    "Complete Docker Assessment",
                    "Add Live Link to 'Task Manager' project",
                    "Take a Mock Interview"
                  ].map((step) => (
                    <div key={step} className="flex items-center gap-2 text-xs font-medium hover:text-primary transition-colors cursor-pointer group/item">
                      <div className="w-1.5 h-1.5 rounded-full bg-primary" />
                      {step}
                    </div>
                  ))}
                </div>
              </div>

              <Link href="/dashboard/ai-coach">
                <Button className="w-full bg-white text-black hover:bg-white/90 font-bold rounded-xl h-10">
                  Talk to Coach
                </Button>
              </Link>
            </CardContent>
          </Card>

          <Card className="glass-card border-white/5">
            <CardHeader className="pb-4">
              <CardTitle className="text-lg font-heading flex items-center gap-2">
                AntCode Badges <Award className="text-accent" size={18} />
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex flex-wrap gap-3">
                {["Python", "React", "UI/UX", "Teamwork"].map((tag) => (
                  <div key={tag} className="px-3 py-1.5 rounded-lg bg-white/5 border border-white/5 text-[10px] font-bold uppercase tracking-widest flex items-center gap-1.5">
                    <div className="w-1.5 h-1.5 rounded-full bg-success shadow-[0_0_8px_rgba(16,185,129,0.5)]" />
                    {tag}
                  </div>
                ))}
                <div className="px-3 py-1.5 rounded-lg bg-white/5 border border-white/5 text-[10px] font-bold uppercase tracking-widest text-muted-foreground flex items-center gap-1.5 opacity-50">
                  <Zap size={10} /> +8 More
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Verified Assessments */}
        <Card className="lg:col-span-2 glass-card border-white/5">
          <CardHeader>
            <CardTitle className="font-heading flex items-center gap-2">
              Verified Assessments <Brain size={20} className="text-blue-500" />
            </CardTitle>
            <CardDescription>Prove your capabilities through practical tests.</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {[
                { title: "React Engineering", level: "Advanced", time: "45 mins", score: 92, icon: Zap },
                { title: "Node.js Backend", level: "Intermediate", time: "60 mins", score: 88, icon: Target },
              ].map((test) => (
                <div key={test.title} className="p-4 rounded-2xl border border-white/5 bg-white/5 hover:bg-white/10 transition-all cursor-pointer group">
                  <div className="flex justify-between items-start mb-4">
                    <div className="w-10 h-10 rounded-xl bg-blue-500/10 text-blue-500 flex items-center justify-center group-hover:scale-110 transition-transform">
                      <test.icon size={20} />
                    </div>
                    <div className="text-right">
                      <p className="text-xs font-bold text-success">PASSED</p>
                      <p className="text-lg font-bold">{test.score}%</p>
                    </div>
                  </div>
                  <h4 className="font-bold mb-1">{test.title}</h4>
                  <p className="text-xs text-muted-foreground">{test.level} • {test.time}</p>
                </div>
              ))}
              <div className="p-4 rounded-2xl border border-dashed border-white/10 flex flex-col items-center justify-center text-center gap-2 hover:border-primary/50 transition-all cursor-pointer group">
                <div className="w-10 h-10 rounded-full bg-white/5 flex items-center justify-center text-muted-foreground group-hover:text-primary transition-colors">
                  <ChevronRight size={20} />
                </div>
                <p className="text-xs font-bold text-muted-foreground">Browse all assessments</p>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Weekly Challenges */}
        <Card className="glass-card border-white/5 bg-accent/5">
          <CardHeader>
            <CardTitle className="font-heading flex items-center gap-2">
              Talent Challenges <Target size={20} className="text-accent" />
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="space-y-4">
              <div className="p-4 rounded-2xl bg-white/5 border border-white/5 relative overflow-hidden group">
                <div className="absolute top-0 right-0 px-3 py-1 bg-accent text-white text-[10px] font-bold">HOT</div>
                <h4 className="font-bold text-sm mb-1">Design a SaaS Landing Page</h4>
                <p className="text-xs text-muted-foreground mb-4">Frontend Challenge • 48h left</p>
                <div className="flex justify-between items-center">
                  <div className="flex items-center gap-2 text-[10px] font-bold text-accent">
                    <Users size={12} /> 1,240 Participants
                  </div>
                  <Button size="xs" className="bg-accent hover:bg-accent/90 text-white rounded-lg">Join</Button>
                </div>
              </div>

              <div className="p-4 rounded-2xl bg-white/5 border border-white/5 opacity-60">
                <h4 className="font-bold text-sm mb-1">Create a REST API with Go</h4>
                <p className="text-xs text-muted-foreground mb-2">Backend Challenge • Starts in 2d</p>
                <Button variant="ghost" size="xs" className="text-muted-foreground" disabled>Waiting...</Button>
              </div>
            </div>
            <Button variant="ghost" className="w-full text-xs text-muted-foreground hover:text-white">
              View Leaderboards
            </Button>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
