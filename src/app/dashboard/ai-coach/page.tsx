"use client";

import { motion } from "framer-motion";
import { 
  Sparkles, 
  MessageSquareCode, 
  FileSearch, 
  Zap, 
  CheckCircle2, 
  AlertCircle,
  BrainCircuit,
  Rocket,
  Loader2
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";

import { useAppStore } from "@/store/use-app-store";
import { useQuery } from "@tanstack/react-query";
import { getStudentProfile } from "@/lib/firestore";
import { calculateIRS } from "@/lib/irs";

export default function AICoachPage() {
  const { user } = useAppStore();

  const { data: profile, isLoading } = useQuery({
    queryKey: ["student-profile", user?.id],
    queryFn: () => getStudentProfile(user?.id as string),
    enabled: !!user?.id,
  });

  const irs = profile ? calculateIRS(profile) : { total: 0, technicalSkills: 0, communication: 0 };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <Loader2 className="w-8 h-8 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div className="space-y-10 max-w-6xl mx-auto">
      <div className="flex flex-col md:flex-row justify-between items-start gap-6">
        <div className="space-y-2">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-primary/10 text-primary text-xs font-bold border border-primary/20">
            <Sparkles size={14} className="animate-pulse" /> AI-POWERED MENTOR
          </div>
          <h1 className="text-4xl font-bold font-heading tracking-tight">AI Career Coach</h1>
          <p className="text-muted-foreground text-lg">Your personalized roadmap to high-impact internships.</p>
        </div>
        <Button className="bg-white text-black hover:bg-white/90 rounded-xl px-8 font-bold h-12 shadow-xl shadow-white/5">
          <BrainCircuit className="mr-2 w-5 h-5" /> Start Mock Interview
        </Button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* CV Review Section */}
        <Card className="glass-card border-white/5 relative overflow-hidden">
          <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-warning to-primary" />
          <CardHeader>
            <div className="flex justify-between items-center mb-2">
              <CardTitle className="text-xl font-heading flex items-center gap-2">
                CV Optimization <FileSearch size={20} className="text-warning" />
              </CardTitle>
              <span className="text-2xl font-bold text-warning">{irs.communication}%</span>
            </div>
            <Progress value={irs.communication} className="h-2 bg-white/5" />
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="space-y-4">
              <p className="text-xs font-bold uppercase tracking-widest text-muted-foreground">Missing Elements</p>
              <div className="space-y-3">
                {[
                  "System Design Case Study",
                  "Live Portfolio Link",
                  "Verified Skill Badges"
                ].map(item => (
                  <div key={item} className="flex items-start gap-2 text-sm">
                    <AlertCircle size={16} className="text-danger shrink-0 mt-0.5" />
                    <span>{item}</span>
                  </div>
                ))}
              </div>
            </div>
            <Button variant="outline" className="w-full border-white/5 hover:bg-white/5 rounded-xl">
              Upload New Version
            </Button>
          </CardContent>
        </Card>

        {/* Career Roadmap */}
        <Card className="lg:col-span-2 glass-card border-white/5">
          <CardHeader>
            <CardTitle className="text-xl font-heading flex items-center gap-2">
              Internship Preparation <Rocket size={20} className="text-primary" />
            </CardTitle>
            <CardDescription>Based on your target role: **Fullstack Engineer**</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              <div className="space-y-4">
                <p className="text-xs font-bold uppercase tracking-widest text-muted-foreground">Recommended Tech Stack</p>
                <div className="space-y-3">
                  {[
                    { name: "Next.js 16", status: "Mastered", icon: CheckCircle2, color: "text-success" },
                    { name: "PostgreSQL", status: "In Progress", icon: Zap, color: "text-warning" },
                    { name: "Docker", status: "Not Started", icon: AlertCircle, color: "text-muted-foreground" },
                  ].map(tech => (
                    <div key={tech.name} className="flex items-center justify-between p-3 rounded-xl bg-white/5 border border-white/5">
                      <div className="flex items-center gap-3">
                        <tech.icon size={18} className={tech.color} />
                        <span className="font-medium">{tech.name}</span>
                      </div>
                      <span className={`text-[10px] font-bold uppercase ${tech.color}`}>{tech.status}</span>
                    </div>
                  ))}
                </div>
              </div>

              <div className="space-y-4">
                <p className="text-xs font-bold uppercase tracking-widest text-muted-foreground">Upcoming Assessments</p>
                <div className="space-y-3">
                  <div className="p-4 rounded-xl border border-primary/20 bg-primary/5 group cursor-pointer hover:bg-primary/10 transition-all">
                    <h4 className="font-bold text-sm mb-1">Backend Logic (Node.js)</h4>
                    <p className="text-xs text-muted-foreground mb-3">Earn 200 IRS Points</p>
                    <Button size="sm" className="w-full bg-primary text-white rounded-lg">Take Now</Button>
                  </div>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Mock Interview Feature */}
      <Card className="glass-card border-white/5 overflow-hidden">
        <div className="grid grid-cols-1 md:grid-cols-3">
          <div className="p-8 bg-primary flex flex-col justify-between text-white space-y-8">
            <div>
              <MessageSquareCode size={48} className="mb-6" />
              <h3 className="text-3xl font-bold font-heading leading-tight">AI Interview Simulator</h3>
              <p className="text-white/80 mt-4">Practice real-world technical and soft-skill questions with our voice-enabled AI.</p>
            </div>
            <div className="space-y-2">
              <p className="text-xs font-bold tracking-widest opacity-60 uppercase">Session History</p>
              <p className="text-sm font-medium">8 Mock Interviews Completed</p>
              <p className="text-sm font-medium">Average Performance: 82%</p>
            </div>
          </div>
          <div className="col-span-2 p-8 space-y-8">
            <h4 className="text-xl font-bold">Latest AI Questions for You</h4>
            <div className="space-y-4">
              {[
                "How do you handle state management in a large-scale React application?",
                "Describe a situation where you had to work with a difficult team member.",
                "Explain the difference between SQL and NoSQL databases in terms of scalability."
              ].map((q, i) => (
                <div key={i} className="flex gap-4 p-4 rounded-2xl bg-white/5 border border-white/5 hover:border-primary/20 transition-all">
                  <div className="w-8 h-8 rounded-full bg-white/5 flex items-center justify-center font-bold text-xs shrink-0">
                    0{i+1}
                  </div>
                  <p className="text-sm font-medium leading-relaxed">{q}</p>
                </div>
              ))}
            </div>
            <div className="flex gap-4">
              <Button className="flex-1 bg-primary text-white rounded-xl h-12 font-bold">New Session</Button>
              <Button variant="outline" className="flex-1 border-white/10 rounded-xl h-12 font-bold">Review Feedback</Button>
            </div>
          </div>
        </div>
      </Card>
    </div>
  );
}
