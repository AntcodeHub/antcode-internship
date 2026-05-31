"use client";

import { useState, useEffect } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import {
  Search,
  Plus,
  Eye,
  Ban,
  Trash2,
  ChevronLeft,
  ChevronRight,
  UserPlus,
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
import { cn } from "@/lib/utils";
import { toast } from "sonner";
import { collection, getDocs } from "firebase/firestore";
import { db } from "@/lib/firestore";
import { getAllStudentProfiles } from "@/lib/firestore";
import { adminFetch } from "@/lib/admin-fetch";
import { CreateUserDialog } from "@/components/admin/create-user-dialog";
import { MentorUser, StudentProfile } from "@/types";

function mapMentor(doc: { id: string; data: () => Record<string, unknown> }): MentorUser {
  const data = doc.data();
  return {
    userId: doc.id,
    fullName: (data.fullName as string) || (data.displayName as string) || "",
    displayName: data.displayName as string | undefined,
    email: data.email as string | undefined,
    expertise: (data.expertise as string[]) || [],
    assignedStudents: (data.assignedStudents as string[]) || [],
    isActive: data.isActive as boolean | undefined,
    createdAt: data.createdAt as MentorUser["createdAt"],
  };
}

export default function MentorsManagement() {
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedMentor, setSelectedMentor] = useState<MentorUser | null>(null);
  const [isViewDialogOpen, setIsViewDialogOpen] = useState(false);
  const [isCreateDialogOpen, setIsCreateDialogOpen] = useState(false);
  const [isAssignDialogOpen, setIsAssignDialogOpen] = useState(false);
  const [assignedSelection, setAssignedSelection] = useState<string[]>([]);
  const [studentSearch, setStudentSearch] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 10;

  const queryClient = useQueryClient();

  const { data: mentors = [], isLoading } = useQuery({
    queryKey: ["admin-mentors"],
    queryFn: async () => {
      const usersRef = collection(db, "users");
      const querySnapshot = await getDocs(usersRef);
      return querySnapshot.docs
        .filter((d) => d.data().role === "mentor")
        .map((d) => mapMentor({ id: d.id, data: () => d.data() }));
    },
  });

  const { data: students = [] } = useQuery({
    queryKey: ["admin-students-for-mentors"],
    queryFn: getAllStudentProfiles,
    enabled: isAssignDialogOpen,
  });

  useEffect(() => {
    if (selectedMentor && isAssignDialogOpen) {
      setAssignedSelection(selectedMentor.assignedStudents || []);
    }
  }, [selectedMentor, isAssignDialogOpen]);

  const filteredMentors = mentors.filter(
    (mentor) =>
      mentor.fullName?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      mentor.email?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      mentor.expertise?.some((exp) => exp.toLowerCase().includes(searchQuery.toLowerCase()))
  );

  const totalPages = Math.max(1, Math.ceil(filteredMentors.length / itemsPerPage));
  const paginatedMentors = filteredMentors.slice(
    (currentPage - 1) * itemsPerPage,
    currentPage * itemsPerPage
  );

  const patchMentorMutation = useMutation({
    mutationFn: async ({
      userId,
      data,
    }: {
      userId: string;
      data: Record<string, unknown>;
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
      toast.success("Mentor updated");
      queryClient.invalidateQueries({ queryKey: ["admin-mentors"] });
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
      toast.success("Mentor deleted successfully");
      queryClient.invalidateQueries({ queryKey: ["admin-mentors"] });
    },
    onError: (error: Error) => toast.error(error.message),
  });

  const assignMutation = useMutation({
    mutationFn: async ({
      userId,
      assignedStudents,
    }: {
      userId: string;
      assignedStudents: string[];
    }) => {
      await patchMentorMutation.mutateAsync({ userId, data: { assignedStudents } });
    },
    onSuccess: () => {
      toast.success("Students assigned successfully");
      setIsAssignDialogOpen(false);
    },
    onError: (error: Error) => toast.error(error.message),
  });

  const handleDelete = (userId: string) => {
    if (confirm("Delete this mentor from Auth and Firestore?")) {
      deleteMutation.mutate(userId);
    }
  };

  const handleSuspend = (userId: string, currentStatus: boolean | undefined) => {
    patchMentorMutation.mutate({ userId, data: { isActive: !(currentStatus ?? true) } });
  };

  const handleView = (mentor: MentorUser) => {
    setSelectedMentor(mentor);
    setIsViewDialogOpen(true);
  };

  const handleAssign = (mentor: MentorUser) => {
    setSelectedMentor(mentor);
    setIsAssignDialogOpen(true);
  };

  const toggleStudent = (studentId: string) => {
    setAssignedSelection((prev) =>
      prev.includes(studentId)
        ? prev.filter((id) => id !== studentId)
        : [...prev, studentId]
    );
  };

  const filteredStudents = students.filter(
    (s: StudentProfile) =>
      s.fullName?.toLowerCase().includes(studentSearch.toLowerCase()) ||
      s.email?.toLowerCase().includes(studentSearch.toLowerCase()) ||
      s.university?.toLowerCase().includes(studentSearch.toLowerCase())
  );

  return (
    <div className="space-y-6">
      <div className={cn("flex", "flex-col", "sm:flex-row", "justify-between", "items-start", "sm:items-center", "gap-4")}>
        <div>
          <h1 className={cn("text-2xl", "font-bold", "text-white")}>Mentors Management</h1>
          <p className="text-muted-foreground">Assign mentors to students and manage access</p>
        </div>
        <Button
          onClick={() => setIsCreateDialogOpen(true)}
          className={cn("bg-primary", "hover:bg-primary/90", "text-white")}
        >
          <Plus className={cn("mr-2", "h-4", "w-4")} />
          Add Mentor
        </Button>
      </div>

      <Card className={cn("glass-card", "border-white/5")}>
        <CardContent className="p-6">
          <div className="relative">
            <Search className={cn("absolute", "left-3", "top-1/2", "-translate-y-1/2", "text-muted-foreground", "h-4", "w-4")} />
            <Input
              placeholder="Search by name, email, or expertise..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className={cn("pl-10", "bg-white/5", "border-white/10", "text-white")}
            />
          </div>
        </CardContent>
      </Card>

      <Card className={cn("glass-card", "border-white/5")}>
        <CardContent className="p-6">
          {isLoading ? (
            <div className={cn("flex", "items-center", "justify-center", "py-12")}>
              <div className={cn("animate-spin", "rounded-full", "h-8", "w-8", "border-b-2", "border-primary")} />
            </div>
          ) : paginatedMentors.length === 0 ? (
            <div className={cn("text-center", "py-12", "text-muted-foreground")}>No mentors found</div>
          ) : (
            <>
              <div className="overflow-x-auto">
                <Table>
                  <TableHeader>
                    <TableRow className="border-white/10">
                      <TableHead className="text-muted-foreground">Name</TableHead>
                      <TableHead className="text-muted-foreground">Email</TableHead>
                      <TableHead className="text-muted-foreground">Expertise</TableHead>
                      <TableHead className="text-muted-foreground">Assigned</TableHead>
                      <TableHead className="text-muted-foreground">Status</TableHead>
                      <TableHead className="text-muted-foreground">Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {paginatedMentors.map((mentor) => {
                      const isActive = mentor.isActive ?? true;
                      return (
                        <TableRow key={mentor.userId} className="border-white/5">
                          <TableCell className={cn("text-white", "font-medium")}>
                            {mentor.fullName || "N/A"}
                          </TableCell>
                          <TableCell className="text-muted-foreground">{mentor.email || "N/A"}</TableCell>
                          <TableCell className="text-muted-foreground">
                            {mentor.expertise?.slice(0, 2).join(", ") || "—"}
                          </TableCell>
                          <TableCell className="text-white">
                            {mentor.assignedStudents?.length || 0}
                          </TableCell>
                          <TableCell>
                            <span
                              className={cn(
                                "px-2 py-1 rounded-full text-xs font-medium",
                                isActive ? "bg-green-500/20 text-green-500" : "bg-red-500/20 text-red-500"
                              )}
                            >
                              {isActive ? "Active" : "Suspended"}
                            </span>
                          </TableCell>
                          <TableCell>
                            <div className="flex items-center gap-2">
                              <Button variant="ghost" size="sm" onClick={() => handleView(mentor)}>
                                <Eye className="h-4 w-4" />
                              </Button>
                              <Button variant="ghost" size="sm" onClick={() => handleAssign(mentor)} title="Assign students">
                                <UserPlus className="h-4 w-4" />
                              </Button>
                              <Button variant="ghost" size="sm" onClick={() => handleSuspend(mentor.userId, mentor.isActive)}>
                                <Ban className="h-4 w-4" />
                              </Button>
                              <Button
                                variant="ghost"
                                size="sm"
                                onClick={() => handleDelete(mentor.userId)}
                                className="text-destructive hover:bg-destructive/10"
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
              </div>

              <div className={cn("flex", "items-center", "justify-between", "mt-6")}>
                <p className={cn("text-sm", "text-muted-foreground")}>
                  {filteredMentors.length} mentor(s)
                </p>
                <div className={cn("flex", "items-center", "gap-2")}>
                  <Button variant="outline" size="sm" onClick={() => setCurrentPage((p) => Math.max(1, p - 1))} disabled={currentPage === 1}>
                    <ChevronLeft className="h-4 w-4" />
                  </Button>
                  <span className={cn("text-sm", "text-white")}>
                    Page {currentPage} of {totalPages}
                  </span>
                  <Button variant="outline" size="sm" onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))} disabled={currentPage === totalPages}>
                    <ChevronRight className="h-4 w-4" />
                  </Button>
                </div>
              </div>
            </>
          )}
        </CardContent>
      </Card>

      <Dialog open={isViewDialogOpen} onOpenChange={setIsViewDialogOpen}>
        <DialogContent className={cn("bg-[#13131A]", "border-white/10", "text-white", "max-w-2xl")}>
          <DialogHeader>
            <DialogTitle>Mentor Profile</DialogTitle>
          </DialogHeader>
          {selectedMentor && (
            <div className="space-y-4">
              <div className={cn("grid", "grid-cols-2", "gap-4")}>
                <div>
                  <Label className="text-muted-foreground">Name</Label>
                  <p className="text-white">{selectedMentor.fullName || "N/A"}</p>
                </div>
                <div>
                  <Label className="text-muted-foreground">Email</Label>
                  <p className="text-white">{selectedMentor.email || "N/A"}</p>
                </div>
                <div>
                  <Label className="text-muted-foreground">Assigned Students</Label>
                  <p className="text-white">{selectedMentor.assignedStudents?.length || 0}</p>
                </div>
                <div>
                  <Label className="text-muted-foreground">Status</Label>
                  <p className="text-white">{(selectedMentor.isActive ?? true) ? "Active" : "Suspended"}</p>
                </div>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>

      <Dialog open={isAssignDialogOpen} onOpenChange={setIsAssignDialogOpen}>
        <DialogContent className={cn("bg-[#13131A]", "border-white/10", "text-white", "max-w-lg", "max-h-[85vh]", "overflow-hidden", "flex", "flex-col")}>
          <DialogHeader>
            <DialogTitle>Assign Students</DialogTitle>
          </DialogHeader>
          {selectedMentor && (
            <div className="space-y-4 flex-1 overflow-hidden flex flex-col">
              <p className="text-sm text-muted-foreground">
                Mentor: <span className="text-white">{selectedMentor.fullName}</span>
              </p>
              <Input
                placeholder="Search students..."
                value={studentSearch}
                onChange={(e) => setStudentSearch(e.target.value)}
                className={cn("bg-white/5", "border-white/10", "text-white")}
              />
              <div className="flex-1 overflow-y-auto space-y-2 pr-1 min-h-[200px] max-h-[320px]">
                {filteredStudents.length === 0 ? (
                  <p className="text-muted-foreground text-sm py-4 text-center">No students found</p>
                ) : (
                  filteredStudents.map((student) => (
                    <label
                      key={student.userId}
                      className={cn(
                        "flex items-center gap-3 p-3 rounded-lg cursor-pointer border",
                        assignedSelection.includes(student.userId)
                          ? "border-primary/50 bg-primary/10"
                          : "border-white/10 bg-white/5 hover:bg-white/10"
                      )}
                    >
                      <input
                        type="checkbox"
                        checked={assignedSelection.includes(student.userId)}
                        onChange={() => toggleStudent(student.userId)}
                        className="rounded border-white/20"
                      />
                      <div className="flex-1 min-w-0">
                        <p className="text-white font-medium truncate">{student.fullName}</p>
                        <p className="text-xs text-muted-foreground truncate">
                          {student.university} · {student.email}
                        </p>
                      </div>
                    </label>
                  ))
                )}
              </div>
              <Button
                onClick={() =>
                  assignMutation.mutate({
                    userId: selectedMentor.userId,
                    assignedStudents: assignedSelection,
                  })
                }
                disabled={assignMutation.isPending}
                className={cn("w-full", "bg-primary", "hover:bg-primary/90")}
              >
                {assignMutation.isPending
                  ? "Saving..."
                  : `Save (${assignedSelection.length} selected)`}
              </Button>
            </div>
          )}
        </DialogContent>
      </Dialog>

      <CreateUserDialog
        open={isCreateDialogOpen}
        onOpenChange={setIsCreateDialogOpen}
        role="mentor"
        title="Create Mentor Account"
        nameLabel="Full Name"
        namePlaceholder="Mentor name"
        onSuccess={() => queryClient.invalidateQueries({ queryKey: ["admin-mentors"] })}
      />
    </div>
  );
}
