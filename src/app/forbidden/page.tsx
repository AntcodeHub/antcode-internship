"use client";

import { Button } from "@/components/ui/button";
import { ShieldAlert, Home, LogOut } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useAppStore } from "@/store/use-app-store";
import { logOut } from "@/lib/auth";
import { toast } from "sonner";

export default function ForbiddenPage() {
  const router = useRouter();
  const { user } = useAppStore();

  const handleLogout = async () => {
    try {
      await logOut();
      toast.success("Logged out successfully");
      router.replace('/');
    } catch (error) {
      toast.error("Failed to logout");
    }
  };

  const getRedirectPath = () => {
    if (!user) return '/';
    if (user.role === 'student') return '/dashboard';
    if (user.role === 'company') return '/dashboard/company';
    if (user.role === 'university') return '/dashboard/university';
    if (user.role === 'mentor') return '/dashboard/mentor';
    if (user.role === 'admin') return '/admin';
    return '/';
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-6 bg-surface">
      <div className="max-w-md w-full">
        <div className="glass-card border-white/5 rounded-2xl p-8 text-center">
          <div className="w-16 h-16 bg-destructive/10 rounded-full flex items-center justify-center mx-auto mb-6">
            <ShieldAlert className="text-destructive w-8 h-8" />
          </div>
          
          <h1 className="text-3xl font-bold font-heading mb-2">Access Denied</h1>
          <p className="text-muted-foreground mb-8">
            You don't have permission to access this page. This area is restricted to specific user roles.
          </p>

          <div className="space-y-4">
            <Link href={getRedirectPath()} className="block">
              <Button className="w-full bg-primary hover:bg-primary/90 text-white h-12 font-bold">
                <Home className="mr-2 h-5 w-5" />
                Go to Dashboard
              </Button>
            </Link>
            
            <Link href="/" className="block">
              <Button variant="outline" className="w-full border-white/10 hover:bg-white/5 h-12 font-bold">
                Return Home
              </Button>
            </Link>

            {user && (
              <Button
                variant="ghost"
                className="w-full h-12 font-bold text-muted-foreground hover:text-destructive"
                onClick={handleLogout}
              >
                <LogOut className="mr-2 h-5 w-5" />
                Sign Out
              </Button>
            )}
          </div>

          <div className="mt-8 pt-6 border-t border-white/5">
            <p className="text-xs text-muted-foreground">
              If you believe this is an error, please contact your administrator.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
