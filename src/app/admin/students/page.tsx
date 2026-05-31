"use client";

import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import {
  Users,
  Search,
  Plus,
  Eye,
  Edit,
  Ban,
  Trash2,
  MoreVertical,
  ChevronLeft,
  ChevronRight,
  ShieldCheck,
  ShieldX,
  KeyRound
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
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger
} from "@/components/ui/dropdown-menu";
import { Label } from "@/components/ui/label";
import { cn } from "@/lib/utils";
import { toast } from "sonner";
import { getAllStudentProfiles } from "@/lib/firestore";
import { StudentProfile } from "@/types";
import { adminFetch } from "@/lib/admin-fetch";
import { notifyPasswordResetResult } from "@/lib/password-reset-response";
import { CreateUserDialog } from "@/components/admin/create-user-dialog";

export default function StudentsManagement() {
  const [searchQuery, setSearchQuery] = useState("");
  const [isCreateDialogOpen, setIsCreateDialogOpen] = useState(false);
  const [selectedStudent, setSelectedStudent] = useState<StudentProfile | null>(null);
  const [isViewDialogOpen, setIsViewDialogOpen] = useState(false);
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 10;

  const queryClient = useQueryClient();

  // Fetch all students
  const { data: students = [], isLoading } = useQuery({
    queryKey: ["admin-students"],
    queryFn: getAllStudentProfiles,
  });

  // Filter students based on search
  const filteredStudents = students.filter(student =>
    student.fullName?.toLowerCase().includes(searchQuery.toLowerCase()) ||
    student.email?.toLowerCase().includes(searchQuery.toLowerCase()) ||
    student.university?.toLowerCase().includes(searchQuery.toLowerCase())
  );

  // Pagination
  const totalPages = Math.ceil(filteredStudents.length / itemsPerPage);
  const paginatedStudents = filteredStudents.slice(
    (currentPage - 1) * itemsPerPage,
    currentPage * itemsPerPage
  );

  const patchStudentMutation = useMutation({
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
      toast.success("Student updated");
      queryClient.invalidateQueries({ queryKey: ["admin-students"] });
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
      toast.success("Student deleted successfully");
      queryClient.invalidateQueries({ queryKey: ["admin-students"] });
    },
    onError: (error: Error) => toast.error(error.message),
  });

  const resetPasswordMutation = useMutation({
    mutationFn: async (email: string) => {
      const response = await adminFetch("/api/admin/users/reset-password", {
        method: "POST",
        body: JSON.stringify({ email }),
      });
      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.message || "Reset failed");
      }
      return response.json();
    },
    onSuccess: notifyPasswordResetResult,
    onError: (error: Error) => toast.error(error.message),
  });

  const handleDelete = (userId: string) => {
    if (confirm("Are you sure you want to delete this student?")) {
      deleteMutation.mutate(userId);
    }
  };

  const handleSuspend = (userId: string, currentStatus: boolean) => {
    patchStudentMutation.mutate({ userId, data: { isActive: !currentStatus } });
  };

  const handleVerify = (userId: string, currentStatus: boolean | undefined) => {
    patchStudentMutation.mutate({ userId, data: { isVerified: !(currentStatus ?? false) } });
  };

  const handleResetPassword = (email?: string) => {
    if (!email) {
      toast.error("Student has no email on file");
      return;
    }
    if (confirm(`Generate password reset link for ${email}?`)) {
      resetPasswordMutation.mutate(email);
    }
  };

  const handleView = (student: StudentProfile) => {
    setSelectedStudent(student);
    setIsViewDialogOpen(true);
  };

  const handleEdit = (student: StudentProfile) => {
    setSelectedStudent(student);
    setIsEditDialogOpen(true);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className={cn('flex', 'flex-col', 'sm:flex-row', 'justify-between', 'items-start', 'sm:items-center', 'gap-4')}>
        <div>
          <h1 className={cn('text-2xl', 'font-bold', 'text-white')}>Students Management</h1>
          <p className="text-muted-foreground">View and manage all student accounts</p>
        </div>
        <Button
          onClick={() => setIsCreateDialogOpen(true)}
          className={cn('bg-primary', 'hover:bg-primary/90', 'text-white')}
        >
          <Plus className={cn('mr-2', 'h-4', 'w-4')} />
          Create Student
        </Button>
      </div>

      {/* Search */}
      <Card className={cn('glass-card', 'border-white/5')}>
        <CardContent className="p-6">
          <div className="relative">
            <Search className={cn('absolute', 'left-3', 'top-1/2', '-translate-y-1/2', 'text-muted-foreground', 'h-4', 'w-4')} />
            <Input
              placeholder="Search by name, email, or university..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className={cn('pl-10', 'bg-white/5', 'border-white/10', 'text-white', 'placeholder:text-muted-foreground')}
            />
          </div>
        </CardContent>
      </Card>

      {/* Students Table */}
      <Card className={cn('glass-card', 'border-white/5')}>
        <CardContent className="p-6">
          {isLoading ? (
            <div className={cn('flex', 'items-center', 'justify-center', 'py-12')}>
              <div className={cn('animate-spin', 'rounded-full', 'h-8', 'w-8', 'border-b-2', 'border-primary')}></div>
            </div>
          ) : paginatedStudents.length === 0 ? (
            <div className={cn('text-center', 'py-12', 'text-muted-foreground')}>
              No students found
            </div>
          ) : (
            <>
              <div className="overflow-x-auto">
                <Table>
                  <TableHeader>
                    <TableRow className="border-white/10">
                      <TableHead className="text-muted-foreground">Name</TableHead>
                      <TableHead className="text-muted-foreground">Email</TableHead>
                      <TableHead className="text-muted-foreground">University</TableHead>
                      <TableHead className="text-muted-foreground">IRS Score</TableHead>
                      <TableHead className="text-muted-foreground">Verification</TableHead>
                      <TableHead className="text-muted-foreground">Status</TableHead>
                      <TableHead className="text-muted-foreground">Created</TableHead>
                      <TableHead className="text-muted-foreground">Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {paginatedStudents.map((student) => (
                      <TableRow key={student.userId} className="border-white/5">
                        <TableCell className={cn('text-white', 'font-medium')}>
                          {student.fullName}
                        </TableCell>
                        <TableCell className="text-muted-foreground">
                          {student.email}
                        </TableCell>
                        <TableCell className="text-muted-foreground">
                          {student.university}
                        </TableCell>
                        <TableCell className="text-white">
                          {student.readinessScore?.total || 0}
                        </TableCell>
                        <TableCell>
                          <span
                            className={cn(
                              "px-2 py-1 rounded-full text-xs font-medium",
                              student.isVerified
                                ? "bg-green-500/20 text-green-500"
                                : "bg-yellow-500/20 text-yellow-500"
                            )}
                          >
                            {student.isVerified ? "Verified" : "Pending"}
                          </span>
                        </TableCell>
                        <TableCell>
                          <span
                            className={cn(
                              "px-2 py-1 rounded-full text-xs font-medium",
                              student.isActive
                                ? "bg-green-500/20 text-green-500"
                                : "bg-red-500/20 text-red-500"
                            )}
                          >
                            {student.isActive ? "Active" : "Suspended"}
                          </span>
                        </TableCell>
                        <TableCell className="text-muted-foreground">
                          {student.createdAt?.toDate().toLocaleDateString() || "N/A"}
                        </TableCell>
                        <TableCell>
                          <DropdownMenu>
                            <DropdownMenuTrigger asChild>
                              <Button variant="ghost" size="sm">
                                <MoreVertical className={cn('h-4', 'w-4')} />
                              </Button>
                            </DropdownMenuTrigger>
                            <DropdownMenuContent className={cn('bg-[#13131A]', 'border-white/10')}>
                              <DropdownMenuItem
                                onClick={() => handleView(student)}
                                className={cn('text-white', 'hover:bg-white/5')}
                              >
                                <Eye className={cn('mr-2', 'h-4', 'w-4')} />
                                View Profile
                              </DropdownMenuItem>
                              <DropdownMenuItem
                                onClick={() => handleResetPassword(student.email)}
                                className={cn('text-white', 'hover:bg-white/5')}
                              >
                                <KeyRound className={cn('mr-2', 'h-4', 'w-4')} />
                                Reset Password
                              </DropdownMenuItem>
                              <DropdownMenuItem
                                onClick={() => handleEdit(student)}
                                className={cn('text-white', 'hover:bg-white/5')}
                              >
                                <Edit className={cn('mr-2', 'h-4', 'w-4')} />
                                Edit
                              </DropdownMenuItem>
                              <DropdownMenuItem
                                onClick={() => handleVerify(student.userId, student.isVerified)}
                                className={cn('text-white', 'hover:bg-white/5')}
                              >
                                {student.isVerified ? (
                                  <ShieldX className={cn('mr-2', 'h-4', 'w-4')} />
                                ) : (
                                  <ShieldCheck className={cn('mr-2', 'h-4', 'w-4')} />
                                )}
                                {student.isVerified ? "Unverify" : "Verify"}
                              </DropdownMenuItem>
                              <DropdownMenuItem
                                onClick={() => handleSuspend(student.userId, student.isActive ?? true)}
                                className={cn('text-white', 'hover:bg-white/5')}
                              >
                                <Ban className={cn('mr-2', 'h-4', 'w-4')} />
                                {(student.isActive ?? true) ? "Suspend" : "Activate"}
                              </DropdownMenuItem>
                              <DropdownMenuItem
                                onClick={() => handleDelete(student.userId)}
                                className={cn('text-destructive', 'hover:bg-destructive/10')}
                              >
                                <Trash2 className={cn('mr-2', 'h-4', 'w-4')} />
                                Delete
                              </DropdownMenuItem>
                            </DropdownMenuContent>
                          </DropdownMenu>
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
                  {Math.min(currentPage * itemsPerPage, filteredStudents.length)} of{" "}
                  {filteredStudents.length} students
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

      {/* View Student Dialog */}
      <Dialog open={isViewDialogOpen} onOpenChange={setIsViewDialogOpen}>
        <DialogContent className={cn('bg-[#13131A]', 'border-white/10', 'text-white', 'max-w-2xl')}>
          <DialogHeader>
            <DialogTitle>Student Profile</DialogTitle>
          </DialogHeader>
          {selectedStudent && (
            <div className="space-y-4">
              <div className={cn('grid', 'grid-cols-2', 'gap-4')}>
                <div>
                  <Label className="text-muted-foreground">Full Name</Label>
                  <p className="text-white">{selectedStudent.fullName}</p>
                </div>
                <div>
                  <Label className="text-muted-foreground">Email</Label>
                  <p className="text-white">{selectedStudent.email}</p>
                </div>
                <div>
                  <Label className="text-muted-foreground">University</Label>
                  <p className="text-white">{selectedStudent.university}</p>
                </div>
                <div>
                  <Label className="text-muted-foreground">Department</Label>
                  <p className="text-white">{selectedStudent.department}</p>
                </div>
                <div>
                  <Label className="text-muted-foreground">Level</Label>
                  <p className="text-white">{selectedStudent.level}</p>
                </div>
                <div>
                  <Label className="text-muted-foreground">IRS Score</Label>
                  <p className="text-white">{selectedStudent.readinessScore?.total || 0}</p>
                </div>
                <div>
                  <Label className="text-muted-foreground">Status</Label>
                  <p className="text-white">{selectedStudent.isActive ? "Active" : "Suspended"}</p>
                </div>
                <div>
                  <Label className="text-muted-foreground">Created</Label>
                  <p className="text-white">
                    {selectedStudent.createdAt?.toDate().toLocaleDateString() || "N/A"}
                  </p>
                </div>
              </div>
              <div>
                <Label className="text-muted-foreground">Bio</Label>
                <p className="text-white">{selectedStudent.bio || "No bio provided"}</p>
              </div>
              <div>
                <Label className="text-muted-foreground">Skills</Label>
                <div className={cn('flex', 'flex-wrap', 'gap-2', 'mt-2')}>
                  {selectedStudent.skills?.map((skill) => (
                    <span
                      key={skill}
                      className={cn('px-2', 'py-1', 'bg-primary/20', 'text-primary', 'rounded-full', 'text-sm')}
                    >
                      {skill}
                    </span>
                  )) || <p className="text-muted-foreground">No skills listed</p>}
                </div>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>

      <CreateUserDialog
        open={isCreateDialogOpen}
        onOpenChange={setIsCreateDialogOpen}
        role="student"
        title="Create Student Account"
        nameLabel="Full Name"
        namePlaceholder="Student full name"
        onSuccess={() => queryClient.invalidateQueries({ queryKey: ["admin-students"] })}
      />
    </div>
  );
}
