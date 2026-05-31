"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import {
  Kanban,
  Loader2,
  Calendar,
  User,
} from "lucide-react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import {
  getApplicationsForCompany,
  getInternshipById,
  getStudentProfile,
  updateApplicationStatus,
} from "@/lib/firestore";
import { useAppStore } from "@/store/use-app-store";
import type { Application, ApplicationStatus } from "@/types";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import ScheduleInterviewDialog from "@/components/company/ScheduleInterviewDialog";
import { getStudentIrs } from "@/lib/talent-filters";
import { toast } from "sonner";

const PIPELINE: ApplicationStatus[] = [
  "Applied",
  "Under Review",
  "Interview",
  "Accepted",
  "Rejected",
];

const columnColors: Record<ApplicationStatus, string> = {
  Applied: "border-blue-500/30 bg-blue-500/5",
  "Under Review": "border-warning/30 bg-warning/5",
  Interview: "border-accent/30 bg-accent/5",
  Accepted: "border-success/30 bg-success/5",
  Rejected: "border-danger/30 bg-danger/5",
};

function formatDate(value: unknown): string {
  if (value && typeof value === "object" && "toDate" in value) {
    return (value as { toDate: () => Date }).toDate().toLocaleString();
  }
  return "—";
}

export default function CompanyATSPage() {
  const { user } = useAppStore();
  const queryClient = useQueryClient();
  const [scheduleTarget, setScheduleTarget] = useState<{
    applicationId: string;
    candidateName: string;
  } | null>(null);

  const companyId = user?.id ?? "";

  const { data: applications, isLoading } = useQuery({
    queryKey: ["company-applications", companyId],
    queryFn: () => getApplicationsForCompany(companyId),
    enabled: !!companyId && user?.role === "company",
  });

  const statusMutation = useMutation({
    mutationFn: ({
      applicationId,
      status,
    }: {
      applicationId: string;
      status: ApplicationStatus;
    }) => updateApplicationStatus(applicationId, status),
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: ["company-applications", companyId],
      });
      toast.success("Pipeline updated");
    },
    onError: (err: Error) => toast.error(err.message),
  });

  const grouped = useMemo(() => {
    const map: Record<ApplicationStatus, Application[]> = {
      Applied: [],
      "Under Review": [],
      Interview: [],
      Accepted: [],
      Rejected: [],
    };
    for (const app of applications ?? []) {
      const status = PIPELINE.includes(app.status) ? app.status : "Applied";
      map[status].push(app);
    }
    return map;
  }, [applications]);

  if (user?.role !== "company") {
    return (
      <div className="text-center py-20 text-muted-foreground">
        ATS is available for company accounts.
        <Link href="/dashboard" className="block text-primary font-bold mt-2">
          Go back
        </Link>
      </div>
    );
  }

  return (
    <div className="space-y-10 max-w-[1600px] mx-auto">
      <div>
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-primary/10 text-primary text-xs font-bold border border-primary/20 mb-4">
          <Kanban size={14} /> APPLICANT TRACKING
        </div>
        <h1 className="text-4xl font-bold font-heading tracking-tight">ATS Pipeline</h1>
        <p className="text-muted-foreground text-lg mt-2">
          Move candidates through hiring stages and schedule interviews.
        </p>
      </div>

      {isLoading ? (
        <div className="flex justify-center py-20">
          <Loader2 className="w-8 h-8 animate-spin text-primary" />
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-3 xl:grid-cols-5 gap-4 overflow-x-auto pb-4">
          {PIPELINE.map((status) => (
            <div key={status} className="min-w-[240px]">
              <Card className={`glass-card border ${columnColors[status]} h-full`}>
                <CardHeader className="pb-3">
                  <CardTitle className="text-sm font-bold flex justify-between items-center">
                    {status}
                    <Badge variant="secondary" className="rounded-md">
                      {grouped[status].length}
                    </Badge>
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-3 max-h-[70vh] overflow-y-auto">
                  {grouped[status].map((app) => (
                    <ATSCard
                      key={app.id}
                      application={app}
                      onStatusChange={(next) =>
                        statusMutation.mutate({
                          applicationId: app.id,
                          status: next,
                        })
                      }
                      onSchedule={(name) =>
                        setScheduleTarget({
                          applicationId: app.id,
                          candidateName: name,
                        })
                      }
                    />
                  ))}
                  {!grouped[status].length && (
                    <p className="text-xs text-muted-foreground text-center py-6">
                      No candidates
                    </p>
                  )}
                </CardContent>
              </Card>
            </div>
          ))}
        </div>
      )}

      {scheduleTarget && (
        <ScheduleInterviewDialog
          open={!!scheduleTarget}
          onOpenChange={(open) => !open && setScheduleTarget(null)}
          applicationId={scheduleTarget.applicationId}
          candidateName={scheduleTarget.candidateName}
          onScheduled={() =>
            queryClient.invalidateQueries({
              queryKey: ["company-applications", companyId],
            })
          }
        />
      )}
    </div>
  );
}

function ATSCard({
  application,
  onStatusChange,
  onSchedule,
}: {
  application: Application;
  onStatusChange: (status: ApplicationStatus) => void;
  onSchedule: (name: string) => void;
}) {
  const { data: student } = useQuery({
    queryKey: ["student-profile", application.studentId],
    queryFn: () => getStudentProfile(application.studentId),
  });

  const { data: internship } = useQuery({
    queryKey: ["internship", application.internshipId],
    queryFn: () => getInternshipById(application.internshipId),
  });

  const irs = student ? getStudentIrs(student) : null;
  const name = student?.fullName ?? "Candidate";

  return (
    <div className="p-4 rounded-xl bg-background/80 border border-white/10 space-y-3">
      <div className="flex items-center gap-2">
        <div className="w-8 h-8 rounded-full bg-primary/20 flex items-center justify-center text-primary font-bold text-sm">
          {name[0]}
        </div>
        <div className="min-w-0">
          <p className="font-bold text-sm truncate">{name}</p>
          <p className="text-[10px] text-muted-foreground truncate">
            {internship?.title ?? "Role"}
          </p>
        </div>
      </div>

      {irs !== null && (
        <p className="text-xs">
          <span className="text-muted-foreground">IRS </span>
          <span className="font-bold text-primary">{irs}%</span>
        </p>
      )}

      {application.interviewScheduledAt && (
        <p className="text-[10px] text-accent flex items-center gap-1">
          <Calendar size={12} />
          {formatDate(application.interviewScheduledAt)}
        </p>
      )}

      <Select
        value={application.status}
        onValueChange={(v) => v && onStatusChange(v as ApplicationStatus)}
      >
        <SelectTrigger className="h-8 text-xs bg-white/5 border-white/10 rounded-lg">
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          {PIPELINE.map((s) => (
            <SelectItem key={s} value={s}>
              {s}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>

      <div className="flex gap-2">
        <Button
          size="sm"
          variant="outline"
          className="flex-1 text-xs rounded-lg h-8"
          onClick={() => onSchedule(name)}
        >
          <Calendar size={12} className="mr-1" /> Schedule
        </Button>
        {student?.username && (
          <Link
            href={`/u/${student.username}`}
            target="_blank"
            className="flex items-center justify-center w-8 h-8 rounded-lg border border-white/10 hover:bg-white/5"
          >
            <User size={14} />
          </Link>
        )}
      </div>
    </div>
  );
}
