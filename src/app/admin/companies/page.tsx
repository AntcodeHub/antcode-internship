"use client";

import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import {
  Building2,
  Search,
  Plus,
  Eye,
  Edit,
  Ban,
  Trash2,
  ChevronLeft,
  ChevronRight,
  ShieldCheck,
  ShieldX,
  Briefcase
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
  DialogTitle,
  DialogTrigger
} from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { cn } from "@/lib/utils";
import { toast } from "sonner";
import { getAllCompanies, updateCompanyProfile, deleteCompanyProfile } from "@/lib/firestore";
import { collection, getDocs, query, where } from "firebase/firestore";
import { db } from "@/lib/firestore";
import { Company, Internship } from "@/types";

export default function CompaniesManagement() {
  const [searchQuery, setSearchQuery] = useState("");
  const [isCreateDialogOpen, setIsCreateDialogOpen] = useState(false);
  const [selectedCompany, setSelectedCompany] = useState<Company | null>(null);
  const [isViewDialogOpen, setIsViewDialogOpen] = useState(false);
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false);
  const [isInternshipsDialogOpen, setIsInternshipsDialogOpen] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 10;

  const queryClient = useQueryClient();

  // Fetch all companies
  const { data: companies = [], isLoading } = useQuery({
    queryKey: ["admin-companies"],
    queryFn: getAllCompanies,
  });

  // Fetch internships for selected company
  const { data: companyInternships = [], isLoading: isLoadingInternships } = useQuery({
    queryKey: ["admin-company-internships", selectedCompany?.userId],
    queryFn: async () => {
      if (!selectedCompany?.userId) return [];
      const internshipsRef = collection(db, "internships");
      const q = query(internshipsRef, where("companyId", "==", selectedCompany.userId));
      const querySnapshot = await getDocs(q);
      return querySnapshot.docs.map((d) => ({ id: d.id, ...d.data() } as Internship));
    },
    enabled: !!selectedCompany?.userId && isInternshipsDialogOpen,
  });

  // Filter companies based on search
  const filteredCompanies = companies.filter(company =>
    company.companyName?.toLowerCase().includes(searchQuery.toLowerCase()) ||
    company.email?.toLowerCase().includes(searchQuery.toLowerCase()) ||
    company.industry?.toLowerCase().includes(searchQuery.toLowerCase())
  );

  // Pagination
  const totalPages = Math.ceil(filteredCompanies.length / itemsPerPage);
  const paginatedCompanies = filteredCompanies.slice(
    (currentPage - 1) * itemsPerPage,
    currentPage * itemsPerPage
  );

  // Delete company mutation
  const deleteMutation = useMutation({
    mutationFn: (userId: string) => deleteCompanyProfile(userId),
    onSuccess: () => {
      toast.success("Company deleted successfully");
      queryClient.invalidateQueries({ queryKey: ["admin-companies"] });
    },
    onError: () => {
      toast.error("Failed to delete company");
    },
  });

  // Suspend/activate company mutation
  const suspendMutation = useMutation({
    mutationFn: ({ userId, isActive }: { userId: string; isActive: boolean }) =>
      updateCompanyProfile(userId, { isActive }),
    onSuccess: () => {
      toast.success("Company status updated");
      queryClient.invalidateQueries({ queryKey: ["admin-companies"] });
    },
    onError: () => {
      toast.error("Failed to update company status");
    },
  });

  // Verify/unverify company mutation
  const verifyMutation = useMutation({
    mutationFn: ({ userId, isVerified }: { userId: string; isVerified: boolean }) =>
      updateCompanyProfile(userId, { isVerified }),
    onSuccess: () => {
      toast.success("Company verification status updated");
      queryClient.invalidateQueries({ queryKey: ["admin-companies"] });
    },
    onError: () => {
      toast.error("Failed to update company verification");
    },
  });

  const handleDelete = (userId: string) => {
    if (confirm("Are you sure you want to delete this company?")) {
      deleteMutation.mutate(userId);
    }
  };

  const handleSuspend = (userId: string, currentStatus: boolean | undefined) => {
    suspendMutation.mutate({ userId, isActive: !(currentStatus ?? true) });
  };

  const handleVerify = (userId: string, currentStatus: boolean | undefined) => {
    verifyMutation.mutate({ userId, isVerified: !(currentStatus ?? false) });
  };

  const handleView = (company: Company) => {
    setSelectedCompany(company);
    setIsViewDialogOpen(true);
  };

  const handleEdit = (company: Company) => {
    setSelectedCompany(company);
    setIsEditDialogOpen(true);
  };

  const handleViewInternships = (company: Company) => {
    setSelectedCompany(company);
    setIsInternshipsDialogOpen(true);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className={cn('flex', 'flex-col', 'sm:flex-row', 'justify-between', 'items-start', 'sm:items-center', 'gap-4')}>
        <div>
          <h1 className={cn('text-2xl', 'font-bold', 'text-white')}>Companies Management</h1>
          <p className="text-muted-foreground">View and manage all company accounts</p>
        </div>
        <Button
          onClick={() => setIsCreateDialogOpen(true)}
          className={cn('bg-primary', 'hover:bg-primary/90', 'text-white')}
        >
          <Plus className={cn('mr-2', 'h-4', 'w-4')} />
          Create Company
        </Button>
      </div>

      {/* Search */}
      <Card className={cn('glass-card', 'border-white/5')}>
        <CardContent className="p-6">
          <div className="relative">
            <Search className={cn('absolute', 'left-3', 'top-1/2', '-translate-y-1/2', 'text-muted-foreground', 'h-4', 'w-4')} />
            <Input
              placeholder="Search by company name, email, or industry..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className={cn('pl-10', 'bg-white/5', 'border-white/10', 'text-white', 'placeholder:text-muted-foreground')}
            />
          </div>
        </CardContent>
      </Card>

      {/* Companies Table */}
      <Card className={cn('glass-card', 'border-white/5')}>
        <CardContent className="p-6">
          {isLoading ? (
            <div className={cn('flex', 'items-center', 'justify-center', 'py-12')}>
              <div className={cn('animate-spin', 'rounded-full', 'h-8', 'w-8', 'border-b-2', 'border-primary')}></div>
            </div>
          ) : paginatedCompanies.length === 0 ? (
            <div className={cn('text-center', 'py-12', 'text-muted-foreground')}>
              No companies found
            </div>
          ) : (
            <>
              <div className="overflow-x-auto">
                <Table>
                  <TableHeader>
                    <TableRow className="border-white/10">
                      <TableHead className="text-muted-foreground">Company Name</TableHead>
                      <TableHead className="text-muted-foreground">Industry</TableHead>
                      <TableHead className="text-muted-foreground">Email</TableHead>
                      <TableHead className="text-muted-foreground">Verification</TableHead>
                      <TableHead className="text-muted-foreground">Status</TableHead>
                      <TableHead className="text-muted-foreground">Created</TableHead>
                      <TableHead className="text-muted-foreground">Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {paginatedCompanies.map((company) => (
                      <TableRow key={company.userId} className="border-white/5">
                        <TableCell className={cn('text-white', 'font-medium')}>
                          {company.companyName}
                        </TableCell>
                        <TableCell className="text-muted-foreground">
                          {company.industry}
                        </TableCell>
                        <TableCell className="text-muted-foreground">
                          {company.email}
                        </TableCell>
                        <TableCell>
                          <span
                            className={cn(
                              "px-2 py-1 rounded-full text-xs font-medium",
                              company.isVerified
                                ? "bg-green-500/20 text-green-500"
                                : "bg-yellow-500/20 text-yellow-500"
                            )}
                          >
                            {company.isVerified ? "Verified" : "Pending"}
                          </span>
                        </TableCell>
                        <TableCell>
                          <span
                            className={cn(
                              "px-2 py-1 rounded-full text-xs font-medium",
                              company.isActive
                                ? "bg-green-500/20 text-green-500"
                                : "bg-red-500/20 text-red-500"
                            )}
                          >
                            {company.isActive ? "Active" : "Suspended"}
                          </span>
                        </TableCell>
                        <TableCell className="text-muted-foreground">
                          {company.createdAt?.toDate().toLocaleDateString() || "N/A"}
                        </TableCell>
                        <TableCell>
                          <div className={cn('flex', 'items-center', 'gap-2')}>
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => handleView(company)}
                              className={cn('text-white', 'hover:bg-white/5')}
                            >
                              <Eye className={cn('h-4', 'w-4')} />
                            </Button>
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => handleEdit(company)}
                              className={cn('text-white', 'hover:bg-white/5')}
                            >
                              <Edit className={cn('h-4', 'w-4')} />
                            </Button>
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => handleViewInternships(company)}
                              className={cn('text-white', 'hover:bg-white/5')}
                            >
                              <Briefcase className={cn('h-4', 'w-4')} />
                            </Button>
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => handleVerify(company.userId, company.isVerified)}
                              className={cn('text-white', 'hover:bg-white/5')}
                            >
                              {company.isVerified ? (
                                <ShieldX className={cn('h-4', 'w-4')} />
                              ) : (
                                <ShieldCheck className={cn('h-4', 'w-4')} />
                              )}
                            </Button>
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => handleSuspend(company.userId, company.isActive)}
                              className={cn('text-white', 'hover:bg-white/5')}
                            >
                              <Ban className={cn('h-4', 'w-4')} />
                            </Button>
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => handleDelete(company.userId)}
                              className={cn('text-destructive', 'hover:bg-destructive/10')}
                            >
                              <Trash2 className={cn('h-4', 'w-4')} />
                            </Button>
                          </div>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>

              {/* Pagination */}
              <div className={cn('flex', 'items-center', 'justify-between', 'mt-6')}>
                <p className={cn('text-sm', 'text-muted-foreground')}>
                  Showing {((currentPage - 1) * itemsPerPage) + 1} to{" "}
                  {Math.min(currentPage * itemsPerPage, filteredCompanies.length)} of{" "}
                  {filteredCompanies.length} companies
                </p>
                <div className={cn('flex', 'items-center', 'gap-2')}>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                    disabled={currentPage === 1}
                    className={cn('border-white/10', 'hover:bg-white/5')}
                  >
                    <ChevronLeft className={cn('h-4', 'w-4')} />
                  </Button>
                  <span className={cn('text-sm', 'text-white')}>
                    Page {currentPage} of {totalPages}
                  </span>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
                    disabled={currentPage === totalPages}
                    className={cn('border-white/10', 'hover:bg-white/5')}
                  >
                    <ChevronRight className={cn('h-4', 'w-4')} />
                  </Button>
                </div>
              </div>
            </>
          )}
        </CardContent>
      </Card>

      {/* View Company Dialog */}
      <Dialog open={isViewDialogOpen} onOpenChange={setIsViewDialogOpen}>
        <DialogContent className={cn('bg-[#13131A]', 'border-white/10', 'text-white', 'max-w-2xl')}>
          <DialogHeader>
            <DialogTitle>Company Profile</DialogTitle>
          </DialogHeader>
          {selectedCompany && (
            <div className="space-y-4">
              <div className={cn('grid', 'grid-cols-2', 'gap-4')}>
                <div>
                  <Label className="text-muted-foreground">Company Name</Label>
                  <p className="text-white">{selectedCompany.companyName}</p>
                </div>
                <div>
                  <Label className="text-muted-foreground">Email</Label>
                  <p className="text-white">{selectedCompany.email}</p>
                </div>
                <div>
                  <Label className="text-muted-foreground">Industry</Label>
                  <p className="text-white">{selectedCompany.industry}</p>
                </div>
                <div>
                  <Label className="text-muted-foreground">Website</Label>
                  <p className="text-white">{selectedCompany.website || "N/A"}</p>
                </div>
                <div>
                  <Label className="text-muted-foreground">Location</Label>
                  <p className="text-white">{selectedCompany.location || "N/A"}</p>
                </div>
                <div>
                  <Label className="text-muted-foreground">Company Size</Label>
                  <p className="text-white">{selectedCompany.companySize || "N/A"}</p>
                </div>
                <div>
                  <Label className="text-muted-foreground">Verification Status</Label>
                  <p className="text-white">{selectedCompany.isVerified ? "Verified" : "Pending"}</p>
                </div>
                <div>
                  <Label className="text-muted-foreground">Status</Label>
                  <p className="text-white">{selectedCompany.isActive ? "Active" : "Suspended"}</p>
                </div>
                <div className="col-span-2">
                  <Label className="text-muted-foreground">Created</Label>
                  <p className="text-white">
                    {selectedCompany.createdAt?.toDate().toLocaleDateString() || "N/A"}
                  </p>
                </div>
              </div>
              <div>
                <Label className="text-muted-foreground">Description</Label>
                <p className="text-white">{selectedCompany.description || "No description provided"}</p>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>

      {/* Create Company Dialog */}
      <Dialog open={isCreateDialogOpen} onOpenChange={setIsCreateDialogOpen}>
        <DialogContent className={cn('bg-[#13131A]', 'border-white/10', 'text-white')}>
          <DialogHeader>
            <DialogTitle>Create New Company</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <p className={cn('text-sm', 'text-muted-foreground')}>
              Company accounts are created directly in the database by admins. This feature is for manual creation only.
            </p>
            <Button
              onClick={() => setIsCreateDialogOpen(false)}
              className={cn('w-full', 'bg-primary', 'hover:bg-primary/90')}
            >
              Close
            </Button>
          </div>
        </DialogContent>
      </Dialog>

      {/* View Internships Dialog */}
      <Dialog open={isInternshipsDialogOpen} onOpenChange={setIsInternshipsDialogOpen}>
        <DialogContent className={cn('bg-[#13131A]', 'border-white/10', 'text-white', 'max-w-4xl', 'max-h-[80vh]', 'overflow-y-auto')}>
          <DialogHeader>
            <DialogTitle>Company Internships</DialogTitle>
          </DialogHeader>
          {selectedCompany && (
            <div className="space-y-4">
              <div>
                <Label className="text-muted-foreground">Company</Label>
                <p className="text-white">{selectedCompany.companyName}</p>
              </div>
              {isLoadingInternships ? (
                <div className={cn('flex', 'items-center', 'justify-center', 'py-12')}>
                  <div className={cn('animate-spin', 'rounded-full', 'h-8', 'w-8', 'border-b-2', 'border-primary')}></div>
                </div>
              ) : companyInternships.length === 0 ? (
                <div className={cn('text-center', 'py-12', 'text-muted-foreground')}>
                  No internships posted by this company
                </div>
              ) : (
                <div className="space-y-4">
                  {companyInternships.map((internship) => (
                    <Card key={internship.id} className={cn('glass-card', 'border-white/5')}>
                      <CardContent className="p-4">
                        <div className="space-y-2">
                          <div className={cn('flex', 'justify-between', 'items-start')}>
                            <h3 className={cn('text-white', 'font-medium')}>{internship.title}</h3>
                            <span
                              className={cn(
                                "px-2 py-1 rounded-full text-xs font-medium",
                                internship.status === 'approved'
                                  ? "bg-green-500/20 text-green-500"
                                  : internship.status === 'pending'
                                  ? "bg-yellow-500/20 text-yellow-500"
                                  : internship.status === 'rejected'
                                  ? "bg-red-500/20 text-red-500"
                                  : "bg-gray-500/20 text-gray-500"
                              )}
                            >
                              {internship.status || 'Pending'}
                            </span>
                          </div>
                          <p className={cn('text-muted-foreground', 'text-sm')}>{internship.description}</p>
                          <div className={cn('flex', 'flex-wrap', 'gap-2', 'text-sm', 'text-muted-foreground')}>
                            <span>📍 {internship.location}</span>
                            <span>•</span>
                            <span>{internship.type}</span>
                            {internship.stipend && (
                              <>
                                <span>•</span>
                                <span>💰 {internship.stipend}</span>
                              </>
                            )}
                          </div>
                          <div className={cn('flex', 'flex-wrap', 'gap-2', 'mt-2')}>
                            {internship.requirements?.slice(0, 3).map((req, idx) => (
                              <span
                                key={idx}
                                className={cn('px-2', 'py-1', 'bg-primary/20', 'text-primary', 'rounded-full', 'text-xs')}
                              >
                                {req}
                              </span>
                            ))}
                            {internship.requirements && internship.requirements.length > 3 && (
                              <span className={cn('text-muted-foreground', 'text-xs')}>
                                +{internship.requirements.length - 3} more
                              </span>
                            )}
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              )}
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
