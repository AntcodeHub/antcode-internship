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
  MapPin
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { useAppStore } from "@/store/use-app-store";
import { getApplicationsForStudent, getInternshipById } from "@/lib/firestore";
import { Application, Internship } from "@/types";
import { useQuery, useQueries } from "@tanstack/react-query";
import Link from "next/link";

const statusColors: Record<string, string> = {
  'Applied': 'bg-blue-500/10 text-blue-500 border-blue-500/20',
  'Under Review': 'bg-warning/10 text-warning border-warning/20',
  'Interview': 'bg-accent/10 text-accent border-accent/20',
  'Accepted': 'bg-success/10 text-success border-success/20',
  'Rejected': 'bg-danger/10 text-danger border-danger/20',
};

export default function ApplicationsPage() {
  const { user } = useAppStore();

  const { data: applications, isLoading: appsLoading } = useQuery({
    queryKey: ["applications", user?.id],
    queryFn: () => getApplicationsForStudent(user?.id as string),
    enabled: !!user?.id,
  });

  // Fetch internship details for each application
  const internshipQueries = useQueries({
    queries: (applications || []).map((app) => ({
      queryKey: ["internship", app.internshipId],
      queryFn: () => getInternshipById(app.internshipId),
    })),
  });

  const isLoading = appsLoading || internshipQueries.some(q => q.isLoading);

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
          <p className="text-muted-foreground text-lg">Manage and track your active internship applications.</p>
        </div>
        <Link href="/internships">
          <Button className="bg-primary hover:bg-primary/90 text-white rounded-xl h-12 px-8 font-bold shadow-lg shadow-primary/20">
            Explore Opportunities
          </Button>
        </Link>
      </div>

      <div className="relative max-w-md">
        <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-muted-foreground" size={18} />
        <Input 
          placeholder="Filter by company or role..." 
          className="pl-12 bg-white/5 border-white/10 h-12 rounded-xl focus:border-primary/50 transition-all"
        />
      </div>

      <div className="grid grid-cols-1 gap-6">
        {applications?.map((app, i) => {
          const internship = internshipQueries[i]?.data as Internship | null;
          
          return (
            <motion.div
              key={app.id}
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: i * 0.1 }}
            >
              <Card className="glass-card border-white/5 hover:border-white/10 transition-all group overflow-hidden">
                <div className="flex flex-col md:flex-row">
                  <div className="p-8 flex-1 space-y-4">
                    <div className="flex flex-wrap justify-between items-start gap-4">
                      <div className="space-y-1">
                        <div className="flex items-center gap-3">
                          <Badge variant="outline" className={`rounded-md px-2 py-0.5 text-[10px] uppercase font-bold tracking-widest ${statusColors[app.status]}`}>
                            {app.status}
                          </Badge>
                          <span className="text-xs text-muted-foreground flex items-center gap-1">
                            <Calendar size={12} /> Applied on {app.appliedAt?.toDate ? app.appliedAt.toDate().toLocaleDateString() : "Recent"}
                          </span>
                        </div>
                        <h3 className="text-2xl font-bold font-heading group-hover:text-primary transition-colors mt-2">
                          {internship?.title || "Internship Role"}
                        </h3>
                        <div className="flex items-center gap-2 text-muted-foreground">
                          <Building2 size={16} />
                          <span className="font-medium">{internship?.companyName || "Company"}</span>
                        </div>
                      </div>
                      
                      <div className="flex gap-2">
                        <Button variant="outline" size="sm" className="border-white/10 hover:bg-white/5 rounded-lg text-xs font-bold">
                          Withdraw
                        </Button>
                        <Button variant="secondary" size="sm" className="rounded-lg text-xs font-bold">
                          View Details
                        </Button>
                      </div>
                    </div>

                    <div className="flex flex-wrap gap-6 pt-2">
                      <div className="flex items-center gap-2 text-xs text-muted-foreground">
                        <Clock size={14} className="text-warning" />
                        <span>Status: {app.status === 'Applied' ? 'Under Review' : app.status}</span>
                      </div>
                      <div className="flex items-center gap-2 text-xs text-muted-foreground">
                        <MapPin size={14} className="text-blue-500" />
                        <span>{internship?.location || "Remote"}</span>
                      </div>
                      <div className="flex items-center gap-2 text-xs text-muted-foreground">
                        <Briefcase size={14} className="text-accent" />
                        <span>{internship?.type || "Full-time"}</span>
                      </div>
                    </div>
                  </div>

                  <div className="bg-white/2 md:w-64 p-8 border-t md:border-t-0 md:border-l border-white/5 flex flex-col justify-center">
                    <div className="space-y-3">
                      <p className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest">Readiness Match</p>
                      <div className="flex items-end gap-2">
                        <span className="text-3xl font-bold font-heading">92%</span>
                        <span className="text-xs text-success font-bold pb-1">Strong</span>
                      </div>
                      <div className="h-1.5 w-full bg-white/5 rounded-full overflow-hidden">
                        <div className="h-full bg-success w-[92%]" />
                      </div>
                    </div>
                  </div>
                </div>
              </Card>
            </motion.div>
          );
        })}

        {(!applications || applications.length === 0) && (
          <div className="text-center py-20 rounded-3xl border border-dashed border-white/10 bg-white/2">
            <div className="w-16 h-16 rounded-full bg-white/5 flex items-center justify-center mx-auto mb-6">
              <AlertCircle size={32} className="text-muted-foreground" />
            </div>
            <h3 className="text-xl font-bold mb-2">No applications yet</h3>
            <p className="text-muted-foreground max-w-xs mx-auto mb-8">Your application journey starts here. Explore internships that match your Skill Passport.</p>
            <Link href="/internships">
              <Button className="bg-primary hover:bg-primary/90 text-white rounded-xl h-12 px-8 font-bold shadow-xl shadow-primary/20">
                Find Internships
              </Button>
            </Link>
          </div>
        )}
      </div>
    </div>
  );
}
