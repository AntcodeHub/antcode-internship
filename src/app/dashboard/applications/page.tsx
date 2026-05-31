"use client";

import { motion } from "framer-motion";
import { 
  Briefcase, 
  Clock, 
  Search,
  Building2,
  Calendar,
  Loader2,
  AlertCircle,
  MapPin,
  ChevronRight,
  MoreVertical,
  Filter
} from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { useAppStore } from "@/store/use-app-store";
import { deleteApplication, getApplicationsForStudent, getInternshipById } from "@/lib/firestore";
import { Application, Internship } from "@/types";
import { useQuery, useQueries, useMutation, useQueryClient } from "@tanstack/react-query";
import Link from "next/link";
import { useState } from "react";
import { toast } from "sonner";

const statusColors: Record<string, string> = {
  'Applied': 'bg-blue-500/10 text-blue-500 border-blue-500/20',
  'Under Review': 'bg-warning/10 text-warning border-warning/20',
  'Interview': 'bg-accent/10 text-accent border-accent/20',
  'Accepted': 'bg-success/10 text-success border-success/20',
  'Rejected': 'bg-danger/10 text-danger border-danger/20',
};

const statuses = ['All', 'Applied', 'Interview', 'Accepted', 'Rejected'];

export default function ApplicationsPage() {
  const { user } = useAppStore();
  const queryClient = useQueryClient();
  const [filter, setFilter] = useState('All');

  const withdrawMutation = useMutation({
    mutationFn: (applicationId: string) => deleteApplication(applicationId),
    onSuccess: () => {
      toast.success("Application withdrawn");
      queryClient.invalidateQueries({ queryKey: ["applications", user?.id] });
    },
    onError: () => toast.error("Could not withdraw application"),
  });

  const handleWithdraw = (applicationId: string) => {
    if (confirm("Withdraw this application? You can reapply later after improving your profile.")) {
      withdrawMutation.mutate(applicationId);
    }
  };

  const { data: applications, isLoading: appsLoading } = useQuery({
    queryKey: ["applications", user?.id],
    queryFn: () => getApplicationsForStudent(user?.id as string),
    enabled: !!user?.id,
  });

  const internshipQueries = useQueries({
    queries: (applications || []).map((app: Application) => ({
      queryKey: ["internship", app.internshipId],
      queryFn: () => getInternshipById(app.internshipId),
    })),
  });

  const isLoading = appsLoading || internshipQueries.some(q => q.isLoading);

  const filteredApps = applications?.filter((app: Application) => filter === 'All' || app.status === filter);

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
          <h1 className="text-4xl font-bold font-heading tracking-tight text-gradient">Application Tracker</h1>
          <p className="text-muted-foreground text-lg italic">"Your journey to world-class experience, tracked in real-time."</p>
        </div>
        <Link href="/internships">
          <Button className="bg-primary hover:bg-primary/90 text-white rounded-xl h-12 px-8 font-bold shadow-lg shadow-primary/20">
            Explore Opportunities
          </Button>
        </Link>
      </div>

      <div className="flex flex-col lg:flex-row justify-between items-center gap-6">
        <div className="flex gap-2 overflow-x-auto pb-2 no-scrollbar w-full lg:w-auto">
          {statuses.map(s => (
            <Button 
              key={s} 
              variant={filter === s ? "default" : "outline"} 
              onClick={() => setFilter(s)}
              className={`rounded-full px-6 h-10 transition-all ${filter !== s && "border-white/5 bg-white/5"}`}
            >
              {s}
            </Button>
          ))}
        </div>
        <div className="relative w-full lg:w-80">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-muted-foreground" size={18} />
          <Input 
            placeholder="Search my applications..." 
            className="pl-12 bg-white/5 border-white/10 h-11 rounded-xl focus:border-primary/50 transition-all"
          />
        </div>
      </div>

      <div className="grid grid-cols-1 gap-6">
        {filteredApps?.map((app: Application, i: number) => {
          const internship = internshipQueries.find((q: any) => q.data?.id === app.internshipId)?.data as Internship | null;
          
          return (
            <motion.div
              key={app.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.1 }}
            >
              <Card className="glass-card border-white/5 hover:border-white/10 transition-all group overflow-hidden group">
                <div className="flex flex-col lg:flex-row">
                  <div className="p-8 flex-1 space-y-6">
                    <div className="flex justify-between items-start">
                      <div className="flex items-center gap-4">
                        <div className="w-14 h-14 rounded-2xl bg-white/5 border border-white/10 flex items-center justify-center p-2 group-hover:scale-105 transition-transform">
                          {internship?.companyLogo ? (
                             <img src={internship.companyLogo} className="w-10 h-10 object-contain" />
                          ) : (
                             <Building2 className="text-muted-foreground" size={28} />
                          )}
                        </div>
                        <div>
                           <div className="flex items-center gap-2 mb-1">
                              <Badge variant="outline" className={`rounded-md px-2 py-0.5 text-[9px] uppercase font-bold tracking-widest ${statusColors[app.status]}`}>
                                {app.status}
                              </Badge>
                              <span className="text-[10px] text-muted-foreground uppercase font-bold tracking-widest">#{app.id.slice(0, 8)}</span>
                           </div>
                           <h3 className="text-xl font-bold font-heading group-hover:text-primary transition-colors">{internship?.title || "Internship Role"}</h3>
                           <p className="text-sm font-medium text-muted-foreground">{internship?.companyName || "Company"}</p>
                        </div>
                      </div>
                      <Button variant="ghost" size="icon" className="text-muted-foreground rounded-xl"><MoreVertical size={20} /></Button>
                    </div>

                    <div className="grid grid-cols-2 md:grid-cols-4 gap-6 pt-2">
                       <div className="space-y-1">
                          <p className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest">Location</p>
                          <p className="text-sm font-medium flex items-center gap-1.5"><MapPin size={14} className="text-primary" /> {internship?.location || "Remote"}</p>
                       </div>
                       <div className="space-y-1">
                          <p className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest">Applied On</p>
                          <p className="text-sm font-medium flex items-center gap-1.5"><Calendar size={14} className="text-blue-500" /> {app.appliedAt?.toDate ? app.appliedAt.toDate().toLocaleDateString() : "Recent"}</p>
                       </div>
                       <div className="space-y-1">
                          <p className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest">Work Type</p>
                          <p className="text-sm font-medium flex items-center gap-1.5"><Briefcase size={14} className="text-accent" /> {internship?.type || "Full-time"}</p>
                       </div>
                       <div className="space-y-1">
                          <p className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest">Next Step</p>
                          <p className="text-sm font-medium flex items-center gap-1.5">
                            <Clock size={14} className="text-warning" />
                            {app.status === "Interview" && app.interviewScheduledAt
                              ? `Interview ${app.interviewScheduledAt?.toDate ? app.interviewScheduledAt.toDate().toLocaleString() : "scheduled"}`
                              : app.status === "Applied"
                                ? "Screening"
                                : "Awaiting Action"}
                          </p>
                       </div>
                    </div>
                  </div>

                  <div className="bg-white/2 lg:w-72 p-8 border-t lg:border-t-0 lg:border-l border-white/5 flex flex-col justify-center gap-6">
                    <div className="space-y-3">
                      <div className="flex justify-between items-end">
                        <p className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest">IRS Match</p>
                        <span className="text-2xl font-bold font-heading text-success">92%</span>
                      </div>
                      <div className="h-1.5 w-full bg-white/5 rounded-full overflow-hidden">
                        <div className="h-full bg-success w-[92%]" />
                      </div>
                    </div>
                    <div className="flex flex-col gap-2">
                      <Button className="w-full bg-white text-black hover:bg-white/90 font-bold rounded-xl h-12">
                        View details <ChevronRight size={18} className="ml-2" />
                      </Button>
                      {(app.status === "Applied" || app.status === "Under Review") && (
                        <Button
                          variant="outline"
                          className="w-full border-white/10 text-muted-foreground"
                          onClick={() => handleWithdraw(app.id)}
                          disabled={withdrawMutation.isPending}
                        >
                          Withdraw
                        </Button>
                      )}
                    </div>
                  </div>
                </div>
              </Card>
            </motion.div>
          );
        })}

        {(!filteredApps || filteredApps.length === 0) && (
          <div className="text-center py-32 rounded-[3rem] border border-dashed border-white/10 bg-white/2">
            <div className="w-20 h-20 rounded-full bg-white/5 flex items-center justify-center mx-auto mb-6">
              <AlertCircle size={40} className="text-muted-foreground" />
            </div>
            <h3 className="text-2xl font-bold mb-2">No applications found</h3>
            <p className="text-muted-foreground max-w-sm mx-auto mb-8 text-lg">You haven't made any applications in this category yet.</p>
            <Link href="/internships">
              <Button className="bg-primary hover:bg-primary/90 text-white rounded-xl h-14 px-10 font-bold shadow-2xl shadow-primary/20 text-lg">
                Find Internships
              </Button>
            </Link>
          </div>
        )}
      </div>
    </div>
  );
}
