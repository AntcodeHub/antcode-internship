"use client";

import { useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import { 
  LayoutDashboard, 
  Users, 
  Building2, 
  Briefcase, 
  FileText, 
  BarChart3, 
  Bell, 
  Settings, 
  LogOut,
  Menu,
  X,
  GraduationCap,
  UserCog,
  Shield,
  Brain,
  ScrollText,
  Trophy,
  Newspaper
} from "lucide-react";
import { cn } from "@/lib/utils";
import { useAppStore } from "@/store/use-app-store";
import { logOut } from "@/lib/auth";
import { toast } from "sonner";
import Link from "next/link";
import { useProtectedRoute } from "@/hooks/use-protected-route";

const sidebarItems = [
  { icon: LayoutDashboard, label: "Dashboard", href: "/admin" },
  { icon: Shield, label: "All Users", href: "/admin/users" },
  { icon: Users, label: "Students", href: "/admin/students" },
  { icon: Building2, label: "Companies", href: "/admin/companies" },
  { icon: GraduationCap, label: "Universities", href: "/admin/universities" },
  { icon: UserCog, label: "Mentors", href: "/admin/mentors" },
  { icon: Briefcase, label: "Internships", href: "/admin/internships" },
  { icon: FileText, label: "Applications", href: "/admin/applications" },
  { icon: BarChart3, label: "Analytics", href: "/admin/analytics" },
  { icon: Brain, label: "AI Monitor", href: "/admin/ai-monitoring" },
  { icon: Trophy, label: "Leaderboard", href: "/admin/leaderboard" },
  { icon: ScrollText, label: "Moderation", href: "/admin/moderation" },
  { icon: Newspaper, label: "Content", href: "/admin/content" },
  { icon: Bell, label: "Notifications", href: "/admin/notifications" },
  { icon: Settings, label: "Settings", href: "/admin/settings" },
];

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const pathname = usePathname();
  const router = useRouter();
  const { user, clearStore } = useAppStore();
  useProtectedRoute();

  const handleLogout = async () => {
    try {
      await logOut();
      clearStore(); // Clear the store to remove persisted user data
      toast.success("Logged out successfully");
      router.push("/");
    } catch (error) {
      toast.error("Failed to logout");
    }
  };

  return (
    <div className="min-h-screen bg-[#0B0B0F]">
      {/* Mobile menu button */}
      <button
        onClick={() => setIsSidebarOpen(!isSidebarOpen)}
        className="lg:hidden fixed top-4 left-4 z-50 p-2 bg-primary rounded-lg text-white"
      >
        {isSidebarOpen ? <X size={24} /> : <Menu size={24} />}
      </button>

      {/* Sidebar */}
      <aside
        className={cn(
          "fixed top-0 left-0 h-full w-64 bg-[#13131A] border-r border-white/5 z-40 transform transition-transform duration-300 ease-in-out",
          isSidebarOpen ? "translate-x-0" : "-translate-x-full",
          "lg:translate-x-0"
        )}
      >
        <div className="flex flex-col h-full">
          {/* Logo */}
          <div className="p-6 border-b border-white/5">
            <h1 className="text-2xl font-bold font-heading text-white">
              AntCode<span className="text-primary">.Admin</span>
            </h1>
          </div>

          {/* Navigation */}
          <nav className="flex-1 p-4 space-y-2 overflow-y-auto">
            {sidebarItems.map((item) => {
              const Icon = item.icon;
              const isActive = pathname === item.href;
              
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setIsSidebarOpen(false)}
                  className={cn(
                    "flex items-center gap-3 px-4 py-3 rounded-lg transition-all duration-200",
                    isActive
                      ? "bg-primary text-white shadow-lg shadow-primary/20"
                      : "text-muted-foreground hover:bg-white/5 hover:text-white"
                  )}
                >
                  <Icon size={20} />
                  <span className="font-medium">{item.label}</span>
                </Link>
              );
            })}
          </nav>

          {/* User Info & Logout */}
          <div className="p-4 border-t border-white/5">
            <div className="mb-4 px-4">
              <p className="text-sm text-muted-foreground">Logged in as</p>
              <p className="text-white font-medium truncate">{user?.email}</p>
            </div>
            <button
              onClick={handleLogout}
              className="flex items-center gap-3 w-full px-4 py-3 rounded-lg text-muted-foreground hover:bg-white/5 hover:text-destructive transition-all duration-200"
            >
              <LogOut size={20} />
              <span className="font-medium">Logout</span>
            </button>
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <main className="lg:ml-64 min-h-screen">
        {/* Header */}
        <header className="bg-[#13131A] border-b border-white/5 px-6 py-4">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-xl font-bold text-white">
                {sidebarItems.find(item => item.href === pathname)?.label || "Admin Dashboard"}
              </h2>
            </div>
            <div className="flex items-center gap-4">
              <div className="w-10 h-10 bg-primary/20 rounded-full flex items-center justify-center">
                <span className="text-primary font-bold">
                  {user?.displayName?.charAt(0).toUpperCase() || "A"}
                </span>
              </div>
            </div>
          </div>
        </header>

        {/* Page Content */}
        <div className="p-6">{children}</div>
      </main>

      {/* Overlay for mobile */}
      {isSidebarOpen && (
        <div
          onClick={() => setIsSidebarOpen(false)}
          className="fixed inset-0 bg-black/50 z-30 lg:hidden"
        />
      )}
    </div>
  );
}
