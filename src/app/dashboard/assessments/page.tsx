"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { 
  Brain, 
  Search, 
  Clock, 
  HelpCircle, 
  Award, 
  Zap, 
  ShieldCheck,
  ChevronRight,
  Code2,
  Terminal,
  Palette,
  Lock,
  Loader2,
  CheckCircle2
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription, CardFooter } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useAppStore } from "@/store/use-app-store";
import { getStudentProfile, submitAssessmentResult } from "@/lib/firestore";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { calculateIRS, getReputationTier } from "@/lib/irs";

const ALL_ASSESSMENTS = [
  { 
    id: "react-eng", 
    title: "React Engineering", 
    category: "Web Development", 
    level: "Advanced", 
    time: "45 min", 
    questions: 30, 
    reward: 250,
    skill: "React",
    icon: Code2,
    color: "text-blue-500",
    minTier: "Bronze"
  },
  { 
    id: "python-data", 
    title: "Python Data Analysis", 
    category: "Data Science", 
    level: "Intermediate", 
    time: "60 min", 
    questions: 40, 
    reward: 300,
    skill: "Python",
    icon: Terminal,
    color: "text-success",
    minTier: "Bronze"
  },
  { 
    id: "sys-design", 
    title: "System Design", 
    category: "Backend", 
    level: "Advanced", 
    time: "90 min", 
    questions: 20, 
    reward: 500,
    skill: "System Design",
    icon: ShieldCheck,
    color: "text-purple-500",
    minTier: "Gold"
  },
  { 
    id: "cloud-arch", 
    title: "Cloud Architecture", 
    category: "Backend", 
    level: "Expert", 
    time: "120 min", 
    questions: 50, 
    reward: 750,
    skill: "AWS",
    icon: Lock,
    color: "text-orange-500",
    minTier: "Platinum"
  }
];

export default function AssessmentsPage() {
  const { user } = useAppStore();
  const queryClient = useQueryClient();
  const [searchTerm, setSearchTerm] = useState("");

  const { data: profile, isLoading } = useQuery({
    queryKey: ["student-profile", user?.id],
    queryFn: () => getStudentProfile(user?.id as string),
    enabled: !!user?.id,
  });

  const irs = profile ? calculateIRS(profile) : { total: 0 };
  const currentTier = getReputationTier(irs.total);

  const mutation = useMutation({
    mutationFn: (assessment: typeof ALL_ASSESSMENTS[0]) => 
      submitAssessmentResult(user?.id as string, assessment.id, 85, assessment.skill), // Mocking a pass with 85%
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["student-profile", user?.id] });
      toast.success("Assessment completed! Your Skill Passport has been updated.");
    },
  });

  const isLocked = (minTier: string) => {
    const tiers = ["Bronze", "Silver", "Gold", "Platinum", "Diamond"];
    return tiers.indexOf(currentTier) < tiers.indexOf(minTier);
  };

  const filtered = ALL_ASSESSMENTS.filter(a => 
    a.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
    a.category.toLowerCase().includes(searchTerm.toLowerCase())
  );

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <Loader2 className="w-8 h-8 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div className="space-y-10 pb-20">
      <div className="flex flex-col md:flex-row justify-between items-start gap-6">
        <div>
          <h1 className="text-4xl font-bold font-heading tracking-tight text-gradient">Verified Assessments</h1>
          <p className="text-muted-foreground mt-2 text-lg">Earn industry-recognized badges and boost your Readiness Score.</p>
        </div>
        <div className="flex items-center gap-4 bg-surface/50 backdrop-blur-md px-6 py-4 rounded-2xl border border-white/5 shadow-2xl">
          <Award className="text-primary" size={28} />
          <div>
            <p className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest">Verified Badges</p>
            <p className="text-2xl font-bold font-heading">{profile?.verifiedCertifications?.length || 0}</p>
          </div>
        </div>
      </div>

      <div className="relative max-w-xl">
        <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-muted-foreground" size={20} />
        <Input 
          placeholder="Search assessments (e.g. React, Cloud...)" 
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="pl-12 h-14 bg-white/5 border-white/10 rounded-2xl w-full text-lg focus:border-primary/50 transition-all"
        />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-8">
        {filtered.map((test, i) => {
          const locked = isLocked(test.minTier);
          const completed = profile?.verifiedCertifications?.includes(test.skill);

          return (
            <motion.div
              key={test.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.1 }}
            >
              <Card className={`glass-card border-white/5 transition-all group relative overflow-hidden ${locked ? 'opacity-60 grayscale' : 'hover:border-primary/20 cursor-pointer'}`}>
                {completed && (
                  <div className="absolute top-0 right-0 bg-success text-white px-4 py-1 text-[10px] font-bold uppercase tracking-widest flex items-center gap-1.5 shadow-lg">
                    <CheckCircle2 size={10} /> Verified
                  </div>
                )}
                
                {locked && (
                  <div className="absolute inset-0 z-10 flex flex-col items-center justify-center bg-background/40 backdrop-blur-[2px]">
                    <div className="w-12 h-12 rounded-full bg-white/10 flex items-center justify-center mb-3">
                      <Lock size={20} className="text-muted-foreground" />
                    </div>
                    <p className="text-xs font-bold uppercase tracking-widest">Locked</p>
                    <p className="text-[10px] text-muted-foreground mt-1">Requires {test.minTier} Tier</p>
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
                    <div className="flex items-center gap-2 text-sm text-muted-foreground font-medium">
                      <Clock size={16} className="text-primary/60" /> {test.time}
                    </div>
                    <div className="flex items-center gap-2 text-sm text-muted-foreground font-medium">
                      <HelpCircle size={16} className="text-primary/60" /> {test.questions} Qs
                    </div>
                  </div>
                  <div className="flex items-center gap-2 text-sm font-bold">
                    <Zap size={16} className="text-warning fill-warning" />
                    <span>Reward: {test.reward} IRS Points</span>
                  </div>
                  
                  <div className="flex items-center gap-1.5 pt-2">
                    {[1, 2, 3, 4].map(s => (
                      <div key={s} className={`h-1 flex-1 rounded-full ${s <= (test.level === "Expert" ? 4 : test.level === "Advanced" ? 3 : 2) ? "bg-primary" : "bg-white/5"}`} />
                    ))}
                    <span className="text-[10px] font-bold text-muted-foreground ml-2 uppercase tracking-widest">{test.level}</span>
                  </div>
                </CardContent>

                <CardFooter className="pt-0">
                  <Button 
                    disabled={locked || completed || mutation.isPending}
                    onClick={() => mutation.mutate(test)}
                    className={`w-full font-bold h-12 rounded-xl transition-all ${
                      completed ? "bg-white/5 text-muted-foreground" : "bg-primary text-white hover:bg-primary/90 shadow-lg shadow-primary/20"
                    }`}
                  >
                    {mutation.isPending && mutation.variables?.id === test.id ? (
                      <Loader2 className="animate-spin" />
                    ) : completed ? (
                      "Already Verified"
                    ) : locked ? (
                      "Locked"
                    ) : (
                      "Start Assessment"
                    )}
                  </Button>
                </CardFooter>
              </Card>
            </motion.div>
          );
        })}
      </div>
    </div>
  );
}
