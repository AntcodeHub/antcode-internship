"use client";

import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { 
  Briefcase, 
  Search, 
  Eye, 
  CheckCircle2, 
  XCircle, 
  Trash2,
  ChevronLeft,
  ChevronRight,
  Filter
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
import { getInternships, updateInternship, deleteInternship } from "@/lib/firestore";
import { Internship } from "@/types";

type InternshipStatus = 'pending' | 'approved' | 'rejected' | 'closed';

export default function InternshipsManagement() {
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<InternshipStatus | 'all'>('all');
  const [selectedInternship, setSelectedInternship] = useState<Internship | null>(null);
  const [isViewDialogOpen, setIsViewDialogOpen] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 10;

  const queryClient = useQueryClient();

  // Fetch all internships
  const { data: internships = [], isLoading } = useQuery({
    queryKey: ["admin-internships"],
    queryFn: getInternships,
  });

  // Filter internships based on search and status
  const filteredInternships = internships.filter(internship => {
    const matchesSearch = 
      internship.title?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      internship.companyName?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      internship.location?.toLowerCase().includes(searchQuery.toLowerCase());
    
    const matchesStatus = statusFilter === 'all' || internship.status === statusFilter;
    
    return matchesSearch && matchesStatus;
  });

  // Pagination
  const totalPages = Math.ceil(filteredInternships.length / itemsPerPage);
  const paginatedInternships = filteredInternships.slice(
    (currentPage - 1) * itemsPerPage,
    currentPage * itemsPerPage
  );

  // Approve internship mutation
  const approveMutation = useMutation({
    mutationFn: (internshipId: string) =>
      updateInternship(internshipId, { status: 'approved' as InternshipStatus }),
    onSuccess: () => {
      toast.success("Internship approved successfully");
      queryClient.invalidateQueries({ queryKey: ["admin-internships"] });
      setIsViewDialogOpen(false);
    },
    onError: () => {
      toast.error("Failed to approve internship");
    },
  });

  // Reject internship mutation
  const rejectMutation = useMutation({
    mutationFn: (internshipId: string) =>
      updateInternship(internshipId, { status: 'rejected' as InternshipStatus }),
    onSuccess: () => {
      toast.success("Internship rejected successfully");
      queryClient.invalidateQueries({ queryKey: ["admin-internships"] });
      setIsViewDialogOpen(false);
    },
    onError: () => {
      toast.error("Failed to reject internship");
    },
  });

  // Delete internship mutation
  const deleteMutation = useMutation({
    mutationFn: (internshipId: string) => deleteInternship(internshipId),
    onSuccess: () => {
      toast.success("Internship deleted successfully");
      queryClient.invalidateQueries({ queryKey: ["admin-internships"] });
    },
    onError: () => {
      toast.error("Failed to delete internship");
    },
  });

  const handleDelete = (internshipId: string) => {
    if (confirm("Are you sure you want to delete this internship?")) {
      deleteMutation.mutate(internshipId);
    }
  };

  const handleView = (internship: Internship) => {
    setSelectedInternship(internship);
    setIsViewDialogOpen(true);
  };

  const handleApprove = (internshipId: string) => {
    approveMutation.mutate(internshipId);
  };

  const handleReject = (internshipId: string) => {
    rejectMutation.mutate(internshipId);
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'approved':
        return 'bg-green-500/20 text-green-500';
      case 'rejected':
        return 'bg-red-500/20 text-red-500';
      case 'closed':
        return 'bg-gray-500/20 text-gray-500';
      default:
        return 'bg-yellow-500/20 text-yellow-500';
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-2xl font-bold text-white">Internship Approvals</h1>
          <p className="text-muted-foreground">Review and manage internship submissions</p>
        </div>
      </div>

      {/* Search and Filter */}
      <Card className="glass-card border-white/5">
        <CardContent className="p-6">
          <div className="flex flex-col sm:flex-row gap-4">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground h-4 w-4" />
              <Input
                placeholder="Search by title, company, or location..."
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
                variant={statusFilter === 'pending' ? 'default' : 'outline'}
                onClick={() => setStatusFilter('pending')}
                className={statusFilter === 'pending' ? 'bg-primary' : 'border-white/10 hover:bg-white/5'}
              >
                Pending
              </Button>
              <Button
                variant={statusFilter === 'approved' ? 'default' : 'outline'}
                onClick={() => setStatusFilter('approved')}
                className={statusFilter === 'approved' ? 'bg-primary' : 'border-white/10 hover:bg-white/5'}
              >
                Approved
              </Button>
              <Button
                variant={statusFilter === 'rejected' ? 'default' : 'outline'}
                onClick={() => setStatusFilter('rejected')}
                className={statusFilter === 'rejected' ? 'bg-primary' : 'border-white/10 hover:bg-white/5'}
              >
                Rejected
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Internships Table */}
      <Card className="glass-card border-white/5">
        <CardContent className="p-6">
          {isLoading ? (
            <div className="flex items-center justify-center py-12">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
            </div>
          ) : paginatedInternships.length === 0 ? (
            <div className="text-center py-12 text-muted-foreground">
              No internships found
            </div>
          ) : (
            <>
              <div className="overflow-x-auto">
                <Table>
                  <TableHeader>
                    <TableRow className="border-white/10">
                      <TableHead className="text-muted-foreground">Title</TableHead>
                      <TableHead className="text-muted-foreground">Company</TableHead>
                      <TableHead className="text-muted-foreground">Location</TableHead>
                      <TableHead className="text-muted-foreground">Type</TableHead>
                      <TableHead className="text-muted-foreground">Status</TableHead>
                      <TableHead className="text-muted-foreground">Submitted</TableHead>
                      <TableHead className="text-muted-foreground">Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {paginatedInternships.map((internship) => (
                      <TableRow key={internship.id} className="border-white/5">
                        <TableCell className="text-white font-medium">
                          {internship.title}
                        </TableCell>
                        <TableCell className="text-muted-foreground">
                          {internship.companyName}
                        </TableCell>
                        <TableCell className="text-muted-foreground">
                          {internship.location}
                        </TableCell>
                        <TableCell className="text-white">
                          {internship.type}
                        </TableCell>
                        <TableCell>
                          <span
                            className={cn(
                              "px-2 py-1 rounded-full text-xs font-medium",
                              getStatusColor(internship.status || 'pending')
                            )}
                          >
                            {internship.status || 'Pending'}
                          </span>
                        </TableCell>
                        <TableCell className="text-muted-foreground">
                          {internship.createdAt?.toDate().toLocaleDateString() || "N/A"}
                        </TableCell>
                        <TableCell>
                          <div className="flex items-center gap-2">
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => handleView(internship)}
                              className="text-white hover:bg-white/5"
                            >
                              <Eye className="h-4 w-4" />
                            </Button>
                            {internship.status === 'pending' && (
                              <>
                                <Button
                                  variant="ghost"
                                  size="sm"
                                  onClick={() => handleApprove(internship.id)}
                                  className="text-green-500 hover:bg-green-500/10"
                                >
                                  <CheckCircle2 className="h-4 w-4" />
                                </Button>
                                <Button
                                  variant="ghost"
                                  size="sm"
                                  onClick={() => handleReject(internship.id)}
                                  className="text-red-500 hover:bg-red-500/10"
                                >
                                  <XCircle className="h-4 w-4" />
                                </Button>
                              </>
                            )}
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => handleDelete(internship.id)}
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
                  {Math.min(currentPage * itemsPerPage, filteredInternships.length)} of{" "}
                  {filteredInternships.length} internships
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

      {/* View Internship Dialog */}
      <Dialog open={isViewDialogOpen} onOpenChange={setIsViewDialogOpen}>
        <DialogContent className="bg-[#13131A] border-white/10 text-white max-w-3xl max-h-[80vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Internship Details</DialogTitle>
          </DialogHeader>
          {selectedInternship && (
            <div className="space-y-6">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label className="text-muted-foreground">Title</Label>
                  <p className="text-white font-medium">{selectedInternship.title}</p>
                </div>
                <div>
                  <Label className="text-muted-foreground">Company</Label>
                  <p className="text-white">{selectedInternship.companyName}</p>
                </div>
                <div>
                  <Label className="text-muted-foreground">Location</Label>
                  <p className="text-white">{selectedInternship.location}</p>
                </div>
                <div>
                  <Label className="text-muted-foreground">Type</Label>
                  <p className="text-white">{selectedInternship.type}</p>
                </div>
                <div>
                  <Label className="text-muted-foreground">Stipend</Label>
                  <p className="text-white">{selectedInternship.stipend || "Not specified"}</p>
                </div>
                <div>
                  <Label className="text-muted-foreground">Deadline</Label>
                  <p className="text-white">
                    {selectedInternship.deadline?.toDate().toLocaleDateString() || "Not specified"}
                  </p>
                </div>
                <div>
                  <Label className="text-muted-foreground">Status</Label>
                  <p className="text-white">{selectedInternship.status || 'Pending'}</p>
                </div>
                <div>
                  <Label className="text-muted-foreground">Submitted</Label>
                  <p className="text-white">
                    {selectedInternship.createdAt?.toDate().toLocaleDateString() || "N/A"}
                  </p>
                </div>
              </div>
              <div>
                <Label className="text-muted-foreground">Description</Label>
                <p className="text-white mt-2">{selectedInternship.description}</p>
              </div>
              <div>
                <Label className="text-muted-foreground">Requirements</Label>
                <ul className="list-disc list-inside text-white mt-2 space-y-1">
                  {selectedInternship.requirements?.map((req, index) => (
                    <li key={index}>{req}</li>
                  )) || <p className="text-muted-foreground">No requirements listed</p>}
                </ul>
              </div>
              {selectedInternship.status === 'pending' && (
                <div className="flex gap-4 pt-4 border-t border-white/10">
                  <Button
                    onClick={() => handleApprove(selectedInternship.id)}
                    className="flex-1 bg-green-600 hover:bg-green-700"
                  >
                    <CheckCircle2 className="mr-2 h-4 w-4" />
                    Approve Internship
                  </Button>
                  <Button
                    onClick={() => handleReject(selectedInternship.id)}
                    variant="destructive"
                    className="flex-1"
                  >
                    <XCircle className="mr-2 h-4 w-4" />
                    Reject Internship
                  </Button>
                </div>
              )}
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
