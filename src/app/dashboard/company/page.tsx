"use client";

import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { 
  Plus, 
  Users, 
  Briefcase, 
  Eye, 
  CheckCircle2, 
  XCircle,
  TrendingUp,
  MessageSquare,
  Shield
} from "lucide-react";
import { motion } from "framer-motion";

import PostInternshipModal from "@/components/dashboard/PostInternshipModal";

export default function CompanyDashboard() {
  const [isModalOpen, setIsModalOpen] = useState(false);
  
  const stats = [
    { label: "Active Internships", value: "3", icon: Briefcase, color: "text-blue-500" },
    { label: "Total Applicants", value: "48", icon: Users, color: "text-purple-500" },
    { label: "Interviews", value: "8", icon: MessageSquare, color: "text-green-500" },
    { label: "Views", value: "1.2K", icon: Eye, color: "text-orange-500" },
  ];

  const recentApplicants = [
    { id: 1, name: "Alice Johnson", role: "Frontend Developer", school: "State Tech", score: "92%" },
    { id: 2, name: "Bob Smith", role: "UI Designer", school: "Design University", score: "88%" },
    { id: 3, name: "Charlie Davis", role: "Fullstack Intern", school: "Code College", score: "85%" },
  ];

  return (
    <div className="space-y-10">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h1 className="text-3xl font-bold font-heading tracking-tight">Company Dashboard</h1>
          <p className="text-muted-foreground">Manage your internships and review top student talent.</p>
        </div>
        <Button 
          onClick={() => setIsModalOpen(true)}
          className="bg-primary text-white h-12 px-6 rounded-xl font-bold"
        >
          <Plus className="w-5 h-5 mr-2" /> Post New Internship
        </Button>
      </div>

      <PostInternshipModal open={isModalOpen} onOpenChange={setIsModalOpen} />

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
        {/* Applicant Review Table */}
        <Card className="lg:col-span-2 glass-card border-white/5">
          <CardHeader>
            <div className="flex items-center justify-between">
              <div>
                <CardTitle className="font-heading">Top Applicants</CardTitle>
                <CardDescription>Students with high skill passport scores matching your requirements.</CardDescription>
              </div>
              <Button variant="ghost" className="text-primary font-bold">View All</Button>
            </div>
          </CardHeader>
          <CardContent>
            <div className="space-y-6">
              {recentApplicants.map((applicant) => (
                <div key={applicant.id} className="flex items-center justify-between p-4 rounded-xl border border-white/5 bg-white/5 hover:bg-white/10 transition-all">
                  <div className="flex items-center gap-4">
                    <div className="w-10 h-10 rounded-full bg-primary/20 flex items-center justify-center font-bold text-primary">
                      {applicant.name[0]}
                    </div>
                    <div>
                      <p className="font-bold">{applicant.name}</p>
                      <p className="text-xs text-muted-foreground">{applicant.role} • {applicant.school}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-6">
                    <div className="text-right">
                      <p className="text-xs text-muted-foreground mb-1">Skill Match</p>
                      <p className="text-sm font-bold text-primary">{applicant.score}</p>
                    </div>
                    <div className="flex gap-2">
                      <Button size="icon" variant="ghost" className="text-green-500 hover:bg-green-500/10 rounded-lg">
                        <CheckCircle2 size={20} />
                      </Button>
                      <Button size="icon" variant="ghost" className="text-destructive hover:bg-destructive/10 rounded-lg">
                        <XCircle size={20} />
                      </Button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Quick Actions / Analytics */}
        <div className="space-y-6">
          <Card className="glass-card border-white/5 bg-primary/5">
            <CardHeader>
              <CardTitle className="text-lg font-heading">Hiring Progress</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex items-center justify-center p-6 relative">
                <div className="w-32 h-32 rounded-full border-8 border-white/5 border-t-primary animate-spin-slow" />
                <div className="absolute inset-0 flex flex-col items-center justify-center">
                  <p className="text-2xl font-bold">65%</p>
                  <p className="text-[10px] text-muted-foreground">Target Reached</p>
                </div>
              </div>
              <p className="text-center text-xs text-muted-foreground mt-4">
                You've filled 4 out of 6 internship spots for this semester.
              </p>
            </CardContent>
          </Card>

          <Card className="glass-card border-white/5">
            <CardHeader>
              <CardTitle className="text-lg font-heading">Verification Status</CardTitle>
            </CardHeader>
            <CardContent className="flex items-center gap-4">
              <div className="w-10 h-10 rounded-full bg-blue-500/10 text-blue-500 flex items-center justify-center">
                <Shield size={20} />
              </div>
              <div>
                <p className="text-sm font-bold">Fully Verified</p>
                <p className="text-xs text-muted-foreground">Premium Company Badge Active</p>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
