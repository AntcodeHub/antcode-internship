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
  ChevronLeft,
  ChevronRight,
  UserPlus,
  Link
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
import { collection, getDocs, doc, updateDoc, deleteDoc } from "firebase/firestore";
import { db } from "@/lib/firestore";

interface Mentor {
  userId: string;
  fullName: string;
  email?: string;
  expertise?: string[];
  assignedStudents?: string[];
  isActive?: boolean;
  createdAt?: any;
}

export default function MentorsManagement() {
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedMentor, setSelectedMentor] = useState<Mentor | null>(null);
  const [isViewDialogOpen, setIsViewDialogOpen] = useState(false);
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false);
  const [isAssignDialogOpen, setIsAssignDialogOpen] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 10;

  const queryClient = useQueryClient();

  // Fetch all mentors (users with role 'mentor')
  const { data: mentors = [], isLoading } = useQuery({
    queryKey: ["admin-mentors"],
    queryFn: async () => {
      const usersRef = collection(db, "users");
      const querySnapshot = await getDocs(usersRef);
      const mentorUsers = querySnapshot.docs
        .filter((d) => d.data().role === "mentor")
        .map((d) => ({ userId: d.id, ...d.data() } as Mentor));
      return mentorUsers;
    },
  });

  // Filter mentors based on search
  const filteredMentors = mentors.filter(mentor =>
    mentor.fullName?.toLowerCase().includes(searchQuery.toLowerCase()) ||
    mentor.email?.toLowerCase().includes(searchQuery.toLowerCase()) ||
    mentor.expertise?.some(exp => exp.toLowerCase().includes(searchQuery.toLowerCase()))
  );

  // Pagination
  const totalPages = Math.ceil(filteredMentors.length / itemsPerPage);
  const paginatedMentors = filteredMentors.slice(
    (currentPage - 1) * itemsPerPage,
    currentPage * itemsPerPage
  );

  // Delete mentor mutation
  const deleteMutation = useMutation({
    mutationFn: (userId: string) => {
      const userRef = doc(db, "users", userId);
      return deleteDoc(userRef);
    },
    onSuccess: () => {
      toast.success("Mentor deleted successfully");
      queryClient.invalidateQueries({ queryKey: ["admin-mentors"] });
    },
    onError: () => {
      toast.error("Failed to delete mentor");
    },
  });

  // Suspend/activate mentor mutation
  const suspendMutation = useMutation({
    mutationFn: ({ userId, isActive }: { userId: string; isActive: boolean }) => {
      const userRef = doc(db, "users", userId);
      return updateDoc(userRef, { isActive });
    },
    onSuccess: () => {
      toast.success("Mentor status updated");
      queryClient.invalidateQueries({ queryKey: ["admin-mentors"] });
    },
    onError: () => {
      toast.error("Failed to update mentor status");
    },
  });

  const handleDelete = (userId: string) => {
    if (confirm("Are you sure you want to delete this mentor?")) {
      deleteMutation.mutate(userId);
    }
  };

  const handleSuspend = (userId: string, currentStatus: boolean | undefined) => {
    suspendMutation.mutate({ userId, isActive: !(currentStatus ?? true) });
  };

  const handleView = (mentor: Mentor) => {
    setSelectedMentor(mentor);
    setIsViewDialogOpen(true);
  };

  const handleEdit = (mentor: Mentor) => {
    setSelectedMentor(mentor);
    setIsEditDialogOpen(true);
  };

  const handleAssign = (mentor: Mentor) => {
    setSelectedMentor(mentor);
    setIsAssignDialogOpen(true);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className={cn('flex', 'flex-col', 'sm:flex-row', 'justify-between', 'items-start', 'sm:items-center', 'gap-4')}>
        <div>
          <h1 className={cn('text-2xl', 'font-bold', 'text-white')}>Mentors Management</h1>
          <p className="text-muted-foreground">View and manage all mentors</p>
        </div>
        <Button
          className={cn('bg-primary', 'hover:bg-primary/90', 'text-white')}
        >
          <Plus className={cn('mr-2', 'h-4', 'w-4')} />
          Add Mentor
        </Button>
      </div>

      {/* Search */}
      <Card className={cn('glass-card', 'border-white/5')}>
        <CardContent className="p-6">
          <div className="relative">
            <Search className={cn('absolute', 'left-3', 'top-1/2', '-translate-y-1/2', 'text-muted-foreground', 'h-4', 'w-4')} />
            <Input
              placeholder="Search by name, email, or expertise..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className={cn('pl-10', 'bg-white/5', 'border-white/10', 'text-white', 'placeholder:text-muted-foreground')}
            />
          </div>
        </CardContent>
      </Card>

      {/* Mentors Table */}
      <Card className={cn('glass-card', 'border-white/5')}>
        <CardContent className="p-6">
          {isLoading ? (
            <div className={cn('flex', 'items-center', 'justify-center', 'py-12')}>
              <div className={cn('animate-spin', 'rounded-full', 'h-8', 'w-8', 'border-b-2', 'border-primary')}></div>
            </div>
          ) : paginatedMentors.length === 0 ? (
            <div className={cn('text-center', 'py-12', 'text-muted-foreground')}>
              No mentors found
            </div>
          ) : (
            <>
              <div className="overflow-x-auto">
                <Table>
                  <TableHeader>
                    <TableRow className="border-white/10">
                      <TableHead className="text-muted-foreground">Name</TableHead>
                      <TableHead className="text-muted-foreground">Email</TableHead>
                      <TableHead className="text-muted-foreground">Expertise</TableHead>
                      <TableHead className="text-muted-foreground">Assigned Students</TableHead>
                      <TableHead className="text-muted-foreground">Status</TableHead>
                      <TableHead className="text-muted-foreground">Created</TableHead>
                      <TableHead className="text-muted-foreground">Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {paginatedMentors.map((mentor) => (
                      <TableRow key={mentor.userId} className="border-white/5">
                        <TableCell className={cn('text-white', 'font-medium')}>
                          {mentor.fullName || "N/A"}
                        </TableCell>
                        <TableCell className="text-muted-foreground">
                          {mentor.email || "N/A"}
                        </TableCell>
                        <TableCell className="text-muted-foreground">
                          <div className={cn('flex', 'flex-wrap', 'gap-1')}>
                            {mentor.expertise?.slice(0, 3).map((exp, idx) => (
                              <span
                                key={idx}
                                className={cn('px-2', 'py-1', 'bg-primary/20', 'text-primary', 'rounded-full', 'text-xs')}
                              >
                                {exp}
                              </span>
                            ))}
                            {mentor.expertise && mentor.expertise.length > 3 && (
                              <span className="text-muted-foreground text-xs">
                                +{mentor.expertise.length - 3} more
                              </span>
                            )}
                          </div>
                        </TableCell>
                        <TableCell className="text-white">
                          {mentor.assignedStudents?.length || 0}
                        </TableCell>
                        <TableCell>
                          <span
                            className={cn(
                              "px-2 py-1 rounded-full text-xs font-medium",
                              mentor.isActive
                                ? "bg-green-500/20 text-green-500"
                                : "bg-red-500/20 text-red-500"
                            )}
                          >
                            {mentor.isActive ? "Active" : "Suspended"}
                          </span>
                        </TableCell>
                        <TableCell className="text-muted-foreground">
                          {mentor.createdAt?.toDate().toLocaleDateString() || "N/A"}
                        </TableCell>
                        <TableCell>
                          <div className="flex items-center gap-2">
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => handleView(mentor)}
                              className="text-white hover:bg-white/5"
                            >
                              <Eye className="h-4 w-4" />
                            </Button>
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => handleAssign(mentor)}
                              className="text-white hover:bg-white/5"
                            >
                              <UserPlus className="h-4 w-4" />
                            </Button>
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => handleSuspend(mentor.userId, mentor.isActive)}
                              className="text-white hover:bg-white/5"
                            >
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
                    ))}
                  </TableBody>
                </Table>
              </div>

              {/* Pagination */}
              <div className={cn('flex', 'items-center', 'justify-between', 'mt-6')}>
                <p className={cn('text-sm', 'text-muted-foreground')}>
                  Showing {((currentPage - 1) * itemsPerPage) + 1} to{" "}
                  {Math.min(currentPage * itemsPerPage, filteredMentors.length)} of{" "}
                  {filteredMentors.length} mentors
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

      {/* View Mentor Dialog */}
      <Dialog open={isViewDialogOpen} onOpenChange={setIsViewDialogOpen}>
        <DialogContent className={cn('bg-[#13131A]', 'border-white/10', 'text-white', 'max-w-2xl')}>
          <DialogHeader>
            <DialogTitle>Mentor Profile</DialogTitle>
          </DialogHeader>
          {selectedMentor && (
            <div className="space-y-4">
              <div className={cn('grid', 'grid-cols-2', 'gap-4')}>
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
                  <p className="text-white">{selectedMentor.isActive ? "Active" : "Suspended"}</p>
                </div>
                <div className="col-span-2">
                  <Label className="text-muted-foreground">Expertise</Label>
                  <div className={cn('flex', 'flex-wrap', 'gap-2', 'mt-2')}>
                    {selectedMentor.expertise?.map((exp) => (
                      <span
                        key={exp}
                        className={cn('px-2', 'py-1', 'bg-primary/20', 'text-primary', 'rounded-full', 'text-sm')}
                      >
                        {exp}
                      </span>
                    )) || <p className="text-muted-foreground">No expertise listed</p>}
                  </div>
                </div>
                <div className="col-span-2">
                  <Label className="text-muted-foreground">Created</Label>
                  <p className="text-white">
                    {selectedMentor.createdAt?.toDate().toLocaleDateString() || "N/A"}
                  </p>
                </div>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>

      {/* Assign Students Dialog */}
      <Dialog open={isAssignDialogOpen} onOpenChange={setIsAssignDialogOpen}>
        <DialogContent className={cn('bg-[#13131A]', 'border-white/10', 'text-white')}>
          <DialogHeader>
            <DialogTitle>Assign Students to Mentor</DialogTitle>
          </DialogHeader>
          {selectedMentor && (
            <div className="space-y-4">
              <div>
                <Label className="text-muted-foreground">Mentor</Label>
                <p className="text-white">{selectedMentor.fullName || "N/A"}</p>
              </div>
              <div>
                <Label className="text-muted-foreground">Currently Assigned</Label>
                <p className="text-white">{selectedMentor.assignedStudents?.length || 0} students</p>
              </div>
              <div className="space-y-2">
                <p className={cn('text-sm', 'text-muted-foreground')}>
                  Student assignment feature coming soon. This will allow you to assign specific students to mentors for guidance.
                </p>
                <Button
                  onClick={() => setIsAssignDialogOpen(false)}
                  className={cn('w-full', 'bg-primary', 'hover:bg-primary/90')}
                >
                  Close
                </Button>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
