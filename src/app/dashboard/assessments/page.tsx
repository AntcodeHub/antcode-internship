"use client";

import { motion } from "framer-motion";
import { 
  Brain, 
  Search, 
  Filter, 
  Clock, 
  HelpCircle, 
  Award, 
  Zap, 
  ShieldCheck,
  ChevronRight,
  Code2,
  Terminal,
  Palette,
  Lock
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription, CardFooter } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

export default function AssessmentsPage() {
  const categories = ["All", "Web Development", "Backend", "UI/UX", "Data Science", "Mobile"];

  const assessments = [
    { 
      id: 1, 
      title: "React Engineering", 
      category: "Web Development", 
      level: "Advanced", 
      time: "45 min", 
      questions: 30, 
      reward: "250 IRS",
      icon: Code2,
      color: "text-blue-500",
      status: "Available"
    },
    { 
      id: 2, 
      title: "Python Data Analysis", 
      category: "Data Science", 
      level: "Intermediate", 
      time: "60 min", 
      questions: 40, 
      reward: "300 IRS",
      icon: Terminal,
      color: "text-success",
      status: "Completed"
    },
    { 
      id: 3, 
      title: "System Design Fundamentals", 
      category: "Backend", 
      level: "Advanced", 
      time: "90 min", 
      questions: 20, 
      reward: "500 IRS",
      icon: ShieldCheck,
      color: "text-purple-500",
      status: "Available"
    },
    { 
      id: 4, 
      title: "UI/UX & Prototyping", 
      category: "UI/UX", 
      level: "Beginner", 
      time: "30 min", 
      questions: 25, 
      reward: "150 IRS",
      icon: Palette,
      color: "text-accent",
      status: "Available"
    },
  ];

  return (
    <div className="space-y-10">
      <div className="flex flex-col md:flex-row justify-between items-start gap-6">
        <div>
          <h1 className="text-4xl font-bold font-heading">Verified Assessments</h1>
          <p className="text-muted-foreground mt-2">Earn industry-recognized badges and boost your Readiness Score.</p>
        </div>
        <div className="flex items-center gap-4 bg-surface px-6 py-4 rounded-2xl border border-white/5 shadow-2xl">
          <Award className="text-primary" size={24} />
          <div>
            <p className="text-xs font-bold text-muted-foreground uppercase tracking-widest">Active Certificates</p>
            <p className="text-xl font-bold font-heading">12 Verified</p>
          </div>
        </div>
      </div>

      <div className="flex flex-col md:flex-row gap-6 items-center">
        <div className="relative flex-1 w-full">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-muted-foreground" size={20} />
          <Input 
            placeholder="Search assessments (e.g. React, Docker...)" 
            className="pl-12 h-14 bg-surface border-white/5 rounded-2xl w-full"
          />
        </div>
        <div className="flex gap-2 overflow-x-auto pb-2 no-scrollbar w-full md:w-auto">
          {categories.map(cat => (
            <Button key={cat} variant={cat === "All" ? "default" : "outline"} className={`rounded-xl px-6 ${cat !== "All" && "border-white/5 bg-white/5"}`}>
              {cat}
            </Button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-8">
        {assessments.map((test, i) => (
          <motion.div
            key={test.id}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.1 }}
          >
            <Card className="glass-card border-white/5 hover:border-primary/20 transition-all group cursor-pointer relative overflow-hidden">
              {test.status === "Completed" && (
                <div className="absolute top-0 right-0 bg-success text-white px-4 py-1 text-[10px] font-bold uppercase tracking-widest">
                  Completed
                </div>
              )}
              <CardHeader className="pb-4">
                <div className={`w-12 h-12 rounded-2xl bg-white/5 flex items-center justify-center mb-4 group-hover:scale-110 transition-transform ${test.color}`}>
                  <test.icon size={24} />
                </div>
                <CardTitle className="text-xl font-heading group-hover:text-primary transition-colors">{test.title}</CardTitle>
                <CardDescription>{test.category}</CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="grid grid-cols-2 gap-4">
                  <div className="flex items-center gap-2 text-sm text-muted-foreground">
                    <Clock size={16} /> {test.time}
                  </div>
                  <div className="flex items-center gap-2 text-sm text-muted-foreground">
                    <HelpCircle size={16} /> {test.questions} Qs
                  </div>
                </div>
                <div className="flex items-center gap-2 text-sm font-bold">
                  <Zap size={16} className="text-warning" />
                  <span>Reward: {test.reward} IRS Points</span>
                </div>
                <div className="flex items-center gap-1">
                  {[1, 2, 3].map(s => (
                    <div key={s} className={`h-1 flex-1 rounded-full ${s <= (test.level === "Advanced" ? 3 : test.level === "Intermediate" ? 2 : 1) ? "bg-primary" : "bg-white/5"}`} />
                  ))}
                  <span className="text-[10px] font-bold text-muted-foreground ml-2 uppercase">{test.level}</span>
                </div>
              </CardContent>
              <CardFooter className="pt-0">
                <Button 
                  disabled={test.status === "Completed"}
                  className={`w-full font-bold h-12 rounded-xl transition-all ${
                    test.status === "Completed" ? "bg-white/5 text-muted-foreground" : "bg-primary text-white hover:bg-primary/90 shadow-lg shadow-primary/10"
                  }`}
                >
                  {test.status === "Completed" ? "Retake (Soon)" : "Start Assessment"}
                </Button>
              </CardFooter>
            </Card>
          </motion.div>
        ))}
        
        {/* Locked Assessment Mock */}
        <Card className="glass-card border-white/5 bg-white/5 opacity-50 relative overflow-hidden group">
          <div className="absolute inset-0 flex items-center justify-center z-10">
            <div className="text-center space-y-4">
              <div className="w-16 h-16 rounded-full bg-white/10 flex items-center justify-center mx-auto">
                <Lock size={32} className="text-muted-foreground" />
              </div>
              <p className="text-sm font-bold uppercase tracking-widest">Locked</p>
              <p className="text-xs text-muted-foreground px-6">Reach **Gold Tier** or higher to unlock Master assessments.</p>
            </div>
          </div>
          <CardHeader className="blur-sm select-none">
            <div className="w-12 h-12 rounded-2xl bg-white/5 mb-4" />
            <CardTitle className="text-xl font-heading">Cloud Architecture</CardTitle>
            <CardDescription>Backend Infrastructure</CardDescription>
          </CardHeader>
          <CardContent className="blur-sm select-none">
            <div className="grid grid-cols-2 gap-4 h-12" />
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
