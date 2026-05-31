"use client";

import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import {
  GraduationCap,
  Search,
  Plus,
  Eye,
  Edit,
  Ban,
  Trash2,
  ChevronLeft,
  ChevronRight,
  ShieldCheck,
  ShieldX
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
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger
} from "@/components/ui/dropdown-menu";
import { Label } from "@/components/ui/label";
import { cn } from "@/lib/utils";
import { toast } from "sonner";
import { collection, getDocs } from "firebase/firestore";
import { db } from "@/lib/firestore";
import { adminFetch } from "@/lib/admin-fetch";
import { CreateUserDialog } from "@/components/admin/create-user-dialog";
import { UniversityPartner } from "@/types";

export default function UniversitiesManagement() {
  const [searchQuery, setSearchQuery] = useState("");
  const [isCreateDialogOpen, setIsCreateDialogOpen] = useState(false);
  const [selectedUniversity, setSelectedUniversity] = useState<UniversityPartner | null>(null);
  const [isViewDialogOpen, setIsViewDialogOpen] = useState(false);
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 10;

  const queryClient = useQueryClient();

  // Fetch all universities
  const { data: universities = [], isLoading } = useQuery({
    queryKey: ["admin-universities"],
    queryFn: async () => {
      const universitiesRef = collection(db, "university_partners");
      const querySnapshot = await getDocs(universitiesRef);
      return querySnapshot.docs.map(
        (d) => ({ userId: d.id, ...d.data() } as UniversityPartner)
      );
    },
  });

  // Filter universities based on search
  const filteredUniversities = universities.filter((university: UniversityPartner) =>
    university.institutionName?.toLowerCase().includes(searchQuery.toLowerCase()) ||
    university.email?.toLowerCase().includes(searchQuery.toLowerCase()) ||
    university.region?.toLowerCase().includes(searchQuery.toLowerCase())
  );

  // Pagination
  const totalPages = Math.ceil(filteredUniversities.length / itemsPerPage);
  const paginatedUniversities = filteredUniversities.slice(
    (currentPage - 1) * itemsPerPage,
    currentPage * itemsPerPage
  );

  const patchUniversityMutation = useMutation({
    mutationFn: async ({
      userId,
      data,
    }: {
      userId: string;
      data: { isActive?: boolean; isVerified?: boolean };
    }) => {
      const response = await adminFetch(`/api/admin/users/${userId}`, {
        method: "PATCH",
        body: JSON.stringify(data),
      });
      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.message || "Update failed");
      }
    },
    onSuccess: () => {
      toast.success("University updated");
      queryClient.invalidateQueries({ queryKey: ["admin-universities"] });
    },
    onError: (error: Error) => toast.error(error.message),
  });

  const deleteMutation = useMutation({
    mutationFn: async (userId: string) => {
      const response = await adminFetch(`/api/admin/users/${userId}`, {
        method: "DELETE",
      });
      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.message || "Delete failed");
      }
    },
    onSuccess: () => {
      toast.success("University deleted successfully");
      queryClient.invalidateQueries({ queryKey: ["admin-universities"] });
    },
    onError: (error: Error) => toast.error(error.message),
  });

  const handleDelete = (userId: string) => {
    if (confirm("Are you sure you want to delete this university?")) {
      deleteMutation.mutate(userId);
    }
  };

  const handleSuspend = (userId: string, currentStatus: boolean | undefined) => {
    patchUniversityMutation.mutate({ userId, data: { isActive: !(currentStatus ?? true) } });
  };

  const handleVerify = (userId: string, currentStatus: boolean | undefined) => {
    patchUniversityMutation.mutate({ userId, data: { isVerified: !(currentStatus ?? false) } });
  };

  const handleView = (university: UniversityPartner) => {
    setSelectedUniversity(university);
    setIsViewDialogOpen(true);
  };

  const handleEdit = (university: UniversityPartner) => {
    setSelectedUniversity(university);
    setIsEditDialogOpen(true);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className={cn('flex', 'flex-col', 'sm:flex-row', 'justify-between', 'items-start', 'sm:items-center', 'gap-4')}>
        <div>
          <h1 className={cn('text-2xl', 'font-bold', 'text-white')}>Universities Management</h1>
          <p className="text-muted-foreground">View and manage all university partners</p>
        </div>
        <Button
          onClick={() => setIsCreateDialogOpen(true)}
          className={cn('bg-primary', 'hover:bg-primary/90', 'text-white')}
        >
          <Plus className={cn('mr-2', 'h-4', 'w-4')} />
          Add University
        </Button>
      </div>

      {/* Search */}
      <Card className={cn('glass-card', 'border-white/5')}>
        <CardContent className="p-6">
          <div className="relative">
            <Search className={cn('absolute', 'left-3', 'top-1/2', '-translate-y-1/2', 'text-muted-foreground', 'h-4', 'w-4')} />
            <Input
              placeholder="Search by institution name, email, or region..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className={cn('pl-10', 'bg-white/5', 'border-white/10', 'text-white', 'placeholder:text-muted-foreground')}
            />
          </div>
        </CardContent>
      </Card>

      {/* Universities Table */}
      <Card className={cn('glass-card', 'border-white/5')}>
        <CardContent className="p-6">
          {isLoading ? (
            <div className={cn('flex', 'items-center', 'justify-center', 'py-12')}>
              <div className={cn('animate-spin', 'rounded-full', 'h-8', 'w-8', 'border-b-2', 'border-primary')}></div>
            </div>
          ) : paginatedUniversities.length === 0 ? (
            <div className={cn('text-center', 'py-12', 'text-muted-foreground')}>
              No universities found
            </div>
          ) : (
            <>
              <div className="overflow-x-auto">
                <Table>
                  <TableHeader>
                    <TableRow className="border-white/10">
                      <TableHead className="text-muted-foreground">Institution Name</TableHead>
                      <TableHead className="text-muted-foreground">Region</TableHead>
                      <TableHead className="text-muted-foreground">Email</TableHead>
                      <TableHead className="text-muted-foreground">Verification</TableHead>
                      <TableHead className="text-muted-foreground">Status</TableHead>
                      <TableHead className="text-muted-foreground">Created</TableHead>
                      <TableHead className="text-muted-foreground">Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {paginatedUniversities.map((university: UniversityPartner) => (
                      <TableRow key={university.userId} className="border-white/5">
                        <TableCell className={cn('text-white', 'font-medium')}>
                          {university.institutionName}
                        </TableCell>
                        <TableCell className="text-muted-foreground">
                          {university.region || "N/A"}
                        </TableCell>
                        <TableCell className="text-muted-foreground">
                          {university.email || "N/A"}
                        </TableCell>
                        <TableCell>
                          <span
                            className={cn(
                              "px-2 py-1 rounded-full text-xs font-medium",
                              university.isVerified
                                ? "bg-green-500/20 text-green-500"
                                : "bg-yellow-500/20 text-yellow-500"
                            )}
                          >
                            {university.isVerified ? "Verified" : "Pending"}
                          </span>
                        </TableCell>
                        <TableCell>
                          <span
                            className={cn(
                              "px-2 py-1 rounded-full text-xs font-medium",
                              university.isActive
                                ? "bg-green-500/20 text-green-500"
                                : "bg-red-500/20 text-red-500"
                            )}
                          >
                            {university.isActive ? "Active" : "Suspended"}
                          </span>
                        </TableCell>
                        <TableCell className="text-muted-foreground">
                          {university.createdAt?.toDate().toLocaleDateString() || "N/A"}
                        </TableCell>
                        <TableCell>
                          <div className="flex items-center gap-2">
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => handleView(university)}
                              className="text-white hover:bg-white/5"
                            >
                              <Eye className="h-4 w-4" />
                            </Button>
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => handleVerify(university.userId, university.isVerified)}
                              className="text-white hover:bg-white/5"
                            >
                              {university.isVerified ? (
                                <ShieldX className="h-4 w-4" />
                              ) : (
                                <ShieldCheck className="h-4 w-4" />
                              )}
                            </Button>
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => handleSuspend(university.userId, university.isActive)}
                              className="text-white hover:bg-white/5"
                            >
                              <Ban className="h-4 w-4" />
                            </Button>
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => handleDelete(university.userId)}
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
              <div className={cn('flex', 'items-center', 'justify-between', 'mt-6')}>
                <p className={cn('text-sm', 'text-muted-foreground')}>
                  Showing {((currentPage - 1) * itemsPerPage) + 1} to{" "}
                  {Math.min(currentPage * itemsPerPage, filteredUniversities.length)} of{" "}
                  {filteredUniversities.length} universities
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

      {/* View University Dialog */}
      <Dialog open={isViewDialogOpen} onOpenChange={setIsViewDialogOpen}>
        <DialogContent className={cn('bg-[#13131A]', 'border-white/10', 'text-white', 'max-w-2xl')}>
          <DialogHeader>
            <DialogTitle>University Profile</DialogTitle>
          </DialogHeader>
          {selectedUniversity && (
            <div className="space-y-4">
              <div className={cn('grid', 'grid-cols-2', 'gap-4')}>
                <div>
                  <Label className="text-muted-foreground">Institution Name</Label>
                  <p className="text-white">{selectedUniversity.institutionName}</p>
                </div>
                <div>
                  <Label className="text-muted-foreground">Email</Label>
                  <p className="text-white">{selectedUniversity.email || "N/A"}</p>
                </div>
                <div>
                  <Label className="text-muted-foreground">Region</Label>
                  <p className="text-white">{selectedUniversity.region || "N/A"}</p>
                </div>
                <div>
                  <Label className="text-muted-foreground">Verification Status</Label>
                  <p className="text-white">{selectedUniversity.isVerified ? "Verified" : "Pending"}</p>
                </div>
                <div>
                  <Label className="text-muted-foreground">Status</Label>
                  <p className="text-white">{selectedUniversity.isActive ? "Active" : "Suspended"}</p>
                </div>
                <div>
                  <Label className="text-muted-foreground">Created</Label>
                  <p className="text-white">
                    {selectedUniversity.createdAt?.toDate().toLocaleDateString() || "N/A"}
                  </p>
                </div>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>

      <CreateUserDialog
        open={isCreateDialogOpen}
        onOpenChange={setIsCreateDialogOpen}
        role="university"
        title="Create University Partner"
        nameLabel="Institution Name"
        namePlaceholder="University of Example"
        onSuccess={() => queryClient.invalidateQueries({ queryKey: ["admin-universities"] })}
      />
    </div>
  );
}
