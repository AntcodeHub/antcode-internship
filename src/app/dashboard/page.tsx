"use client";

import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { 
  Plus, 
  Search, 
  TrendingUp, 
  Briefcase, 
  Award, 
  FileText,
  Star,
  CheckCircle2,
  Clock
} from "lucide-react";
import { motion } from "framer-motion";

export default function StudentDashboard() {
  const stats = [
    { label: "Applications", value: "12", icon: FileText, color: "text-blue-500" },
    { label: "Skill Score", value: "850", icon: Award, color: "text-purple-500" },
    { label: "Projects", value: "4", icon: Briefcase, color: "text-green-500" },
    { label: "Profile", value: "75%", icon: TrendingUp, color: "text-orange-500" },
  ];

  const recentApplications = [
    { id: 1, company: "TechFlow", role: "Frontend Developer", status: "Under Review", date: "2 days ago" },
    { id: 2, company: "Innovate AI", role: "Fullstack Intern", status: "Interview", date: "5 days ago" },
    { id: 3, company: "DevStudio", role: "UI Designer", status: "Applied", date: "1 week ago" },
  ];

  return (
    <div className="space-y-10">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h1 className="text-3xl font-bold font-heading tracking-tight">Welcome back, John! 👋</h1>
          <p className="text-muted-foreground">Here's what's happening with your internship search.</p>
        </div>
        <div className="flex gap-3">
          <Button variant="outline" className="border-white/5">
            <Search className="w-4 h-4 mr-2" /> Find Jobs
          </Button>
          <Button className="bg-primary text-white">
            <Plus className="w-4 h-4 mr-2" /> Add Project
          </Button>
        </div>
      </div>

      {/* Stats Grid */}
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
                <div className={`w-12 h-12 rounded-xl bg-white/5 flex items-center justify-center ${stat.color}`}>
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

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Skill Passport Card */}
        <Card className="lg:col-span-2 glass-card border-white/5">
          <CardHeader>
            <div className="flex items-center justify-between">
              <div>
                <CardTitle className="font-heading">Skill Passport</CardTitle>
                <CardDescription>Your verified capabilities at a glance.</CardDescription>
              </div>
              <Button variant="ghost" className="text-primary font-bold">Edit Skills</Button>
            </div>
          </CardHeader>
          <CardContent className="space-y-6">
            {[
              { name: "Python / Django", level: "Advanced", score: 92 },
              { name: "React / Next.js", level: "Intermediate", score: 78 },
              { name: "UI Design (Figma)", level: "Advanced", score: 85 },
            ].map((skill) => (
              <div key={skill.name} className="space-y-2">
                <div className="flex justify-between items-center text-sm">
                  <span className="font-medium">{skill.name}</span>
                  <span className="text-muted-foreground">{skill.level} ({skill.score}%)</span>
                </div>
                <div className="h-2 w-full bg-white/5 rounded-full overflow-hidden">
                  <motion.div 
                    initial={{ width: 0 }}
                    whileInView={{ width: `${skill.score}%` }}
                    transition={{ duration: 1, ease: "easeOut" }}
                    className="h-full bg-primary"
                  />
                </div>
              </div>
            ))}
          </CardContent>
        </Card>

        {/* Recent Applications */}
        <Card className="glass-card border-white/5">
          <CardHeader>
            <CardTitle className="font-heading">Recent Applications</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-6">
              {recentApplications.map((app) => (
                <div key={app.id} className="flex items-start gap-4">
                  <div className={`w-10 h-10 rounded-full flex items-center justify-center ${
                    app.status === 'Interview' ? 'bg-green-500/10 text-green-500' : 'bg-blue-500/10 text-blue-500'
                  }`}>
                    {app.status === 'Interview' ? <CheckCircle2 size={20} /> : <Clock size={20} />}
                  </div>
                  <div className="flex-1">
                    <p className="text-sm font-bold">{app.role}</p>
                    <p className="text-xs text-muted-foreground">{app.company} • {app.date}</p>
                  </div>
                  <div className={`text-[10px] font-bold px-2 py-1 rounded-full border ${
                    app.status === 'Interview' ? 'border-green-500/20 text-green-500 bg-green-500/5' : 'border-blue-500/20 text-blue-500 bg-blue-500/5'
                  }`}>
                    {app.status.toUpperCase()}
                  </div>
                </div>
              ))}
            </div>
            <Button variant="ghost" className="w-full mt-6 text-sm text-muted-foreground hover:text-white">
              View All Applications
            </Button>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
