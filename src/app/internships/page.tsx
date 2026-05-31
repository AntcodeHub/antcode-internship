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
import {
  getInternships,
  applyForInternship,
  getStudentProfile,
  getApplicationsForStudent,
} from "@/lib/firestore";
import { Application, Internship } from "@/types";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import Image from "next/image";
import { Separator } from "@/components/ui/separator";

import { calculateIRS } from "@/lib/irs";
import { cn } from "../../lib/utils";

export default function InternshipsPage() {
  const { user } = useAppStore();
  const queryClient = useQueryClient();
  const [searchTerm, setSearchTerm] = useState("");
  const [typeFilter, setTypeFilter] = useState("All");
  const [stipendFilter, setStipendFilter] = useState("All");
  const [irsFilter, setIrsFilter] = useState("All");
  const [showFilters, setShowFilters] = useState(false);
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
    mutationFn: (internship: Internship) =>
      applyForInternship({
        internshipId: internship.id,
        companyId: internship.companyId,
        studentId: user?.id as string,
        status: "Applied",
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
    return applications?.some((app: Application) => app.internshipId === internshipId);
  };

  const filteredInternships = internships?.filter((i: Internship) => {
    const titleMatch = i.title?.toLowerCase().includes(searchTerm.toLowerCase());
    const companyMatch = i.companyName?.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesSearch = titleMatch || companyMatch;
    const matchesType = typeFilter === "All" || i.type === typeFilter;
    
    // Stipend filter
    let matchesStipend = true;
    if (stipendFilter !== "All") {
      const stipendValue = parseInt(i.stipend?.replace(/[^0-9]/g, '') || "0");
      if (stipendFilter === "0-500") {
        matchesStipend = stipendValue >= 0 && stipendValue <= 500;
      } else if (stipendFilter === "500-1000") {
        matchesStipend = stipendValue > 500 && stipendValue <= 1000;
      } else if (stipendFilter === "1000-2000") {
        matchesStipend = stipendValue > 1000 && stipendValue <= 2000;
      } else if (stipendFilter === "2000+") {
        matchesStipend = stipendValue > 2000;
      }
    }
    
    // IRS filter
    let matchesIRS = true;
    if (irsFilter !== "All") {
      const userIRS = irs.total;
      if (irsFilter === "0-40") {
        matchesIRS = userIRS >= 0 && userIRS <= 40;
      } else if (irsFilter === "40-60") {
        matchesIRS = userIRS > 40 && userIRS <= 60;
      } else if (irsFilter === "60-80") {
        matchesIRS = userIRS > 60 && userIRS <= 80;
      } else if (irsFilter === "80+") {
        matchesIRS = userIRS > 80;
      }
    }
    
    const isPublic = !i.status || i.status === "approved";
    return matchesSearch && matchesType && matchesStipend && matchesIRS && isPublic;
  });

  const sortedInternships = [...(filteredInternships || [])].sort((a, b) => {
    if (a.featured && !b.featured) return -1;
    if (!a.featured && b.featured) return 1;
    return 0;
  });

  const handleApply = (internship: Internship) => {
    if (!user) {
      toast.error("Please login to apply");
      return;
    }
    if (user.role !== "student") {
      toast.error("Only students can apply for internships");
      return;
    }
    mutation.mutate(internship);
  };

  if (internshipsLoading) {
    return (
      <div className={cn('flex', 'items-center', 'justify-center', 'min-h-[600px]')}>
        <Loader2 className={cn('w-12', 'h-12', 'animate-spin', 'text-primary')} />
      </div>
    );
  }

  return (
    <div className={cn('container', 'mx-auto', 'px-6', 'py-20', 'space-y-12')}>
      <div className={cn('flex', 'flex-col', 'md:flex-row', 'justify-between', 'items-end', 'gap-8', 'pt-10')}>
        <div className={cn('space-y-4', 'max-w-2xl')}>
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
          >
            <h1 className={cn('text-5xl', 'md:text-6xl', 'font-bold', 'font-heading', 'tracking-tight', 'leading-tight')}>
              Discover Your <span className="text-gradient">Next Career Move</span>
            </h1>
            <p className={cn('text-muted-foreground', 'text-lg', 'mt-4')}>
              High-impact internships at world-class companies, verified by AntCode Talent OS.
            </p>
          </motion.div>
        </div>
        <motion.div 
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          className={cn('bg-surface/50', 'backdrop-blur-md', 'border', 'border-white/5', 'p-6', 'rounded-4xl', 'flex', 'items-center', 'gap-6', 'shadow-2xl')}
        >
          <div className={cn('w-14', 'h-14', 'rounded-2xl', 'bg-primary/10', 'flex', 'items-center', 'justify-center', 'text-primary', 'font-bold', 'shadow-inner')}>
            <Zap size={28} />
          </div>
          <div>
            <p className={cn('text-xs', 'font-bold', 'text-muted-foreground', 'uppercase', 'tracking-widest', 'mb-1')}>Your Readiness</p>
            <p className={cn('text-3xl', 'font-bold', 'font-heading')}>{irs.total} <span className={cn('text-sm', 'font-medium', 'text-muted-foreground')}>Score</span></p>
          </div>
        </motion.div>
      </div>

      {/* Search & Filters */}
      <div className={cn('flex', 'flex-col', 'lg:flex-row', 'gap-6', 'items-center')}>
        <div className={cn('relative', 'flex-1', 'w-full')}>
          <Search className={cn('absolute', 'left-5', 'top-1/2', '-translate-y-1/2', 'text-muted-foreground')} size={20} />
          <Input 
            placeholder="Search roles, companies, or skills..." 
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className={cn('pl-14', 'h-16', 'bg-surface/50', 'border-white/10', 'rounded-2xl', 'w-full', 'text-lg', 'focus:border-primary/50', 'transition-all', 'shadow-xl')}
          />
        </div>
        <div className={cn('flex', 'gap-4', 'w-full', 'lg:w-auto')}>
          <Select value={typeFilter} onValueChange={(v) => setTypeFilter(v ?? "All")}>
            <SelectTrigger className={cn('h-16', 'bg-surface/50', 'border-white/10', 'rounded-2xl', 'min-w-[200px]', 'font-medium', 'text-lg', 'shadow-xl')}>
              <SelectValue placeholder="Work Type" />
            </SelectTrigger>
            <SelectContent className={cn('bg-surface', 'border-white/10')}>
              <SelectItem value="All">All Types</SelectItem>
              <SelectItem value="Remote">Remote</SelectItem>
              <SelectItem value="Onsite">Onsite</SelectItem>
              <SelectItem value="Hybrid">Hybrid</SelectItem>
            </SelectContent>
          </Select>
          <Dialog open={showFilters} onOpenChange={setShowFilters}>
            <DialogTrigger
              render={
                <Button variant="outline" className={cn('h-16', 'rounded-2xl', 'px-8', 'border-white/10', 'hover:bg-white/5', 'font-medium', 'text-lg', 'shadow-xl')}>
                  <Filter className="mr-3" size={20} /> Filters
                </Button>
              }
            >
              Filters
            </DialogTrigger>
            <DialogContent className={cn('bg-surface', 'border-white/10', 'max-w-md')}>
              <DialogHeader>
                <DialogTitle className={cn('text-2xl', 'font-heading')}>Advanced Filters</DialogTitle>
                <DialogDescription>Filter internships by stipend and IRS requirements</DialogDescription>
              </DialogHeader>
              <div className={cn('space-y-6', 'py-4')}>
                <div className="space-y-3">
                  <label className={cn('text-sm', 'font-bold')}>Stipend Range</label>
                  <Select value={stipendFilter} onValueChange={(value) => setStipendFilter(value ?? "All")}>
                    <SelectTrigger className={cn('h-12', 'bg-white/5', 'border-white/10')}>
                      <SelectValue placeholder="Select stipend range" />
                    </SelectTrigger>
                    <SelectContent className={cn('bg-surface', 'border-white/10')}>
                      <SelectItem value="All">All Stipends</SelectItem>
                      <SelectItem value="0-500">$0 - $500</SelectItem>
                      <SelectItem value="500-1000">$500 - $1,000</SelectItem>
                      <SelectItem value="1000-2000">$1,000 - $2,000</SelectItem>
                      <SelectItem value="2000+">$2,000+</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-3">
                  <label className={cn('text-sm', 'font-bold')}>IRS Score Requirement</label>
                  <Select value={irsFilter} onValueChange={(value) => setIrsFilter(value ?? "All")}>
                    <SelectTrigger className={cn('h-12', 'bg-white/5', 'border-white/10')}>
                      <SelectValue placeholder="Select IRS requirement" />
                    </SelectTrigger>
                    <SelectContent className={cn('bg-surface', 'border-white/10')}>
                      <SelectItem value="All">All Levels</SelectItem>
                      <SelectItem value="0-40">0 - 40 (Beginner)</SelectItem>
                      <SelectItem value="40-60">40 - 60 (Intermediate)</SelectItem>
                      <SelectItem value="60-80">60 - 80 (Advanced)</SelectItem>
                      <SelectItem value="80+">80+ (Expert)</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className={cn('flex', 'gap-3', 'pt-4')}>
                  <Button 
                    variant="outline" 
                    className="flex-1"
                    onClick={() => {
                      setStipendFilter("All");
                      setIrsFilter("All");
                    }}
                  >
                    Reset
                  </Button>
                  <Button className={cn('flex-1', 'bg-primary')} onClick={() => setShowFilters(false)}>
                    Apply Filters
                  </Button>
                </div>
              </div>
            </DialogContent>
          </Dialog>
        </div>
      </div>

      {/* Active Filters */}
      {(typeFilter !== "All" || stipendFilter !== "All" || irsFilter !== "All") && (
        <div className={cn('flex', 'flex-wrap', 'gap-3', 'items-center')}>
          <span className={cn('text-sm', 'font-bold', 'text-muted-foreground')}>Active filters:</span>
          {typeFilter !== "All" && (
            <Badge variant="secondary" className={cn('bg-primary/10', 'text-primary', 'border-primary/20')}>
              {typeFilter}
              <button 
                onClick={() => setTypeFilter("All")}
                className={cn('ml-2', 'hover:text-destructive')}
              >
                <X size={12} />
              </button>
            </Badge>
          )}
          {stipendFilter !== "All" && (
            <Badge variant="secondary" className={cn('bg-primary/10', 'text-primary', 'border-primary/20')}>
              ${stipendFilter}
              <button 
                onClick={() => setStipendFilter("All")}
                className={cn('ml-2', 'hover:text-destructive')}
              >
                <X size={12} />
              </button>
            </Badge>
          )}
          {irsFilter !== "All" && (
            <Badge variant="secondary" className={cn('bg-primary/10', 'text-primary', 'border-primary/20')}>
              IRS {irsFilter}
              <button 
                onClick={() => setIrsFilter("All")}
                className={cn('ml-2', 'hover:text-destructive')}
              >
                <X size={12} />
              </button>
            </Badge>
          )}
          <Button 
            variant="ghost" 
            size="sm" 
            onClick={() => {
              setTypeFilter("All");
              setStipendFilter("All");
              setIrsFilter("All");
            }}
            className="text-xs"
          >
            Clear all
          </Button>
        </div>
      )}

      {/* Grid */}
      <div className={cn('grid', 'grid-cols-1', 'md:grid-cols-2', 'xl:grid-cols-3', 'gap-10', 'pt-4')}>
        {sortedInternships?.map((internship: Internship, i: number | undefined) => (
          <motion.div
            key={internship.id}
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: (i ?? 0) * 0.05 }}
          >
            <Card className={cn('glass-card', 'border-white/5', 'hover:border-primary/20', 'transition-all', 'group', 'cursor-pointer', 'h-full', 'flex', 'flex-col', 'shadow-2xl', 'overflow-hidden')}>
              <CardHeader className={cn('relative', 'pb-0', 'p-8')}>
                <div className={cn('flex', 'justify-between', 'items-start', 'mb-8')}>
                  <div className={cn('w-16', 'h-16', 'rounded-2xl', 'bg-white/5', 'border', 'border-white/10', 'flex', 'items-center', 'justify-center', 'p-2', 'group-hover:scale-110', 'transition-transform', 'shadow-inner')}>
                    {internship.companyLogo ? (
                      <img 
                        src={internship.companyLogo} 
                        alt={internship.companyName} 
                        className={cn('w-12', 'h-12', 'object-contain')}
                      />
                    ) : (
                      <Building2 className="text-muted-foreground" size={32} />
                    )}
                  </div>
                  <Badge className={cn('bg-primary/10', 'text-primary', 'border-primary/20', 'uppercase', 'text-[10px]', 'tracking-widest', 'font-bold', 'py-1', 'px-3')}>
                    {internship.type}
                  </Badge>
                </div>
                <CardTitle className={cn('text-2xl', 'font-heading', 'group-hover:text-primary', 'transition-colors', 'leading-tight', 'line-clamp-2')}>
                  {internship.title}
                </CardTitle>
                <CardDescription className={cn('flex', 'items-center', 'gap-2', 'mt-3', 'text-base')}>
                  <span className={cn('font-bold', 'text-foreground')}>{internship.companyName}</span>
                  <span className="text-muted-foreground/30">•</span>
                  <span className={cn('flex', 'items-center', 'gap-1.5')}><MapPin size={14} className="text-primary" /> {internship.location}</span>
                </CardDescription>
              </CardHeader>

              <CardContent className={cn('flex-1', 'mt-8', 'p-8', 'pt-0', 'space-y-8')}>
                <div className={cn('flex', 'flex-wrap', 'gap-2.5')}>
                  {(internship.requirements || []).slice(0, 3).map(req => (
                    <Badge key={req} variant="secondary" className={cn('bg-white/5', 'border-white/5', 'text-[10px]', 'font-bold', 'uppercase', 'tracking-widest', 'py-1.5', 'px-3')}>
                      {req}
                    </Badge>
                  ))}
                  {internship.requirements?.length > 3 && (
                    <Badge variant="secondary" className={cn('bg-white/5', 'border-white/5', 'text-[10px]', 'font-bold', 'uppercase', 'tracking-widest', 'py-1.5', 'px-3', 'opacity-60')}>
                      +{internship.requirements.length - 3}
                    </Badge>
                  )}
                </div>

                <div className={cn('flex', 'justify-between', 'items-center', 'text-sm', 'font-bold', 'pt-4', 'border-t', 'border-white/5')}>
                  <div className={cn('flex', 'items-center', 'gap-2', 'text-muted-foreground')}>
                    <DollarSign size={16} className="text-success" />
                    <span>{internship.stipend || "Competitive"}</span>
                  </div>
                  <div className={cn('flex', 'items-center', 'gap-2', 'text-muted-foreground')}>
                    <Clock size={16} className="text-warning" />
                    <span className={cn('uppercase', 'tracking-widest', 'text-[10px]')}>Active</span>
                  </div>
                </div>
              </CardContent>

              <CardFooter className={cn('p-8', 'pt-0')}>
                <Dialog open={selectedInternship?.id === internship.id} onOpenChange={(open) => !open && setSelectedInternship(null)}>
                  <Button 
                    className={cn('w-full', 'h-14', 'rounded-2xl', 'bg-white', 'text-black', 'hover:bg-white/90', 'font-bold', 'group/btn', 'shadow-xl', 'shadow-white/5')}
                    onClick={() => setSelectedInternship(internship)}
                    render={<DialogTrigger />}
                  >
                    View Opportunities <ChevronRight size={18} className={cn('ml-2', 'group-hover/btn:translate-x-1', 'transition-transform')} />
                  </Button>
                  <DialogContent className={cn('max-w-3xl', 'bg-surface', 'border-white/5', 'shadow-[0_0_100px_rgba(124,58,237,0.1)]', 'overflow-hidden', 'p-0', 'rounded-3xl')}>
                    <div className={cn('relative', 'h-40', 'bg-primary')}>
                      <div className={cn('absolute', 'inset-0', 'bg-linear-to-br', 'from-primary', 'via-accent', 'to-secondary', 'opacity-60')} />
                      <div className={cn('absolute', '-bottom-12', 'left-10')}>
                        <div className={cn('w-24', 'h-24', 'rounded-3xl', 'bg-surface', 'border-4', 'border-surface', 'shadow-2xl', 'flex', 'items-center', 'justify-center', 'overflow-hidden')}>
                           {internship.companyLogo ? (
                              <img src={internship.companyLogo} className={cn('w-16', 'h-16', 'object-contain')} />
                           ) : (
                              <Building2 className="text-primary" size={48} />
                           )}
                        </div>
                      </div>
                    </div>
                    
                    <div className={cn('p-10', 'pt-16', 'space-y-10')}>
                      <div className={cn('flex', 'flex-col', 'md:flex-row', 'justify-between', 'items-start', 'gap-6')}>
                        <div className="space-y-2">
                          <h2 className={cn('text-4xl', 'font-bold', 'font-heading', 'tracking-tight')}>{internship.title}</h2>
                          <p className={cn('text-muted-foreground', 'text-xl', 'flex', 'items-center', 'gap-2')}>
                            <span className={cn('font-bold', 'text-foreground')}>{internship.companyName}</span>
                            <span>•</span>
                            <span className={cn('flex', 'items-center', 'gap-1.5')}><MapPin size={18} /> {internship.location}</span>
                          </p>
                        </div>
                        <Badge className={cn('bg-success/10', 'text-success', 'border-success/20', 'font-bold', 'py-2', 'px-6', 'rounded-full', 'text-xs', 'tracking-widest', 'uppercase')}>
                          {internship.type}
                        </Badge>
                      </div>

                      <div className={cn('grid', 'grid-cols-1', 'md:grid-cols-2', 'gap-10')}>
                        <div className="space-y-4">
                          <h4 className={cn('text-xs', 'font-bold', 'uppercase', 'tracking-widest', 'text-muted-foreground')}>About the Role</h4>
                          <p className={cn('text-muted-foreground', 'leading-relaxed')}>
                            {internship.description || "Join our fast-growing engineering team to build disruptive products. You'll be working on core features, optimizing performance, and collaborating with cross-functional teams."}
                          </p>
                        </div>

                        <div className="space-y-4">
                          <h4 className={cn('text-xs', 'font-bold', 'uppercase', 'tracking-widest', 'text-muted-foreground')}>Key Requirements</h4>
                          <div className={cn('grid', 'grid-cols-1', 'gap-3')}>
                            {(internship.requirements || []).map(req => (
                              <div key={req} className={cn('flex', 'items-center', 'gap-3', 'text-sm', 'text-muted-foreground')}>
                                <div className={cn('w-5', 'h-5', 'rounded-full', 'bg-primary/10', 'flex', 'items-center', 'justify-center', 'shrink-0')}>
                                  <CheckCircle2 size={14} className="text-primary" />
                                </div>
                                {req}
                              </div>
                            ))}
                          </div>
                        </div>
                      </div>

                      <Separator className="bg-white/5" />

                      <div className={cn('flex', 'flex-col', 'sm:flex-row', 'items-center', 'justify-between', 'gap-8', 'pt-2')}>
                        <div className="space-y-2">
                          <p className={cn('text-[10px]', 'font-bold', 'text-muted-foreground', 'uppercase', 'tracking-widest', 'flex', 'items-center', 'gap-2')}>
                            AntCode Talent Match <Zap size={10} className={cn('text-warning', 'fill-warning')} />
                          </p>
                          <p className={cn('text-4xl', 'font-bold', 'text-success', 'font-heading')}>92% <span className={cn('text-sm', 'font-medium', 'opacity-60')}>Match</span></p>
                        </div>
                        <Button 
                          size="lg" 
                          className={cn('w-full', 'sm:w-auto', 'bg-primary', 'hover:bg-primary/90', 'text-white', 'rounded-2xl', 'px-16', 'h-16', 'font-bold', 'shadow-2xl', 'shadow-primary/30', 'text-lg', 'transition-all', 'active:scale-95')}
                          onClick={() => handleApply(internship)}
                          disabled={mutation.isPending || hasApplied(internship.id)}
                        >
                          {mutation.isPending ? (
                            <>
                              <Loader2 className={cn('mr-3', 'animate-spin', 'w-5', 'h-5')} /> Submitting...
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

        {(!internships || sortedInternships?.length === 0) && (
          <div className={cn('col-span-full', 'py-32', 'text-center', 'space-y-6', 'rounded-[3rem]', 'border', 'border-dashed', 'border-white/10', 'bg-white/2')}>
            <div className={cn('w-24', 'h-24', 'rounded-full', 'bg-white/5', 'flex', 'items-center', 'justify-center', 'mx-auto', 'mb-6', 'shadow-inner')}>
              <Search size={48} className="text-muted-foreground" />
            </div>
            <h3 className={cn('text-3xl', 'font-bold', 'font-heading')}>No results found</h3>
            <p className={cn('text-muted-foreground', 'max-w-sm', 'mx-auto', 'text-lg')}>We couldn't find any internships matching your current filters.</p>
            <Button 
              variant="ghost" 
              className={cn('text-primary', 'font-bold', 'hover:bg-primary/5', 'rounded-xl', 'px-8')} 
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
