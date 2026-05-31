"use client";

import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import {
  Search,
  Eye,
  CheckCircle2,
  XCircle,
  Trash2,
  ChevronLeft,
  ChevronRight,
  Star,
  StarOff,
  Pencil,
  AlertTriangle,
  BarChart3,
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
import { getInternships, getApplications } from "@/lib/firestore";
import { adminFetch } from "@/lib/admin-fetch";
import { Internship, InternshipStatus } from "@/types";
import { computeInternshipPerformance } from "@/lib/admin-stats";
import { StatCard } from "@/components/admin/stat-card";
import { Clock, CheckCircle } from "lucide-react";

export default function InternshipsManagement() {
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<InternshipStatus | "all">("all");
  const [selectedInternship, setSelectedInternship] = useState<Internship | null>(null);
  const [isViewOpen, setIsViewOpen] = useState(false);
  const [isEditOpen, setIsEditOpen] = useState(false);
  const [isRejectOpen, setIsRejectOpen] = useState(false);
  const [rejectReason, setRejectReason] = useState("");
  const [editForm, setEditForm] = useState<Partial<Internship>>({});
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 10;

  const queryClient = useQueryClient();

  const { data: internships = [], isLoading } = useQuery({
    queryKey: ["admin-internships"],
    queryFn: getInternships,
  });

  const { data: applications = [] } = useQuery({
    queryKey: ["admin-applications-for-internships"],
    queryFn: getApplications,
  });

  const patchMutation = useMutation({
    mutationFn: async ({ id, data }: { id: string; data: Record<string, unknown> }) => {
      const res = await adminFetch(`/api/admin/internships/${id}`, {
        method: "PATCH",
        body: JSON.stringify(data),
      });
      if (!res.ok) {
        const err = await res.json();
        throw new Error(err.message || "Update failed");
      }
    },
    onSuccess: () => {
      toast.success("Internship updated");
      queryClient.invalidateQueries({ queryKey: ["admin-internships"] });
      setIsViewOpen(false);
      setIsEditOpen(false);
      setIsRejectOpen(false);
    },
    onError: (e: Error) => toast.error(e.message),
  });

  const deleteMutation = useMutation({
    mutationFn: async (id: string) => {
      const res = await adminFetch(`/api/admin/internships/${id}`, { method: "DELETE" });
      if (!res.ok) {
        const err = await res.json();
        throw new Error(err.message || "Delete failed");
      }
    },
    onSuccess: () => {
      toast.success("Internship removed");
      queryClient.invalidateQueries({ queryKey: ["admin-internships"] });
    },
    onError: (e: Error) => toast.error(e.message),
  });

  const filtered = internships.filter((i: Internship) => {
    const q = searchQuery.toLowerCase();
    const matchesSearch =
      i.title?.toLowerCase().includes(q) ||
      i.companyName?.toLowerCase().includes(q) ||
      i.location?.toLowerCase().includes(q);
    const matchesStatus = statusFilter === "all" || i.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  const totalPages = Math.max(1, Math.ceil(filtered.length / itemsPerPage));
  const paginated = filtered.slice((currentPage - 1) * itemsPerPage, currentPage * itemsPerPage);

  const stats = {
    pending: internships.filter((i: Internship) => i.status === "pending" || !i.status).length,
    approved: internships.filter((i: Internship) => i.status === "approved").length,
    featured: internships.filter((i: Internship) => i.featured).length,
    fraud: internships.filter((i: Internship) => i.flaggedAsFraud).length,
  };

  const openView = (internship: Internship) => {
    setSelectedInternship(internship);
    setIsViewOpen(true);
  };

  const openEdit = (internship: Internship) => {
    setSelectedInternship(internship);
    setEditForm({
      title: internship.title,
      description: internship.description,
      location: internship.location,
      type: internship.type,
      stipend: internship.stipend,
      requirements: internship.requirements,
      adminNotes: internship.adminNotes,
    });
    setIsEditOpen(true);
  };

  const getStatusColor = (status?: string) => {
    switch (status) {
      case "approved":
        return "bg-green-500/20 text-green-500";
      case "rejected":
        return "bg-red-500/20 text-red-500";
      case "closed":
        return "bg-gray-500/20 text-gray-500";
      default:
        return "bg-yellow-500/20 text-yellow-500";
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-white">Internship Management</h1>
        <p className="text-muted-foreground">
          Approve, feature, edit, and monitor all internship postings
        </p>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard title="Pending approval" value={stats.pending} icon={Clock} color="bg-yellow-500/20 text-yellow-500" />
        <StatCard title="Live (approved)" value={stats.approved} icon={CheckCircle} color="bg-green-500/20 text-green-500" />
        <StatCard title="Featured" value={stats.featured} icon={Star} color="bg-purple-500/20 text-purple-500" />
        <StatCard title="Flagged fraud" value={stats.fraud} icon={AlertTriangle} color="bg-red-500/20 text-red-500" />
      </div>

      <Card className="glass-card border-white/5">
        <CardContent className="p-6 space-y-4">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground h-4 w-4" />
            <Input
              placeholder="Search title, company, location..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-10 bg-white/5 border-white/10 text-white"
            />
          </div>
          <div className="flex flex-wrap gap-2">
            {(["all", "pending", "approved", "rejected", "closed"] as const).map((s) => (
              <Button
                key={s}
                size="sm"
                variant={statusFilter === s ? "default" : "outline"}
                onClick={() => setStatusFilter(s)}
                className={statusFilter === s ? "bg-primary" : "border-white/10"}
              >
                {s.charAt(0).toUpperCase() + s.slice(1)}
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
          ) : paginated.length === 0 ? (
            <p className="text-center py-12 text-muted-foreground">No internships found</p>
          ) : (
            <>
              <Table>
                <TableHeader>
                  <TableRow className="border-white/10">
                    <TableHead className="text-muted-foreground">Title</TableHead>
                    <TableHead className="text-muted-foreground">Company</TableHead>
                    <TableHead className="text-muted-foreground">Apps</TableHead>
                    <TableHead className="text-muted-foreground">Accept %</TableHead>
                    <TableHead className="text-muted-foreground">Status</TableHead>
                    <TableHead className="text-muted-foreground">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {paginated.map((internship: Internship) => {
                    const perf = computeInternshipPerformance(internship.id, applications);
                    return (
                      <TableRow key={internship.id} className="border-white/5">
                        <TableCell className="text-white font-medium">
                          <div className="flex items-center gap-2">
                            {internship.featured && <Star className="h-4 w-4 text-yellow-500 fill-yellow-500" />}
                            {internship.flaggedAsFraud && <AlertTriangle className="h-4 w-4 text-red-500" />}
                            {internship.title}
                          </div>
                        </TableCell>
                        <TableCell className="text-muted-foreground">{internship.companyName}</TableCell>
                        <TableCell className="text-white">{perf.applicationsCount}</TableCell>
                        <TableCell className="text-white">{perf.acceptanceRate}%</TableCell>
                        <TableCell>
                          <span className={cn("px-2 py-1 rounded-full text-xs font-medium", getStatusColor(internship.status))}>
                            {internship.status || "pending"}
                          </span>
                        </TableCell>
                        <TableCell>
                          <div className="flex gap-1">
                            <Button variant="ghost" size="sm" onClick={() => openView(internship)}>
                              <Eye className="h-4 w-4" />
                            </Button>
                            <Button variant="ghost" size="sm" onClick={() => openEdit(internship)}>
                              <Pencil className="h-4 w-4" />
                            </Button>
                            {internship.status === "pending" && (
                              <>
                                <Button
                                  variant="ghost"
                                  size="sm"
                                  className="text-green-500"
                                  onClick={() => patchMutation.mutate({ id: internship.id, data: { status: "approved" } })}
                                >
                                  <CheckCircle2 className="h-4 w-4" />
                                </Button>
                                <Button
                                  variant="ghost"
                                  size="sm"
                                  className="text-red-500"
                                  onClick={() => {
                                    setSelectedInternship(internship);
                                    setIsRejectOpen(true);
                                  }}
                                >
                                  <XCircle className="h-4 w-4" />
                                </Button>
                              </>
                            )}
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() =>
                                patchMutation.mutate({
                                  id: internship.id,
                                  data: { featured: !internship.featured },
                                })
                              }
                            >
                              {internship.featured ? <StarOff className="h-4 w-4" /> : <Star className="h-4 w-4" />}
                            </Button>
                            <Button
                              variant="ghost"
                              size="sm"
                              className="text-destructive"
                              onClick={() => {
                                if (confirm("Remove this fraudulent posting?")) {
                                  patchMutation.mutate({
                                    id: internship.id,
                                    data: { flaggedAsFraud: true, status: "closed" },
                                  });
                                }
                              }}
                            >
                              <AlertTriangle className="h-4 w-4" />
                            </Button>
                            <Button
                              variant="ghost"
                              size="sm"
                              className="text-destructive"
                              onClick={() => {
                                if (confirm("Permanently delete?")) deleteMutation.mutate(internship.id);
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

              <div className="flex justify-between mt-6 text-sm text-muted-foreground">
                <span>
                  {filtered.length} internships · Page {currentPage}/{totalPages}
                </span>
                <div className="flex gap-2">
                  <Button variant="outline" size="sm" disabled={currentPage === 1} onClick={() => setCurrentPage((p) => p - 1)}>
                    <ChevronLeft className="h-4 w-4" />
                  </Button>
                  <Button variant="outline" size="sm" disabled={currentPage === totalPages} onClick={() => setCurrentPage((p) => p + 1)}>
                    <ChevronRight className="h-4 w-4" />
                  </Button>
                </div>
              </div>
            </>
          )}
        </CardContent>
      </Card>

      <Dialog open={isViewOpen} onOpenChange={setIsViewOpen}>
        <DialogContent className="bg-[#13131A] border-white/10 text-white max-w-3xl max-h-[85vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Internship details</DialogTitle>
          </DialogHeader>
          {selectedInternship && (
            <div className="space-y-4">
              {(() => {
                const perf = computeInternshipPerformance(selectedInternship.id, applications);
                return (
                  <div className="grid grid-cols-3 gap-3">
                    <div className="p-3 rounded-lg bg-white/5">
                      <p className="text-xs text-muted-foreground">Applications</p>
                      <p className="text-xl font-bold">{perf.applicationsCount}</p>
                    </div>
                    <div className="p-3 rounded-lg bg-white/5">
                      <p className="text-xs text-muted-foreground">Acceptance rate</p>
                      <p className="text-xl font-bold">{perf.acceptanceRate}%</p>
                    </div>
                    <div className="p-3 rounded-lg bg-white/5">
                      <p className="text-xs text-muted-foreground">Engagement</p>
                      <p className="text-xl font-bold flex items-center gap-1">
                        <BarChart3 className="h-4 w-4" /> {perf.engagementScore}%
                      </p>
                    </div>
                  </div>
                );
              })()}
              <p className="text-white">{selectedInternship.description}</p>
              {selectedInternship.rejectionReason && (
                <p className="text-red-400 text-sm">Rejection: {selectedInternship.rejectionReason}</p>
              )}
            </div>
          )}
        </DialogContent>
      </Dialog>

      <Dialog open={isEditOpen} onOpenChange={setIsEditOpen}>
        <DialogContent className="bg-[#13131A] border-white/10 text-white max-w-lg">
          <DialogHeader>
            <DialogTitle>Admin edit (override)</DialogTitle>
          </DialogHeader>
          <div className="space-y-3">
            <div>
              <Label>Title</Label>
              <Input
                value={editForm.title || ""}
                onChange={(e) => setEditForm({ ...editForm, title: e.target.value })}
                className="bg-white/5 border-white/10 mt-1"
              />
            </div>
            <div>
              <Label>Description</Label>
              <Textarea
                value={editForm.description || ""}
                onChange={(e) => setEditForm({ ...editForm, description: e.target.value })}
                rows={4}
                className="bg-white/5 border-white/10 mt-1"
              />
            </div>
            <div>
              <Label>Admin notes</Label>
              <Textarea
                value={editForm.adminNotes || ""}
                onChange={(e) => setEditForm({ ...editForm, adminNotes: e.target.value })}
                rows={2}
                className="bg-white/5 border-white/10 mt-1"
              />
            </div>
            <Button
              className="w-full bg-primary"
              onClick={() =>
                selectedInternship &&
                patchMutation.mutate({ id: selectedInternship.id, data: editForm })
              }
            >
              Save changes
            </Button>
          </div>
        </DialogContent>
      </Dialog>

      <Dialog open={isRejectOpen} onOpenChange={setIsRejectOpen}>
        <DialogContent className="bg-[#13131A] border-white/10 text-white">
          <DialogHeader>
            <DialogTitle>Reject internship</DialogTitle>
          </DialogHeader>
          <div className="space-y-3">
            <Label>Reason (shown internally / to company)</Label>
            <Textarea
              value={rejectReason}
              onChange={(e) => setRejectReason(e.target.value)}
              placeholder="Does not meet platform guidelines..."
              className="bg-white/5 border-white/10"
            />
            <Button
              variant="destructive"
              className="w-full"
              onClick={() =>
                selectedInternship &&
                patchMutation.mutate({
                  id: selectedInternship.id,
                  data: { status: "rejected", rejectionReason: rejectReason },
                })
              }
            >
              Reject posting
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
