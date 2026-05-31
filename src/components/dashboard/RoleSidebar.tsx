"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  LayoutDashboard,
  Briefcase,
  User,
  FileText,
  LogOut,
  GraduationCap,
  Brain,
  Trophy,
  Sparkles,
  BarChart3,
  Kanban,
  Building2,
  School,
  ExternalLink,
  Users,
  Award,
  Target,
  BookOpen,
  LineChart,
  Bell,
  MessageSquare,
  Search,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { logOut } from "@/lib/auth";
import { useQuery } from "@tanstack/react-query";
import { getStudentProfile } from "@/lib/firestore";
import { useAppStore } from "@/store/use-app-store";
import { toast } from "sonner";

const studentMenu = [
  { icon: LayoutDashboard, label: "Overview", href: "/dashboard" },
  { icon: Award, label: "Skill Passport", href: "/dashboard/skill-passport" },
  { icon: Sparkles, label: "AI Matches", href: "/dashboard/matches" },
  { icon: Search, label: "Discover", href: "/internships" },
  { icon: FileText, label: "Applications", href: "/dashboard/applications" },
  { icon: LineChart, label: "Progress", href: "/dashboard/progress" },
  { icon: BookOpen, label: "Learn", href: "/dashboard/learn" },
  { icon: Brain, label: "Assessments", href: "/dashboard/assessments" },
  { icon: Trophy, label: "Challenges", href: "/dashboard/challenges" },
  { icon: Target, label: "Portfolio", href: "/dashboard/portfolio" },
  { icon: BarChart3, label: "Analytics", href: "/dashboard/analytics" },
  { icon: Sparkles, label: "AI Coach", href: "/dashboard/ai-coach" },
  { icon: Users, label: "Find Team", href: "/dashboard/matchmaking" },
  { icon: Bell, label: "Notifications", href: "/dashboard/notifications" },
  { icon: MessageSquare, label: "Messages", href: "/dashboard/messages" },
  { icon: User, label: "Settings", href: "/dashboard/settings" },
];

const companyMenu = [
  { icon: LayoutDashboard, label: "Overview", href: "/dashboard/company" },
  { icon: BarChart3, label: "Talent Analytics", href: "/dashboard/company/talent" },
  { icon: Kanban, label: "ATS Pipeline", href: "/dashboard/company/ats" },
  { icon: Briefcase, label: "Browse Internships", href: "/internships" },
];

const universityMenu = [
  { icon: School, label: "Institution Overview", href: "/dashboard/university" },
  { icon: BarChart3, label: "Placement Analytics", href: "/dashboard/university" },
];

export default function RoleSidebar() {
  const pathname = usePathname();
  const router = useRouter();
  const { user, clearStore } = useAppStore();
  const role = user?.role ?? "student";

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

  const menuItems =
    role === "company"
      ? companyMenu
      : role === "university"
        ? universityMenu
        : studentMenu;

  const portalLabel =
    role === "company"
      ? "Company Portal"
      : role === "university"
        ? "University Portal"
        : "Student Portal";

  const { data: profile } = useQuery({
    queryKey: ["student-profile", user?.id],
    queryFn: () => getStudentProfile(user?.id as string),
    enabled: !!user?.id && role === "student",
  });

  return (
    <aside className="w-64 bg-surface border-r border-white/5 h-screen sticky top-0 flex flex-col pt-8">
      <div className="px-6 mb-6">
        <Link href="/" className="flex items-center gap-2">
          <div className="w-8 h-8 bg-primary rounded-lg flex items-center justify-center">
            {role === "company" ? (
              <Building2 className="text-white w-5 h-5" />
            ) : role === "university" ? (
              <School className="text-white w-5 h-5" />
            ) : (
              <GraduationCap className="text-white w-5 h-5" />
            )}
          </div>
          <span className="text-xl font-bold font-heading tracking-tighter">
            AntCode<span className="text-primary">.</span>
          </span>
        </Link>
        <p className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground mt-3">
          {portalLabel}
        </p>
      </div>

      <nav className="flex-1 px-4 space-y-2">
        {menuItems.map((item) => {
          const active =
            pathname === item.href ||
            (item.href !== "/dashboard" &&
              item.href !== "/dashboard/university" &&
              pathname.startsWith(item.href));

          return (
            <Link
              key={item.href + item.label}
              href={item.href}
              className={cn(
                "flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-200 group",
                active
                  ? "bg-primary text-white shadow-lg shadow-primary/20"
                  : "text-muted-foreground hover:bg-white/5 hover:text-white"
              )}
            >
              <item.icon
                size={20}
                className={cn(
                  active ? "text-white" : "group-hover:text-primary transition-colors"
                )}
              />
              <span className="font-medium">{item.label}</span>
            </Link>
          );
        })}
      </nav>

      <div className="p-4 border-t border-white/5 space-y-2">
        {profile?.username && role === "student" && (
          <Link
            href={`/u/${profile.username}`}
            target="_blank"
            className="flex items-center gap-3 px-4 py-3 w-full rounded-xl text-xs font-bold uppercase tracking-widest text-primary hover:bg-primary/10 transition-all border border-primary/20 mb-2"
          >
            <ExternalLink size={16} />
            <span>Public Portfolio</span>
          </Link>
        )}
        <button
          onClick={handleLogout}
          className="flex items-center gap-3 px-4 py-3 w-full rounded-xl text-muted-foreground hover:bg-destructive/10 hover:text-destructive transition-all"
        >
          <LogOut size={20} />
          <span className="font-medium">Logout</span>
        </button>
      </div>
    </aside>
  );
}
