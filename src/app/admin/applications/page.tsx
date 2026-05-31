"use client";

import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { 
  FileText, 
  Search, 
  Eye, 
  Trash2,
  ChevronLeft,
  ChevronRight
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { 
  Table, 
  TableBody, 
  TableCell, 
  TableHead, 
  TableHeader, 
  TableRow 
} from "@/components/ui/table";
import { 
  Dialog, 
  DialogContent, 
  DialogHeader, 
  DialogTitle 
} from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { cn } from "@/lib/utils";
import { toast } from "sonner";
import { getApplications, deleteApplication } from "@/lib/firestore";
import { Application } from "@/types";

export default function ApplicationsManagement() {
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [selectedApplication, setSelectedApplication] = useState<Application | null>(null);
  const [isViewDialogOpen, setIsViewDialogOpen] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 10;

  const queryClient = useQueryClient();

  // Fetch all applications
  const { data: applications = [], isLoading } = useQuery({
    queryKey: ["admin-applications"],
    queryFn: getApplications,
  });

  // Filter applications based on search and status
  const filteredApplications = applications.filter(application => {
    const matchesSearch = 
      application.internshipId?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      application.companyId?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      application.studentId?.toLowerCase().includes(searchQuery.toLowerCase());
    
    const matchesStatus = statusFilter === 'all' || application.status === statusFilter;
    
    return matchesSearch && matchesStatus;
  });

  // Pagination
  const totalPages = Math.ceil(filteredApplications.length / itemsPerPage);
  const paginatedApplications = filteredApplications.slice(
    (currentPage - 1) * itemsPerPage,
    currentPage * itemsPerPage
  );

  // Delete application mutation
  const deleteMutation = useMutation({
    mutationFn: (applicationId: string) => deleteApplication(applicationId),
    onSuccess: () => {
      toast.success("Application deleted successfully");
      queryClient.invalidateQueries({ queryKey: ["admin-applications"] });
    },
    onError: () => {
      toast.error("Failed to delete application");
    },
  });

  const handleDelete = (applicationId: string) => {
    if (confirm("Are you sure you want to delete this application?")) {
      deleteMutation.mutate(applicationId);
    }
  };

  const handleView = (application: Application) => {
    setSelectedApplication(application);
    setIsViewDialogOpen(true);
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'Accepted':
        return 'bg-green-500/20 text-green-500';
      case 'Rejected':
        return 'bg-red-500/20 text-red-500';
      case 'Interview':
        return 'bg-blue-500/20 text-blue-500';
      case 'Under Review':
        return 'bg-yellow-500/20 text-yellow-500';
      default:
        return 'bg-gray-500/20 text-gray-500';
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-2xl font-bold text-white">Applications</h1>
          <p className="text-muted-foreground">View and manage all internship applications</p>
        </div>
      </div>

      {/* Search and Filter */}
      <Card className="glass-card border-white/5">
        <CardContent className="p-6">
          <div className="flex flex-col sm:flex-row gap-4">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground h-4 w-4" />
              <Input
                placeholder="Search by internship, company, or student ID..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-10 bg-white/5 border-white/10 text-white placeholder:text-muted-foreground"
              />
            </div>
            <div className="flex gap-2">
              <Button
                variant={statusFilter === 'all' ? 'default' : 'outline'}
                onClick={() => setStatusFilter('all')}
                className={statusFilter === 'all' ? 'bg-primary' : 'border-white/10 hover:bg-white/5'}
              >
                All
              </Button>
              <Button
                variant={statusFilter === 'Applied' ? 'default' : 'outline'}
                onClick={() => setStatusFilter('Applied')}
                className={statusFilter === 'Applied' ? 'bg-primary' : 'border-white/10 hover:bg-white/5'}
              >
                Applied
              </Button>
              <Button
                variant={statusFilter === 'Under Review' ? 'default' : 'outline'}
                onClick={() => setStatusFilter('Under Review')}
                className={statusFilter === 'Under Review' ? 'bg-primary' : 'border-white/10 hover:bg-white/5'}
              >
                Under Review
              </Button>
              <Button
                variant={statusFilter === 'Interview' ? 'default' : 'outline'}
                onClick={() => setStatusFilter('Interview')}
                className={statusFilter === 'Interview' ? 'bg-primary' : 'border-white/10 hover:bg-white/5'}
              >
                Interview
              </Button>
              <Button
                variant={statusFilter === 'Accepted' ? 'default' : 'outline'}
                onClick={() => setStatusFilter('Accepted')}
                className={statusFilter === 'Accepted' ? 'bg-primary' : 'border-white/10 hover:bg-white/5'}
              >
                Accepted
              </Button>
              <Button
                variant={statusFilter === 'Rejected' ? 'default' : 'outline'}
                onClick={() => setStatusFilter('Rejected')}
                className={statusFilter === 'Rejected' ? 'bg-primary' : 'border-white/10 hover:bg-white/5'}
              >
                Rejected
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Applications Table */}
      <Card className="glass-card border-white/5">
        <CardContent className="p-6">
          {isLoading ? (
            <div className="flex items-center justify-center py-12">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
            </div>
          ) : paginatedApplications.length === 0 ? (
            <div className="text-center py-12 text-muted-foreground">
              No applications found
            </div>
          ) : (
            <>
              <div className="overflow-x-auto">
                <Table>
                  <TableHeader>
                    <TableRow className="border-white/10">
                      <TableHead className="text-muted-foreground">Student ID</TableHead>
                      <TableHead className="text-muted-foreground">Company ID</TableHead>
                      <TableHead className="text-muted-foreground">Internship ID</TableHead>
                      <TableHead className="text-muted-foreground">Status</TableHead>
                      <TableHead className="text-muted-foreground">Applied Date</TableHead>
                      <TableHead className="text-muted-foreground">Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {paginatedApplications.map((application) => (
                      <TableRow key={application.id} className="border-white/5">
                        <TableCell className="text-white font-medium">
                          {application.studentId}
                        </TableCell>
                        <TableCell className="text-muted-foreground">
                          {application.companyId}
                        </TableCell>
                        <TableCell className="text-muted-foreground">
                          {application.internshipId}
                        </TableCell>
                        <TableCell>
                          <span
                            className={cn(
                              "px-2 py-1 rounded-full text-xs font-medium",
                              getStatusColor(application.status)
                            )}
                          >
                            {application.status}
                          </span>
                        </TableCell>
                        <TableCell className="text-muted-foreground">
                          {application.appliedAt?.toDate().toLocaleDateString() || "N/A"}
                        </TableCell>
                        <TableCell>
                          <div className="flex items-center gap-2">
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => handleView(application)}
                              className="text-white hover:bg-white/5"
                            >
                              <Eye className="h-4 w-4" />
                            </Button>
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => handleDelete(application.id)}
                              className="text-destructive hover:bg-destructive/10"
                            >
                              <Trash2 className="h-4 w-4" />
                            </Button>
                          </div>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>

              {/* Pagination */}
              <div className="flex items-center justify-between mt-6">
                <p className="text-sm text-muted-foreground">
                  Showing {((currentPage - 1) * itemsPerPage) + 1} to{" "}
                  {Math.min(currentPage * itemsPerPage, filteredApplications.length)} of{" "}
                  {filteredApplications.length} applications
                </p>
                <div className="flex items-center gap-2">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                    disabled={currentPage === 1}
                    className="border-white/10 hover:bg-white/5"
                  >
                    <ChevronLeft className="h-4 w-4" />
                  </Button>
                  <span className="text-sm text-white">
                    Page {currentPage} of {totalPages}
                  </span>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
                    disabled={currentPage === totalPages}
                    className="border-white/10 hover:bg-white/5"
                  >
                    <ChevronRight className="h-4 w-4" />
                  </Button>
                </div>
              </div>
            </>
          )}
        </CardContent>
      </Card>

      {/* View Application Dialog */}
      <Dialog open={isViewDialogOpen} onOpenChange={setIsViewDialogOpen}>
        <DialogContent className="bg-[#13131A] border-white/10 text-white max-w-2xl">
          <DialogHeader>
            <DialogTitle>Application Details</DialogTitle>
          </DialogHeader>
          {selectedApplication && (
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label className="text-muted-foreground">Student ID</Label>
                  <p className="text-white">{selectedApplication.studentId}</p>
                </div>
                <div>
                  <Label className="text-muted-foreground">Company ID</Label>
                  <p className="text-white">{selectedApplication.companyId}</p>
                </div>
                <div>
                  <Label className="text-muted-foreground">Internship ID</Label>
                  <p className="text-white">{selectedApplication.internshipId}</p>
                </div>
                <div>
                  <Label className="text-muted-foreground">Status</Label>
                  <p className="text-white">{selectedApplication.status}</p>
                </div>
                <div>
                  <Label className="text-muted-foreground">Applied Date</Label>
                  <p className="text-white">
                    {selectedApplication.appliedAt?.toDate().toLocaleDateString() || "N/A"}
                  </p>
                </div>
                <div>
                  <Label className="text-muted-foreground">Updated Date</Label>
                  <p className="text-white">
                    {selectedApplication.updatedAt?.toDate().toLocaleDateString() || "N/A"}
                  </p>
                </div>
              </div>
              {selectedApplication.interviewScheduledAt && (
                <div>
                  <Label className="text-muted-foreground">Interview Scheduled</Label>
                  <p className="text-white">
                    {selectedApplication.interviewScheduledAt.toDate().toLocaleString()}
                  </p>
                </div>
              )}
              {selectedApplication.interviewMeetingLink && (
                <div>
                  <Label className="text-muted-foreground">Interview Meeting Link</Label>
                  <p className="text-white">{selectedApplication.interviewMeetingLink}</p>
                </div>
              )}
              {selectedApplication.interviewNotes && (
                <div>
                  <Label className="text-muted-foreground">Interview Notes</Label>
                  <p className="text-white">{selectedApplication.interviewNotes}</p>
                </div>
              )}
              {selectedApplication.recruiterNotes && (
                <div>
                  <Label className="text-muted-foreground">Recruiter Notes</Label>
                  <p className="text-white">{selectedApplication.recruiterNotes}</p>
                </div>
              )}
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
