"use client";

import { useState, useEffect } from "react";
import { useMutation } from "@tanstack/react-query";
import {
  Search,
  Shield,
  Trash2,
  ChevronLeft,
  ChevronRight,
  UserCheck,
  UserX,
  KeyRound,
  Plus,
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
import { collection, doc, onSnapshot } from "firebase/firestore";
import { db } from "@/lib/firestore";
import { adminFetch } from "@/lib/admin-fetch";
import { notifyPasswordResetResult } from "@/lib/password-reset-response";
import { CreateUserDialog } from "@/components/admin/create-user-dialog";
import { UserRole } from "@/types";

interface User {
  uid: string;
  email: string;
  role: UserRole;
  displayName?: string;
  isActive?: boolean;
  isVerified?: boolean;
  createdAt?: { toDate: () => Date };
}

const ROLE_FILTERS: { value: string; label: string }[] = [
  { value: "all", label: "All" },
  { value: "student", label: "Students" },
  { value: "company", label: "Companies" },
  { value: "university", label: "Universities" },
  { value: "mentor", label: "Mentors" },
  { value: "admin", label: "Admins" },
];

const ASSIGNABLE_ROLES: UserRole[] = [
  "student",
  "company",
  "admin",
  "university",
  "mentor",
];

export default function UsersManagement() {
  const [searchQuery, setSearchQuery] = useState("");
  const [roleFilter, setRoleFilter] = useState("all");
  const [selectedUser, setSelectedUser] = useState<User | null>(null);
  const [isRoleDialogOpen, setIsRoleDialogOpen] = useState(false);
  const [isCreateDialogOpen, setIsCreateDialogOpen] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 10;
  const [users, setUsers] = useState<User[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const usersRef = collection(db, "users");
    const unsubscribe = onSnapshot(
      usersRef,
      (snapshot) => {
        const usersData = snapshot.docs.map(
          (d) => ({ uid: d.id, ...d.data() } as User)
        );
        setUsers(usersData);
        setIsLoading(false);
      },
      () => setIsLoading(false)
    );
    return () => unsubscribe();
  }, []);

  const filteredUsers = users.filter((user) => {
    const matchesSearch =
      user.email?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      user.displayName?.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesRole = roleFilter === "all" || user.role === roleFilter;
    return matchesSearch && matchesRole;
  });

  const totalPages = Math.max(1, Math.ceil(filteredUsers.length / itemsPerPage));
  const paginatedUsers = filteredUsers.slice(
    (currentPage - 1) * itemsPerPage,
    currentPage * itemsPerPage
  );

  const patchUserMutation = useMutation({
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
    onSuccess: () => toast.success("User updated successfully"),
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
    onSuccess: () => toast.success("User deleted successfully"),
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
    if (confirm("Delete this user from Auth and Firestore? This cannot be undone.")) {
      deleteMutation.mutate(userId);
    }
  };

  const handleToggleStatus = (user: User) => {
    const nextActive = !(user.isActive ?? true);
    patchUserMutation.mutate({
      userId: user.uid,
      data: { isActive: nextActive },
    });
  };

  const handleChangeRole = (userId: string, newRole: UserRole) => {
    patchUserMutation.mutate({ userId, data: { role: newRole } });
    setIsRoleDialogOpen(false);
  };

  const handleResetPassword = (email: string) => {
    if (confirm(`Generate password reset link for ${email}?`)) {
      resetPasswordMutation.mutate(email);
    }
  };

  const getRoleColor = (role: string) => {
    switch (role) {
      case "admin":
        return "bg-purple-500/20 text-purple-500";
      case "company":
        return "bg-blue-500/20 text-blue-500";
      case "student":
        return "bg-green-500/20 text-green-500";
      case "university":
        return "bg-yellow-500/20 text-yellow-500";
      case "mentor":
        return "bg-pink-500/20 text-pink-500";
      default:
        return "bg-gray-500/20 text-gray-500";
    }
  };

  const formatDate = (value: User["createdAt"]) => {
    if (!value) return "N/A";
    try {
      const date = typeof value.toDate === "function" ? value.toDate() : new Date(value as unknown as string);
      return date.toLocaleDateString();
    } catch {
      return "N/A";
    }
  };

  return (
    <div className="space-y-6">
      <div className={cn("flex", "flex-col", "sm:flex-row", "justify-between", "items-start", "sm:items-center", "gap-4")}>
        <div>
          <h1 className={cn("text-2xl", "font-bold", "text-white")}>User Management</h1>
          <p className="text-muted-foreground">
            Core control center — all accounts, roles, and access
          </p>
        </div>
        <Button
          onClick={() => setIsCreateDialogOpen(true)}
          className={cn("bg-primary", "hover:bg-primary/90", "text-white")}
        >
          <Plus className={cn("mr-2", "h-4", "w-4")} />
          Create User
        </Button>
      </div>

      <Card className={cn("glass-card", "border-white/5")}>
        <CardContent className="p-6">
          <div className={cn("flex", "flex-col", "gap-4")}>
            <div className="relative">
              <Search className={cn("absolute", "left-3", "top-1/2", "-translate-y-1/2", "text-muted-foreground", "h-4", "w-4")} />
              <Input
                placeholder="Search by email or name..."
                value={searchQuery}
                onChange={(e) => {
                  setSearchQuery(e.target.value);
                  setCurrentPage(1);
                }}
                className={cn("pl-10", "bg-white/5", "border-white/10", "text-white")}
              />
            </div>
            <div className={cn("flex", "flex-wrap", "gap-2")}>
              {ROLE_FILTERS.map(({ value, label }) => (
                <Button
                  key={value}
                  variant={roleFilter === value ? "default" : "outline"}
                  size="sm"
                  onClick={() => {
                    setRoleFilter(value);
                    setCurrentPage(1);
                  }}
                  className={roleFilter === value ? "bg-primary" : "border-white/10 hover:bg-white/5"}
                >
                  {label}
                </Button>
              ))}
            </div>
          </div>
        </CardContent>
      </Card>

      <Card className={cn("glass-card", "border-white/5")}>
        <CardContent className="p-6">
          {isLoading ? (
            <div className={cn("flex", "items-center", "justify-center", "py-12")}>
              <div className={cn("animate-spin", "rounded-full", "h-8", "w-8", "border-b-2", "border-primary")} />
            </div>
          ) : paginatedUsers.length === 0 ? (
            <div className={cn("text-center", "py-12", "text-muted-foreground")}>No users found</div>
          ) : (
            <>
              <div className="overflow-x-auto">
                <Table>
                  <TableHeader>
                    <TableRow className="border-white/10">
                      <TableHead className="text-muted-foreground">Email</TableHead>
                      <TableHead className="text-muted-foreground">Name</TableHead>
                      <TableHead className="text-muted-foreground">Role</TableHead>
                      <TableHead className="text-muted-foreground">Status</TableHead>
                      <TableHead className="text-muted-foreground">Created</TableHead>
                      <TableHead className="text-muted-foreground">Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {paginatedUsers.map((user) => {
                      const isActive = user.isActive ?? true;
                      return (
                        <TableRow key={user.uid} className="border-white/5">
                          <TableCell className={cn("text-white", "font-medium")}>{user.email}</TableCell>
                          <TableCell className="text-muted-foreground">{user.displayName || "N/A"}</TableCell>
                          <TableCell>
                            <span className={cn("px-2 py-1 rounded-full text-xs font-medium", getRoleColor(user.role))}>
                              {user.role}
                            </span>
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
                          <TableCell className="text-muted-foreground">{formatDate(user.createdAt)}</TableCell>
                          <TableCell>
                            <div className={cn("flex", "items-center", "gap-2")}>
                              <Button
                                variant="ghost"
                                size="sm"
                                onClick={() => {
                                  setSelectedUser(user);
                                  setIsRoleDialogOpen(true);
                                }}
                                title="Change role"
                              >
                                <Shield className="h-4 w-4" />
                              </Button>
                              <Button variant="ghost" size="sm" onClick={() => handleResetPassword(user.email)} title="Reset password">
                                <KeyRound className="h-4 w-4" />
                              </Button>
                              <Button variant="ghost" size="sm" onClick={() => handleToggleStatus(user)} title={isActive ? "Suspend" : "Activate"}>
                                {isActive ? <UserX className="h-4 w-4" /> : <UserCheck className="h-4 w-4" />}
                              </Button>
                              <Button
                                variant="ghost"
                                size="sm"
                                onClick={() => handleDelete(user.uid)}
                                className="text-destructive hover:bg-destructive/10"
                                title="Delete"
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
                  Showing {(currentPage - 1) * itemsPerPage + 1} to{" "}
                  {Math.min(currentPage * itemsPerPage, filteredUsers.length)} of {filteredUsers.length} users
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

      <Dialog open={isRoleDialogOpen} onOpenChange={setIsRoleDialogOpen}>
        <DialogContent className={cn("bg-[#13131A]", "border-white/10", "text-white")}>
          <DialogHeader>
            <DialogTitle>Assign Role</DialogTitle>
          </DialogHeader>
          {selectedUser && (
            <div className="space-y-4">
              <div>
                <Label className="text-muted-foreground">Email</Label>
                <p className="text-white">{selectedUser.email}</p>
              </div>
              <div>
                <Label className="text-muted-foreground">Current Role</Label>
                <p className="text-white capitalize">{selectedUser.role}</p>
              </div>
              <div className={cn("grid", "grid-cols-2", "gap-2")}>
                {ASSIGNABLE_ROLES.map((role) => (
                  <Button
                    key={role}
                    variant={selectedUser.role === role ? "default" : "outline"}
                    onClick={() => handleChangeRole(selectedUser.uid, role)}
                    disabled={patchUserMutation.isPending}
                    className={selectedUser.role === role ? "bg-primary" : "border-white/10 hover:bg-white/5"}
                  >
                    {role.charAt(0).toUpperCase() + role.slice(1)}
                  </Button>
                ))}
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>

      <CreateUserDialog
        open={isCreateDialogOpen}
        onOpenChange={setIsCreateDialogOpen}
        allowRoleSelect
        title="Create User Account"
      />
    </div>
  );
}
