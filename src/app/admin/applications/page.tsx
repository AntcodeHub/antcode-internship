"use client";

import { useState, useMemo } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import {
  Search,
  Eye,
  Trash2,
  ChevronLeft,
  ChevronRight,
  AlertOctagon,
  Shield,
  Scale,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent } from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { cn } from "@/lib/utils";
import { toast } from "sonner";
import { getApplications } from "@/lib/firestore";
import { adminFetch } from "@/lib/admin-fetch";
import { Application, ApplicationStatus } from "@/types";
import { detectSpamApplications, computeApplicationPipeline } from "@/lib/admin-stats";
import { StatCard } from "@/components/admin/stat-card";
import { FileText, AlertTriangle } from "lucide-react";

const STATUSES: ApplicationStatus[] = [
  "Applied",
  "Under Review",
  "Interview",
  "Accepted",
  "Rejected",
];

export default function ApplicationsManagement() {
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [spamOnly, setSpamOnly] = useState(false);
  const [selected, setSelected] = useState<Application | null>(null);
  const [isViewOpen, setIsViewOpen] = useState(false);
  const [overrideStatus, setOverrideStatus] = useState<ApplicationStatus>("Under Review");
  const [overrideReason, setOverrideReason] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 12;

  const queryClient = useQueryClient();

  const { data: applications = [], isLoading } = useQuery({
    queryKey: ["admin-applications"],
    queryFn: getApplications,
  });

  const spamIds = useMemo(() => detectSpamApplications(applications), [applications]);
  const pipeline = useMemo(() => computeApplicationPipeline(applications), [applications]);

  const patchMutation = useMutation({
    mutationFn: async ({ id, data }: { id: string; data: Record<string, unknown> }) => {
      const res = await adminFetch(`/api/admin/applications/${id}`, {
        method: "PATCH",
        body: JSON.stringify(data),
      });
      if (!res.ok) {
        const err = await res.json();
        throw new Error(err.message || "Update failed");
      }
    },
    onSuccess: () => {
      toast.success("Application updated");
      queryClient.invalidateQueries({ queryKey: ["admin-applications"] });
      setIsViewOpen(false);
    },
    onError: (e: Error) => toast.error(e.message),
  });

  const deleteMutation = useMutation({
    mutationFn: async (id: string) => {
      const res = await adminFetch(`/api/admin/applications/${id}`, { method: "DELETE" });
      if (!res.ok) throw new Error("Delete failed");
    },
    onSuccess: () => {
      toast.success("Application removed");
      queryClient.invalidateQueries({ queryKey: ["admin-applications"] });
    },
  });

  const filtered = applications.filter((app) => {
    const q = searchQuery.toLowerCase();
    const matchesSearch =
      app.internshipId?.toLowerCase().includes(q) ||
      app.studentId?.toLowerCase().includes(q) ||
      app.companyId?.toLowerCase().includes(q);
    const matchesStatus = statusFilter === "all" || app.status === statusFilter;
    const isSpam = spamIds.has(app.id) || app.isSpam;
    const matchesSpam = !spamOnly || isSpam;
    return matchesSearch && matchesStatus && matchesSpam;
  });

  const totalPages = Math.max(1, Math.ceil(filtered.length / itemsPerPage));
  const paginated = filtered.slice((currentPage - 1) * itemsPerPage, currentPage * itemsPerPage);

  const getStatusColor = (status: string) => {
    switch (status) {
      case "Accepted":
        return "bg-green-500/20 text-green-500";
      case "Rejected":
        return "bg-red-500/20 text-red-500";
      case "Interview":
        return "bg-blue-500/20 text-blue-500";
      case "Under Review":
        return "bg-yellow-500/20 text-yellow-500";
      default:
        return "bg-gray-500/20 text-gray-500";
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-white">Applications Control</h1>
        <p className="text-muted-foreground">
          Platform-wide applications, spam detection, disputes, and emergency overrides
        </p>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard title="Total applications" value={applications.length} icon={FileText} />
        <StatCard
          title="Suspected spam"
          value={pipeline.spamCount}
          icon={AlertTriangle}
          color="bg-orange-500/20 text-orange-500"
        />
        <StatCard
          title="Open disputes"
          value={pipeline.openDisputes}
          icon={Scale}
          color="bg-blue-500/20 text-blue-500"
        />
        <StatCard
          title="Accepted"
          value={pipeline.stages.find((s) => s.status === "Accepted")?.count ?? 0}
          icon={Shield}
          color="bg-green-500/20 text-green-500"
        />
      </div>

      <Card className="glass-card border-white/5">
        <CardContent className="p-6">
          <p className="text-sm text-muted-foreground mb-3">Pipeline health</p>
          <div className="flex flex-wrap gap-3">
            {pipeline.stages.map((stage) => (
              <div key={stage.status} className="px-4 py-2 rounded-lg bg-white/5">
                <span className="text-white font-medium">{stage.count}</span>
                <span className="text-muted-foreground text-sm ml-2">{stage.status}</span>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      <Card className="glass-card border-white/5">
        <CardContent className="p-6 space-y-4">
          <div className="flex flex-col sm:flex-row gap-3">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Search student, company, internship IDs..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-10 bg-white/5 border-white/10 text-white"
              />
            </div>
            <Button
              variant={spamOnly ? "default" : "outline"}
              onClick={() => setSpamOnly(!spamOnly)}
              className={spamOnly ? "bg-orange-600" : "border-white/10"}
            >
              <AlertOctagon className="h-4 w-4 mr-2" />
              Spam only
            </Button>
          </div>
          <div className="flex flex-wrap gap-2">
            <Button size="sm" variant={statusFilter === "all" ? "default" : "outline"} onClick={() => setStatusFilter("all")}>
              All
            </Button>
            {STATUSES.map((s) => (
              <Button
                key={s}
                size="sm"
                variant={statusFilter === s ? "default" : "outline"}
                onClick={() => setStatusFilter(s)}
              >
                {s}
              </Button>
            ))}
          </div>
        </CardContent>
      </Card>

      <Card className="glass-card border-white/5">
        <CardContent className="p-6">
          {isLoading ? (
            <div className="flex justify-center py-12">
              <div className="animate-spin h-8 w-8 border-b-2 border-primary rounded-full" />
            </div>
          ) : (
            <>
              <Table>
                <TableHeader>
                  <TableRow className="border-white/10">
                    <TableHead className="text-muted-foreground">Student</TableHead>
                    <TableHead className="text-muted-foreground">Internship</TableHead>
                    <TableHead className="text-muted-foreground">Status</TableHead>
                    <TableHead className="text-muted-foreground">Flags</TableHead>
                    <TableHead className="text-muted-foreground">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {paginated.map((app) => {
                    const isSpam = spamIds.has(app.id) || app.isSpam;
                    return (
                      <TableRow key={app.id} className="border-white/5">
                        <TableCell className="text-white text-xs font-mono">{app.studentId.slice(0, 10)}…</TableCell>
                        <TableCell className="text-muted-foreground text-xs font-mono">{app.internshipId.slice(0, 10)}…</TableCell>
                        <TableCell>
                          <span className={cn("px-2 py-1 rounded-full text-xs", getStatusColor(app.status))}>
                            {app.status}
                            {app.adminOverride && " *"}
                          </span>
                        </TableCell>
                        <TableCell>
                          <div className="flex gap-1">
                            {isSpam && <span className="text-xs text-orange-500">spam</span>}
                            {app.disputeStatus === "open" && <span className="text-xs text-blue-400">dispute</span>}
                          </div>
                        </TableCell>
                        <TableCell>
                          <div className="flex gap-1">
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => {
                                setSelected(app);
                                setOverrideStatus(app.status);
                                setIsViewOpen(true);
                              }}
                            >
                              <Eye className="h-4 w-4" />
                            </Button>
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => patchMutation.mutate({ id: app.id, data: { isSpam: true } })}
                            >
                              <AlertOctagon className="h-4 w-4 text-orange-500" />
                            </Button>
                            <Button
                              variant="ghost"
                              size="sm"
                              className="text-destructive"
                              onClick={() => {
                                if (confirm("Delete application?")) deleteMutation.mutate(app.id);
                              }}
                            >
                              <Trash2 className="h-4 w-4" />
                            </Button>
                          </div>
                        </TableCell>
                      </TableRow>
                    );
                  })}
                </TableBody>
              </Table>
              <div className="flex justify-between mt-4 text-sm text-muted-foreground">
                <span>{filtered.length} results</span>
                <div className="flex gap-2">
                  <Button size="sm" variant="outline" disabled={currentPage === 1} onClick={() => setCurrentPage((p) => p - 1)}>
                    <ChevronLeft className="h-4 w-4" />
                  </Button>
                  <Button size="sm" variant="outline" disabled={currentPage === totalPages} onClick={() => setCurrentPage((p) => p + 1)}>
                    <ChevronRight className="h-4 w-4" />
                  </Button>
                </div>
              </div>
            </>
          )}
        </CardContent>
      </Card>

      <Dialog open={isViewOpen} onOpenChange={setIsViewOpen}>
        <DialogContent className="bg-[#13131A] border-white/10 text-white max-w-md">
          <DialogHeader>
            <DialogTitle>Application control</DialogTitle>
          </DialogHeader>
          {selected && (
            <div className="space-y-4">
              <p className="text-sm text-muted-foreground font-mono">ID: {selected.id}</p>
              <div>
                <Label>Override status (emergency)</Label>
                <div className="grid grid-cols-2 gap-2 mt-2">
                  {STATUSES.map((s) => (
                    <Button
                      key={s}
                      size="sm"
                      variant={overrideStatus === s ? "default" : "outline"}
                      onClick={() => setOverrideStatus(s)}
                    >
                      {s}
                    </Button>
                  ))}
                </div>
              </div>
              <div>
                <Label>Override reason</Label>
                <Textarea
                  value={overrideReason}
                  onChange={(e) => setOverrideReason(e.target.value)}
                  className="bg-white/5 border-white/10 mt-1"
                  placeholder="Dispute resolution notes..."
                />
              </div>
              <Button
                className="w-full bg-primary"
                onClick={() =>
                  patchMutation.mutate({
                    id: selected.id,
                    data: {
                      status: overrideStatus,
                      adminOverrideReason: overrideReason || "Admin override",
                    },
                  })
                }
              >
                Apply override
              </Button>
              <Button
                variant="outline"
                className="w-full border-white/10"
                onClick={() =>
                  patchMutation.mutate({
                    id: selected.id,
                    data: {
                      disputeStatus: selected.disputeStatus === "open" ? "resolved" : "open",
                      disputeNotes: overrideReason,
                    },
                  })
                }
              >
                <Scale className="h-4 w-4 mr-2" />
                {selected.disputeStatus === "open" ? "Resolve dispute" : "Open dispute"}
              </Button>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
