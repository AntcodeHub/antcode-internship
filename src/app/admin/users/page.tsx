"use client";

import { useState, useEffect } from "react";
import { useMutation } from "@tanstack/react-query";
import {
  Users,
  Search,
  Shield,
  Ban,
  Trash2,
  ChevronLeft,
  ChevronRight,
  UserCheck,
  UserX,
  KeyRound,
  Plus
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
import { collection, doc, updateDoc, deleteDoc, onSnapshot } from "firebase/firestore";
import { db } from "@/lib/firestore";
import { adminAuth } from "@/lib/firebase-admin";

interface User {
  uid: string;
  email: string;
  role: string;
  displayName?: string;
  isActive?: boolean;
  createdAt?: any;
}

export default function UsersManagement() {
  const [searchQuery, setSearchQuery] = useState("");
  const [roleFilter, setRoleFilter] = useState<string>('all');
  const [selectedUser, setSelectedUser] = useState<User | null>(null);
  const [isRoleDialogOpen, setIsRoleDialogOpen] = useState(false);
  const [isCreateDialogOpen, setIsCreateDialogOpen] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 10;

  // Create user form state
  const [createEmail, setCreateEmail] = useState("");
  const [createPassword, setCreatePassword] = useState("");
  const [createRole, setCreateRole] = useState<string>('student');
  const [createDisplayName, setCreateDisplayName] = useState("");
  const [users, setUsers] = useState<User[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  // Real-time fetch all users
  useEffect(() => {
    const usersRef = collection(db, "users");
    const unsubscribe = onSnapshot(usersRef, (snapshot) => {
      const usersData = snapshot.docs.map(
        (d: any) => ({ uid: d.id, ...d.data() } as User)
      );
      setUsers(usersData);
      setIsLoading(false);
    }, (error) => {
      console.error("Error fetching users:", error);
      setIsLoading(false);
    });

    return () => unsubscribe();
  }, []);

  // Filter users based on search and role
  const filteredUsers = users.filter(user => {
    const matchesSearch = 
      user.email?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      user.displayName?.toLowerCase().includes(searchQuery.toLowerCase());
    
    const matchesRole = roleFilter === 'all' || user.role === roleFilter;
    
    return matchesSearch && matchesRole;
  });

  // Pagination
  const totalPages = Math.ceil(filteredUsers.length / itemsPerPage);
  const paginatedUsers = filteredUsers.slice(
    (currentPage - 1) * itemsPerPage,
    currentPage * itemsPerPage
  );

  // Change role mutation
  const changeRoleMutation = useMutation({
    mutationFn: async ({ userId, newRole }: { userId: string; newRole: string }) => {
      const userRef = doc(db, "users", userId);
      await updateDoc(userRef, { role: newRole });
    },
    onSuccess: () => {
      toast.success("User role updated successfully");
      queryClient.invalidateQueries({ queryKey: ["admin-users"] });
      setIsRoleDialogOpen(false);
    },
    onError: () => {
      toast.error("Failed to update user role");
    },
  });

  // Toggle account status mutation
  const toggleStatusMutation = useMutation({
    mutationFn: async ({ userId, isActive }: { userId: string; isActive: boolean }) => {
      const userRef = doc(db, "users", userId);
      await updateDoc(userRef, { isActive });
    },
    onSuccess: () => {
      toast.success("Account status updated successfully");
      queryClient.invalidateQueries({ queryKey: ["admin-users"] });
    },
    onError: () => {
      toast.error("Failed to update account status");
    },
  });

  // Delete user mutation
  const deleteMutation = useMutation({
    mutationFn: async (userId: string) => {
      const userRef = doc(db, "users", userId);
      await deleteDoc(userRef);
    },
    onSuccess: () => {
      toast.success("User deleted successfully");
      queryClient.invalidateQueries({ queryKey: ["admin-users"] });
    },
    onError: () => {
      toast.error("Failed to delete user");
    },
  });

  // Reset password mutation
  const resetPasswordMutation = useMutation({
    mutationFn: async (email: string) => {
      const link = await adminAuth.generatePasswordResetLink(email);
      return link;
    },
    onSuccess: (link) => {
      toast.success("Password reset link generated");
      console.log("Password reset link:", link);
      // In production, you would send this link via email
      // For now, log it to console
    },
    onError: () => {
      toast.error("Failed to generate password reset link");
    },
  });

  // Create user mutation
  const createUserMutation = useMutation({
    mutationFn: async (userData: { email: string; password: string; role: string; displayName: string }) => {
      const response = await fetch('/api/admin/users', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(userData),
      });
      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.message || 'Failed to create user');
      }
      return response.json();
    },
    onSuccess: () => {
      toast.success("User created successfully");
      queryClient.invalidateQueries({ queryKey: ["admin-users"] });
      setIsCreateDialogOpen(false);
      setCreateEmail("");
      setCreatePassword("");
      setCreateDisplayName("");
    },
    onError: (error: Error) => {
      toast.error(error.message || "Failed to create user");
    },
  });

  const handleDelete = (userId: string) => {
    if (confirm("Are you sure you want to delete this user? This action cannot be undone.")) {
      deleteMutation.mutate(userId);
    }
  };

  const handleToggleStatus = (userId: string, currentStatus: boolean) => {
    toggleStatusMutation.mutate({ userId, isActive: !currentStatus });
  };

  const handleChangeRole = (userId: string, newRole: string) => {
    changeRoleMutation.mutate({ userId, newRole });
  };

  const handleResetPassword = (email: string) => {
    if (confirm(`Send password reset link to ${email}?`)) {
      resetPasswordMutation.mutate(email);
    }
  };

  const handleCreateUser = () => {
    if (!createEmail || !createPassword || !createRole) {
      toast.error("Email, password, and role are required");
      return;
    }
    createUserMutation.mutate({
      email: createEmail,
      password: createPassword,
      role: createRole,
      displayName: createDisplayName,
    });
  };

  const getRoleColor = (role: string) => {
    switch (role) {
      case 'admin':
        return 'bg-purple-500/20 text-purple-500';
      case 'company':
        return 'bg-blue-500/20 text-blue-500';
      case 'student':
        return 'bg-green-500/20 text-green-500';
      case 'university':
        return 'bg-yellow-500/20 text-yellow-500';
      case 'mentor':
        return 'bg-pink-500/20 text-pink-500';
      default:
        return 'bg-gray-500/20 text-gray-500';
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className={cn('flex', 'flex-col', 'sm:flex-row', 'justify-between', 'items-start', 'sm:items-center', 'gap-4')}>
        <div>
          <h1 className={cn('text-2xl', 'font-bold', 'text-white')}>User Management</h1>
          <p className="text-muted-foreground">View and manage all user accounts</p>
        </div>
        <Button
          onClick={() => setIsCreateDialogOpen(true)}
          className={cn('bg-primary', 'hover:bg-primary/90', 'text-white')}
        >
          <Plus className={cn('mr-2', 'h-4', 'w-4')} />
          Create User
        </Button>
      </div>

      {/* Search and Filter */}
      <Card className={cn('glass-card', 'border-white/5')}>
        <CardContent className="p-6">
          <div className={cn('flex', 'flex-col', 'sm:flex-row', 'gap-4')}>
            <div className={cn('relative', 'flex-1')}>
              <Search className={cn('absolute', 'left-3', 'top-1/2', '-translate-y-1/2', 'text-muted-foreground', 'h-4', 'w-4')} />
              <Input
                placeholder="Search by email or name..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className={cn('pl-10', 'bg-white/5', 'border-white/10', 'text-white', 'placeholder:text-muted-foreground')}
              />
            </div>
            <div className={cn('flex', 'gap-2')}>
              <Button
                variant={roleFilter === 'all' ? 'default' : 'outline'}
                onClick={() => setRoleFilter('all')}
                className={roleFilter === 'all' ? 'bg-primary' : 'border-white/10 hover:bg-white/5'}
              >
                All
              </Button>
              <Button
                variant={roleFilter === 'student' ? 'default' : 'outline'}
                onClick={() => setRoleFilter('student')}
                className={roleFilter === 'student' ? 'bg-primary' : 'border-white/10 hover:bg-white/5'}
              >
                Students
              </Button>
              <Button
                variant={roleFilter === 'company' ? 'default' : 'outline'}
                onClick={() => setRoleFilter('company')}
                className={roleFilter === 'company' ? 'bg-primary' : 'border-white/10 hover:bg-white/5'}
              >
                Companies
              </Button>
              <Button
                variant={roleFilter === 'admin' ? 'default' : 'outline'}
                onClick={() => setRoleFilter('admin')}
                className={roleFilter === 'admin' ? 'bg-primary' : 'border-white/10 hover:bg-white/5'}
              >
                Admins
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Users Table */}
      <Card className={cn('glass-card', 'border-white/5')}>
        <CardContent className="p-6">
          {isLoading ? (
            <div className={cn('flex', 'items-center', 'justify-center', 'py-12')}>
              <div className={cn('animate-spin', 'rounded-full', 'h-8', 'w-8', 'border-b-2', 'border-primary')}></div>
            </div>
          ) : paginatedUsers.length === 0 ? (
            <div className={cn('text-center', 'py-12', 'text-muted-foreground')}>
              No users found
            </div>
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
                    {paginatedUsers.map((user) => (
                      <TableRow key={user.uid} className="border-white/5">
                        <TableCell className={cn('text-white', 'font-medium')}>
                          {user.email}
                        </TableCell>
                        <TableCell className="text-muted-foreground">
                          {user.displayName || "N/A"}
                        </TableCell>
                        <TableCell>
                          <span
                            className={cn(
                              "px-2 py-1 rounded-full text-xs font-medium",
                              getRoleColor(user.role)
                            )}
                          >
                            {user.role}
                          </span>
                        </TableCell>
                        <TableCell>
                          <span
                            className={cn(
                              "px-2 py-1 rounded-full text-xs font-medium",
                              user.isActive
                                ? "bg-green-500/20 text-green-500"
                                : "bg-red-500/20 text-red-500"
                            )}
                          >
                            {user.isActive ? "Active" : "Disabled"}
                          </span>
                        </TableCell>
                        <TableCell className="text-muted-foreground">
                          {user.createdAt?.toDate().toLocaleDateString() || "N/A"}
                        </TableCell>
                        <TableCell>
                          <div className={cn('flex', 'items-center', 'gap-2')}>
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => {
                                setSelectedUser(user);
                                setIsRoleDialogOpen(true);
                              }}
                              className={cn('text-white', 'hover:bg-white/5')}
                            >
                              <Shield className={cn('h-4', 'w-4')} />
                            </Button>
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => handleResetPassword(user.email)}
                              className={cn('text-white', 'hover:bg-white/5')}
                            >
                              <KeyRound className={cn('h-4', 'w-4')} />
                            </Button>
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => handleToggleStatus(user.uid, user.isActive || true)}
                              className={cn('text-white', 'hover:bg-white/5')}
                            >
                              {user.isActive ? (
                                <UserX className={cn('h-4', 'w-4')} />
                              ) : (
                                <UserCheck className={cn('h-4', 'w-4')} />
                              )}
                            </Button>
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => handleDelete(user.uid)}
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
                  {Math.min(currentPage * itemsPerPage, filteredUsers.length)} of{" "}
                  {filteredUsers.length} users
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

      {/* Change Role Dialog */}
      <Dialog open={isRoleDialogOpen} onOpenChange={setIsRoleDialogOpen}>
        <DialogContent className={cn('bg-[#13131A]', 'border-white/10', 'text-white')}>
          <DialogHeader>
            <DialogTitle>Change User Role</DialogTitle>
          </DialogHeader>
          {selectedUser && (
            <div className="space-y-4">
              <div>
                <Label className="text-muted-foreground">Email</Label>
                <p className="text-white">{selectedUser.email}</p>
              </div>
              <div>
                <Label className="text-muted-foreground">Current Role</Label>
                <p className="text-white">{selectedUser.role}</p>
              </div>
              <div>
                <Label className="text-muted-foreground">New Role</Label>
                <div className={cn('grid', 'grid-cols-2', 'gap-2', 'mt-2')}>
                  {['student', 'company', 'admin', 'university', 'mentor'].map((role) => (
                    <Button
                      key={role}
                      variant={selectedUser.role === role ? 'default' : 'outline'}
                      onClick={() => handleChangeRole(selectedUser.uid, role)}
                      className={selectedUser.role === role ? 'bg-primary' : 'border-white/10 hover:bg-white/5'}
                    >
                      {role.charAt(0).toUpperCase() + role.slice(1)}
                    </Button>
                  ))}
                </div>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>

      {/* Create User Dialog */}
      <Dialog open={isCreateDialogOpen} onOpenChange={setIsCreateDialogOpen}>
        <DialogContent className={cn('bg-[#13131A]', 'border-white/10', 'text-white', 'max-w-md')}>
          <DialogHeader>
            <DialogTitle>Create New User</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <div>
              <Label className="text-muted-foreground">Email</Label>
              <Input
                type="email"
                value={createEmail}
                onChange={(e) => setCreateEmail(e.target.value)}
                className={cn('bg-white/5', 'border-white/10', 'text-white')}
                placeholder="user@example.com"
              />
            </div>
            <div>
              <Label className="text-muted-foreground">Password</Label>
              <Input
                type="password"
                value={createPassword}
                onChange={(e) => setCreatePassword(e.target.value)}
                className={cn('bg-white/5', 'border-white/10', 'text-white')}
                placeholder="••••••••"
              />
            </div>
            <div>
              <Label className="text-muted-foreground">Display Name</Label>
              <Input
                type="text"
                value={createDisplayName}
                onChange={(e) => setCreateDisplayName(e.target.value)}
                className={cn('bg-white/5', 'border-white/10', 'text-white')}
                placeholder="John Doe"
              />
            </div>
            <div>
              <Label className="text-muted-foreground">Role</Label>
              <div className={cn('grid', 'grid-cols-2', 'gap-2', 'mt-2')}>
                {['student', 'company', 'admin', 'university', 'mentor'].map((role) => (
                  <Button
                    key={role}
                    variant={createRole === role ? 'default' : 'outline'}
                    onClick={() => setCreateRole(role)}
                    className={createRole === role ? 'bg-primary' : 'border-white/10 hover:bg-white/5'}
                  >
                    {role.charAt(0).toUpperCase() + role.slice(1)}
                  </Button>
                ))}
              </div>
            </div>
            <Button
              onClick={handleCreateUser}
              disabled={createUserMutation.isPending}
              className={cn('w-full', 'bg-primary', 'hover:bg-primary/90')}
            >
              {createUserMutation.isPending ? 'Creating...' : 'Create User'}
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
