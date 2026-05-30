"use client";

import { useQuery } from "@tanstack/react-query";
import { getStudentProfileByUsername } from "@/lib/firestore";
import { calculateIRS, getReputationTier } from "@/lib/irs";
import { useParams } from "next/navigation";
import { motion } from "framer-motion";
import { 
  Github, 
  Linkedin, 
  Twitter, 
  MapPin, 
  GraduationCap, 
  Award, 
  Zap, 
  CheckCircle2,
  ExternalLink,
  ShieldCheck,
  TrendingUp,
  Loader2,
  Globe
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";

export default function PublicPortfolio() {
  const { username } = useParams();
  
  const { data: profile, isLoading } = useQuery({
    queryKey: ["public-profile", username],
    queryFn: () => getStudentProfileByUsername(username as string),
    enabled: !!username,
  });

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Loader2 className="w-12 h-12 animate-spin text-primary" />
      </div>
    );
  }

  if (!profile) {
    return (
      <div className="min-h-screen flex items-center justify-center text-center px-6">
        <div className="space-y-4">
          <h1 className="text-6xl font-bold font-heading">404</h1>
          <p className="text-xl text-muted-foreground">This Talent Passport doesn't exist yet.</p>
          <Button render={<a href="/" />} className="bg-primary rounded-full">
            Go Home
          </Button>
        </div>
      </div>
    );
  }

  const irs = calculateIRS(profile);
  const tier = getReputationTier(irs.total);

  return (
    <div className="min-h-screen bg-background relative overflow-hidden">
      {/* Background Orbs */}
      <div className="absolute top-0 left-1/4 w-[500px] h-[500px] bg-primary/10 rounded-full blur-[120px] -z-10 animate-pulse" />
      <div className="absolute bottom-0 right-1/4 w-[500px] h-[500px] bg-blue-500/10 rounded-full blur-[120px] -z-10 animate-pulse delay-1000" />

      <div className="container mx-auto px-6 py-20 max-w-5xl">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-12">
          {/* Left Sidebar: Hero & Stats */}
          <div className="space-y-8">
            <motion.div 
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              className="text-center lg:text-left space-y-6"
            >
              <div className="relative inline-block">
                <div className="w-32 h-32 md:w-40 md:h-40 rounded-3xl bg-gradient-to-br from-primary to-accent p-1 shadow-2xl">
                  <div className="w-full h-full rounded-[1.4rem] bg-surface flex items-center justify-center overflow-hidden">
                    {profile.profilePicture ? (
                      <img src={profile.profilePicture} alt={profile.fullName} className="w-full h-full object-cover" />
                    ) : (
                      <span className="text-5xl font-bold font-heading">{profile.fullName.charAt(0)}</span>
                    )}
                  </div>
                </div>
                <div className="absolute -bottom-2 -right-2 bg-success text-white p-2 rounded-xl shadow-xl border-4 border-background">
                  <ShieldCheck size={20} />
                </div>
              </div>

              <div className="space-y-2">
                <h1 className="text-4xl font-bold font-heading">{profile.fullName}</h1>
                <p className="text-primary font-medium">@{profile.username}</p>
                <div className="flex flex-wrap items-center justify-center lg:justify-start gap-4 text-sm text-muted-foreground mt-4">
                   <span className="flex items-center gap-1.5"><MapPin size={14} /> {profile.university}</span>
                   <span className="flex items-center gap-1.5"><GraduationCap size={14} /> {profile.level}</span>
                </div>
              </div>

              <div className="flex justify-center lg:justify-start gap-3">
                {profile.githubUrl && (
                  <Button variant="outline" size="icon" className="rounded-xl bg-white/5 border-white/10 hover:bg-white/10" render={<a href={profile.githubUrl} target="_blank" rel="noopener noreferrer" />}>
                    <Github size={20} />
                  </Button>
                )}
                {profile.linkedinUrl && (
                  <Button variant="outline" size="icon" className="rounded-xl bg-white/5 border-white/10 hover:bg-white/10" render={<a href={profile.linkedinUrl} target="_blank" rel="noopener noreferrer" />}>
                    <Linkedin size={20} />
                  </Button>
                )}
                <Button variant="outline" size="icon" className="rounded-xl bg-white/5 border-white/10 hover:bg-white/10">
                  <Globe size={20} />
                </Button>
              </div>

              <Separator className="bg-white/5" />

              <div className="space-y-4">
                <p className="text-xs font-bold text-muted-foreground uppercase tracking-widest">AntCode Reputation</p>
                <div className={`p-4 rounded-2xl bg-gradient-to-br ${
                  tier === 'Diamond' ? 'from-primary to-accent' : 
                  tier === 'Platinum' ? 'from-blue-500 to-primary' : 
                  'from-slate-700 to-slate-900'
                } text-white shadow-xl`}>
                  <div className="flex items-center justify-between mb-4">
                    <span className="text-xs font-bold uppercase tracking-widest">{tier} Tier</span>
                    <Award size={20} />
                  </div>
                  <div className="space-y-1">
                    <p className="text-3xl font-bold font-heading">{irs.total}</p>
                    <p className="text-[10px] opacity-80 uppercase tracking-widest">Readiness Score</p>
                  </div>
                </div>
              </div>
            </motion.div>
          </div>

          {/* Right Column: Main Content */}
          <div className="lg:col-span-2 space-y-12">
            {/* Bio Section */}
            <section className="space-y-4">
              <h2 className="text-2xl font-bold font-heading flex items-center gap-2">
                Professional Bio <Zap size={20} className="text-warning fill-warning" />
              </h2>
              <p className="text-muted-foreground text-lg leading-relaxed italic">
                "{profile.bio || 'This student is focused on building impactful digital solutions and scaling their technical capabilities through verified learning paths.'}"
              </p>
            </section>

            {/* Verified Skills */}
            <section className="space-y-6">
              <h2 className="text-2xl font-bold font-heading flex items-center gap-2">
                Skill Passport <CheckCircle2 size={20} className="text-success" />
              </h2>
              <div className="flex flex-wrap gap-4">
                {profile.skills.map((skill: string) => {
                  const isVerified = profile.verifiedCertifications?.includes(skill);
                  return (
                    <div 
                      key={skill} 
                      className={`px-5 py-3 rounded-2xl border transition-all flex items-center gap-3 ${
                        isVerified 
                        ? 'bg-primary/5 border-primary/20 text-white shadow-lg shadow-primary/5' 
                        : 'bg-white/5 border-white/5 text-muted-foreground'
                      }`}
                    >
                      <span className="font-bold">{skill}</span>
                      {isVerified && <div className="bg-primary text-white text-[8px] font-bold px-1.5 py-0.5 rounded-md uppercase">Verified</div>}
                    </div>
                  );
                })}
              </div>
            </section>

            {/* Metrics Grid */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
              {[
                { label: "Technical", value: irs.technicalSkills, icon: Zap },
                { label: "Projects", value: irs.projects, icon: TrendingUp },
                { label: "Soft Skills", value: irs.communication, icon: Globe },
                { label: "Teamwork", value: irs.teamwork, icon: Award },
              ].map((metric) => (
                <div key={metric.label} className="p-4 rounded-2xl bg-surface border border-white/5 text-center space-y-2">
                  <metric.icon size={16} className="mx-auto text-primary opacity-60" />
                  <p className="text-xl font-bold font-heading">{metric.value}%</p>
                  <p className="text-[10px] text-muted-foreground uppercase tracking-widest font-bold">{metric.label}</p>
                </div>
              ))}
            </div>

            {/* Project Showcase */}
            <section className="space-y-6">
              <div className="flex justify-between items-end">
                <h2 className="text-2xl font-bold font-heading">Project Showcase</h2>
                <p className="text-xs text-muted-foreground uppercase tracking-widest font-bold">Total: {profile.projects?.length || 0}</p>
              </div>
              <div className="grid grid-cols-1 gap-6">
                {(profile.projects || []).map((project: any, i: number) => (
                  <Card key={i} className="glass-card border-white/5 hover:border-white/10 transition-all overflow-hidden group">
                    <CardContent className="p-8 space-y-4">
                      <div className="flex justify-between items-start">
                        <div className="space-y-1">
                          <h3 className="text-xl font-bold group-hover:text-primary transition-colors">{project.title}</h3>
                          <div className="flex gap-2">
                            {project.tech.map((t: string) => <span key={t} className="text-[10px] font-bold text-muted-foreground uppercase">#{t}</span>)}
                          </div>
                        </div>
                        <div className="flex gap-2">
                          {project.github && <Button variant="ghost" size="icon" className="rounded-full"><Github size={18} /></Button>}
                          {project.link && <Button variant="ghost" size="icon" className="rounded-full"><ExternalLink size={18} /></Button>}
                        </div>
                      </div>
                      <p className="text-muted-foreground text-sm leading-relaxed">
                        {project.description}
                      </p>
                    </CardContent>
                  </Card>
                ))}
                
                {(!profile.projects || profile.projects.length === 0) && (
                  <div className="p-10 text-center rounded-3xl border border-dashed border-white/10 bg-white/2">
                    <p className="text-sm text-muted-foreground italic">No projects showcased yet.</p>
                  </div>
                )}
              </div>
            </section>
          </div>
        </div>
      </div>
    </div>
  );
}
