"use client";

import { useState } from "react";
import { useMutation } from "@tanstack/react-query";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { toast } from "sonner";
import { adminFetch } from "@/lib/admin-fetch";
import { UserRole } from "@/types";

interface CreateUserDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  role?: UserRole;
  allowRoleSelect?: boolean;
  title: string;
  nameLabel?: string;
  namePlaceholder?: string;
  onSuccess?: () => void;
}

const CREATABLE_ROLES: UserRole[] = [
  "student",
  "company",
  "university",
  "mentor",
  "admin",
];

export function CreateUserDialog({
  open,
  onOpenChange,
  role: fixedRole = "student",
  allowRoleSelect = false,
  title,
  nameLabel = "Display Name",
  namePlaceholder = "Full name",
  onSuccess,
}: CreateUserDialogProps) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [displayName, setDisplayName] = useState("");
  const [selectedRole, setSelectedRole] = useState<UserRole>(fixedRole);
  const role = allowRoleSelect ? selectedRole : fixedRole;

  const createMutation = useMutation({
    mutationFn: async () => {
      const response = await adminFetch("/api/admin/users", {
        method: "POST",
        body: JSON.stringify({ email, password, role, displayName }),
      });
      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.message || "Failed to create user");
      }
      return response.json();
    },
    onSuccess: () => {
      toast.success("Account created successfully");
      setEmail("");
      setPassword("");
      setDisplayName("");
      onOpenChange(false);
      onSuccess?.();
    },
    onError: (error: Error) => {
      toast.error(error.message || "Failed to create account");
    },
  });

  const handleSubmit = () => {
    if (!email || !password) {
      toast.error("Email and password are required");
      return;
    }
    createMutation.mutate();
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className={cn("bg-[#13131A]", "border-white/10", "text-white", "max-w-md")}>
        <DialogHeader>
          <DialogTitle>{title}</DialogTitle>
        </DialogHeader>
        <div className="space-y-4">
          <div>
            <Label className="text-muted-foreground">Email</Label>
            <Input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className={cn("bg-white/5", "border-white/10", "text-white", "mt-1")}
              placeholder="user@example.com"
            />
          </div>
          <div>
            <Label className="text-muted-foreground">Password</Label>
            <Input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className={cn("bg-white/5", "border-white/10", "text-white", "mt-1")}
              placeholder="••••••••"
            />
          </div>
          <div>
            <Label className="text-muted-foreground">{nameLabel}</Label>
            <Input
              type="text"
              value={displayName}
              onChange={(e) => setDisplayName(e.target.value)}
              className={cn("bg-white/5", "border-white/10", "text-white", "mt-1")}
              placeholder={namePlaceholder}
            />
          </div>
          {allowRoleSelect && (
            <div>
              <Label className="text-muted-foreground">Role</Label>
              <div className={cn("grid", "grid-cols-2", "gap-2", "mt-2")}>
                {CREATABLE_ROLES.map((r) => (
                  <Button
                    key={r}
                    type="button"
                    variant={selectedRole === r ? "default" : "outline"}
                    onClick={() => setSelectedRole(r)}
                    className={selectedRole === r ? "bg-primary" : "border-white/10 hover:bg-white/5"}
                  >
                    {r.charAt(0).toUpperCase() + r.slice(1)}
                  </Button>
                ))}
              </div>
            </div>
          )}
          <Button
            onClick={handleSubmit}
            disabled={createMutation.isPending}
            className={cn("w-full", "bg-primary", "hover:bg-primary/90")}
          >
            {createMutation.isPending ? "Creating..." : "Create Account"}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
