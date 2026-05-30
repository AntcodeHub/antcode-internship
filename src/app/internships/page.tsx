"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { 
  Search, 
  Filter, 
  MapPin, 
  Briefcase, 
  Clock, 
  DollarSign, 
  Building2,
  ChevronRight,
  Zap,
  CheckCircle2,
  Loader2,
  AlertCircle,
  X
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription, CardFooter } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { 
  Select, 
  SelectContent, 
  SelectItem, 
  SelectTrigger, 
  SelectValue 
} from "@/components/ui/select";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  DialogFooter,
  DialogClose
} from "@/components/ui/dialog";
import { useAppStore } from "@/store/use-app-store";
import { getInternships, applyForInternship } from "@/lib/firestore";
import { Internship } from "@/types";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import Image from "next/image";
import { Separator } from "@/components/ui/separator";

import { calculateIRS } from "@/lib/irs";

export default function InternshipsPage() {
  const { user } = useAppStore();
  const queryClient = useQueryClient();
  const [searchTerm, setSearchTerm] = useState("");
  const [typeFilter, setTypeFilter] = useState("All");
  const [selectedInternship, setSelectedInternship] = useState<Internship | null>(null);

  const { data: profile } = useQuery({
    queryKey: ["student-profile", user?.id],
    queryFn: () => getStudentProfile(user?.id as string),
    enabled: !!user?.id,
  });

  const irs = profile ? calculateIRS(profile) : { total: 0 };

  const { data: internships, isLoading: internshipsLoading } = useQuery({
    queryKey: ["internships"],
    queryFn: () => getInternships(),
  });

  const { data: applications } = useQuery({
    queryKey: ["applications", user?.id],
    queryFn: () => getApplicationsForStudent(user?.id as string),
    enabled: !!user?.id,
  });

  const mutation = useMutation({
    mutationFn: (internshipId: string) => 
      applyForInternship({
        internshipId,
        studentId: user?.id as string,
        status: 'Applied'
      }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["applications", user?.id] });
      toast.success("Application submitted successfully!");
      setSelectedInternship(null);
    },
    onError: (error: any) => {
      toast.error("Failed to apply: " + error.message);
    },
  });

  const hasApplied = (internshipId: string) => {
    return applications?.some(app => app.internshipId === internshipId);
  };

  const filteredInternships = internships?.filter(i => {
    const titleMatch = i.title?.toLowerCase().includes(searchTerm.toLowerCase());
    const companyMatch = i.companyName?.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesSearch = titleMatch || companyMatch;
    const matchesType = typeFilter === "All" || i.type === typeFilter;
    return matchesSearch && matchesType;
  });

  const handleApply = (id: string) => {
    if (!user) {
      toast.error("Please login to apply");
      return;
    }
    if (user.role !== 'student') {
      toast.error("Only students can apply for internships");
      return;
    }
    mutation.mutate(id);
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-[600px]">
        <Loader2 className="w-12 h-12 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div className="container mx-auto px-6 py-20 space-y-12">
      <div className="flex flex-col md:flex-row justify-between items-end gap-8 pt-10">
        <div className="space-y-4 max-w-2xl">
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
          >
            <h1 className="text-5xl md:text-6xl font-bold font-heading tracking-tight leading-tight">
              Discover Your <span className="text-gradient">Next Career Move</span>
            </h1>
            <p className="text-muted-foreground text-lg mt-4">
              High-impact internships at world-class companies, verified by AntCode Talent OS.
            </p>
          </motion.div>
        </div>
        <motion.div 
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          className="bg-surface/50 backdrop-blur-md border border-white/5 p-6 rounded-[2rem] flex items-center gap-6 shadow-2xl"
        >
          <div className="w-14 h-14 rounded-2xl bg-primary/10 flex items-center justify-center text-primary font-bold shadow-inner">
            <Zap size={28} />
          </div>
          <div>
            <p className="text-xs font-bold text-muted-foreground uppercase tracking-widest mb-1">Your Readiness</p>
            <p className="text-3xl font-bold font-heading">{irs.total} <span className="text-sm font-medium text-muted-foreground">Score</span></p>
          </div>
        </motion.div>
      </div>

      {/* Search & Filters */}
      <div className="flex flex-col lg:flex-row gap-6 items-center">
        <div className="relative flex-1 w-full">
          <Search className="absolute left-5 top-1/2 -translate-y-1/2 text-muted-foreground" size={20} />
          <Input 
            placeholder="Search roles, companies, or skills..." 
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="pl-14 h-16 bg-surface/50 border-white/10 rounded-2xl w-full text-lg focus:border-primary/50 transition-all shadow-xl"
          />
        </div>
        <div className="flex gap-4 w-full lg:w-auto">
          <Select value={typeFilter} onValueChange={setTypeFilter}>
            <SelectTrigger className="h-16 bg-surface/50 border-white/10 rounded-2xl min-w-[200px] font-medium text-lg shadow-xl">
              <SelectValue placeholder="Work Type" />
            </SelectTrigger>
            <SelectContent className="bg-surface border-white/10">
              <SelectItem value="All">All Types</SelectItem>
              <SelectItem value="Remote">Remote</SelectItem>
              <SelectItem value="Onsite">Onsite</SelectItem>
              <SelectItem value="Hybrid">Hybrid</SelectItem>
            </SelectContent>
          </Select>
          <Button variant="outline" className="h-16 rounded-2xl px-8 border-white/10 hover:bg-white/5 font-medium text-lg shadow-xl">
            <Filter className="mr-3" size={20} /> Filters
          </Button>
        </div>
      </div>

      {/* Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-10 pt-4">
        {filteredInternships?.map((internship, i) => (
          <motion.div
            key={internship.id}
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.05 }}
          >
            <Card className="glass-card border-white/5 hover:border-primary/20 transition-all group cursor-pointer h-full flex flex-col shadow-2xl overflow-hidden">
              <CardHeader className="relative pb-0 p-8">
                <div className="flex justify-between items-start mb-8">
                  <div className="w-16 h-16 rounded-2xl bg-white/5 border border-white/10 flex items-center justify-center p-2 group-hover:scale-110 transition-transform shadow-inner">
                    {internship.companyLogo ? (
                      <img 
                        src={internship.companyLogo} 
                        alt={internship.companyName} 
                        className="w-12 h-12 object-contain"
                      />
                    ) : (
                      <Building2 className="text-muted-foreground" size={32} />
                    )}
                  </div>
                  <Badge className="bg-primary/10 text-primary border-primary/20 uppercase text-[10px] tracking-widest font-bold py-1 px-3">
                    {internship.type}
                  </Badge>
                </div>
                <CardTitle className="text-2xl font-heading group-hover:text-primary transition-colors leading-tight line-clamp-2">
                  {internship.title}
                </CardTitle>
                <CardDescription className="flex items-center gap-2 mt-3 text-base">
                  <span className="font-bold text-foreground">{internship.companyName}</span>
                  <span className="text-muted-foreground/30">•</span>
                  <span className="flex items-center gap-1.5"><MapPin size={14} className="text-primary" /> {internship.location}</span>
                </CardDescription>
              </CardHeader>

              <CardContent className="flex-1 mt-8 p-8 pt-0 space-y-8">
                <div className="flex flex-wrap gap-2.5">
                  {(internship.requirements || []).slice(0, 3).map(req => (
                    <Badge key={req} variant="secondary" className="bg-white/5 border-white/5 text-[10px] font-bold uppercase tracking-widest py-1.5 px-3">
                      {req}
                    </Badge>
                  ))}
                  {internship.requirements?.length > 3 && (
                    <Badge variant="secondary" className="bg-white/5 border-white/5 text-[10px] font-bold uppercase tracking-widest py-1.5 px-3 opacity-60">
                      +{internship.requirements.length - 3}
                    </Badge>
                  )}
                </div>

                <div className="flex justify-between items-center text-sm font-bold pt-4 border-t border-white/5">
                  <div className="flex items-center gap-2 text-muted-foreground">
                    <DollarSign size={16} className="text-success" />
                    <span>{internship.stipend || "Competitive"}</span>
                  </div>
                  <div className="flex items-center gap-2 text-muted-foreground">
                    <Clock size={16} className="text-warning" />
                    <span className="uppercase tracking-widest text-[10px]">Active</span>
                  </div>
                </div>
              </CardContent>

              <CardFooter className="p-8 pt-0">
                <Dialog open={selectedInternship?.id === internship.id} onOpenChange={(open) => !open && setSelectedInternship(null)}>
                  <DialogTrigger asChild>
                    <Button 
                      className="w-full h-14 rounded-2xl bg-white text-black hover:bg-white/90 font-bold group/btn shadow-xl shadow-white/5"
                      onClick={() => setSelectedInternship(internship)}
                    >
                      View Opportunities <ChevronRight size={18} className="ml-2 group-hover/btn:translate-x-1 transition-transform" />
                    </Button>
                  </DialogTrigger>
                  <DialogContent className="max-w-3xl bg-surface border-white/5 shadow-[0_0_100px_rgba(124,58,237,0.1)] overflow-hidden p-0 rounded-3xl">
                    <div className="relative h-40 bg-primary">
                      <div className="absolute inset-0 bg-gradient-to-br from-primary via-accent to-secondary opacity-60" />
                      <div className="absolute -bottom-12 left-10">
                        <div className="w-24 h-24 rounded-3xl bg-surface border-4 border-surface shadow-2xl flex items-center justify-center overflow-hidden">
                           {internship.companyLogo ? (
                              <img src={internship.companyLogo} className="w-16 h-16 object-contain" />
                           ) : (
                              <Building2 className="text-primary" size={48} />
                           )}
                        </div>
                      </div>
                    </div>
                    
                    <div className="p-10 pt-16 space-y-10">
                      <div className="flex flex-col md:flex-row justify-between items-start gap-6">
                        <div className="space-y-2">
                          <h2 className="text-4xl font-bold font-heading tracking-tight">{internship.title}</h2>
                          <p className="text-muted-foreground text-xl flex items-center gap-2">
                            <span className="font-bold text-foreground">{internship.companyName}</span>
                            <span>•</span>
                            <span className="flex items-center gap-1.5"><MapPin size={18} /> {internship.location}</span>
                          </p>
                        </div>
                        <Badge className="bg-success/10 text-success border-success/20 font-bold py-2 px-6 rounded-full text-xs tracking-widest uppercase">
                          {internship.type}
                        </Badge>
                      </div>

                      <div className="grid grid-cols-1 md:grid-cols-2 gap-10">
                        <div className="space-y-4">
                          <h4 className="text-xs font-bold uppercase tracking-widest text-muted-foreground">About the Role</h4>
                          <p className="text-muted-foreground leading-relaxed">
                            {internship.description || "Join our fast-growing engineering team to build disruptive products. You'll be working on core features, optimizing performance, and collaborating with cross-functional teams."}
                          </p>
                        </div>

                        <div className="space-y-4">
                          <h4 className="text-xs font-bold uppercase tracking-widest text-muted-foreground">Key Requirements</h4>
                          <div className="grid grid-cols-1 gap-3">
                            {(internship.requirements || []).map(req => (
                              <div key={req} className="flex items-center gap-3 text-sm text-muted-foreground">
                                <div className="w-5 h-5 rounded-full bg-primary/10 flex items-center justify-center shrink-0">
                                  <CheckCircle2 size={14} className="text-primary" />
                                </div>
                                {req}
                              </div>
                            ))}
                          </div>
                        </div>
                      </div>

                      <Separator className="bg-white/5" />

                      <div className="flex flex-col sm:flex-row items-center justify-between gap-8 pt-2">
                        <div className="space-y-2">
                          <p className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest flex items-center gap-2">
                            AntCode Talent Match <Zap size={10} className="text-warning fill-warning" />
                          </p>
                          <p className="text-4xl font-bold text-success font-heading">92% <span className="text-sm font-medium opacity-60">Match</span></p>
                        </div>
                        <Button 
                          size="lg" 
                          className="w-full sm:w-auto bg-primary hover:bg-primary/90 text-white rounded-2xl px-16 h-16 font-bold shadow-2xl shadow-primary/30 text-lg transition-all active:scale-95"
                          onClick={() => handleApply(internship.id)}
                          disabled={mutation.isPending || hasApplied(internship.id)}
                        >
                          {mutation.isPending ? (
                            <>
                              <Loader2 className="mr-3 animate-spin w-5 h-5" /> Submitting...
                            </>
                          ) : hasApplied(internship.id) ? (
                            "Applied"
                          ) : (
                            "Instant Apply"
                          )}
                        </Button>
                      </div>
                    </div>
                  </DialogContent>
                </Dialog>
              </CardFooter>
            </Card>
          </motion.div>
        ))}

        {(!internships || filteredInternships?.length === 0) && (
          <div className="col-span-full py-32 text-center space-y-6 rounded-[3rem] border border-dashed border-white/10 bg-white/2">
            <div className="w-24 h-24 rounded-full bg-white/5 flex items-center justify-center mx-auto mb-6 shadow-inner">
              <Search size={48} className="text-muted-foreground" />
            </div>
            <h3 className="text-3xl font-bold font-heading">No results found</h3>
            <p className="text-muted-foreground max-w-sm mx-auto text-lg">We couldn't find any internships matching your current filters.</p>
            <Button 
              variant="ghost" 
              className="text-primary font-bold hover:bg-primary/5 rounded-xl px-8" 
              onClick={() => { setSearchTerm(""); setTypeFilter("All"); }}
            >
              Clear all filters
            </Button>
          </div>
        )}
      </div>
    </div>
  );
}
