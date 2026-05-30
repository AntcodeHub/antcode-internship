"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { 
  LayoutDashboard, 
  Briefcase, 
  User, 
  FileText, 
  Settings, 
  LogOut,
  GraduationCap,
  Brain,
  Users,
  Target,
  Trophy,
  Sparkles
} from "lucide-react";
import { cn } from "@/lib/utils";
import { logOut } from "@/lib/auth";

const menuItems = [
  { icon: LayoutDashboard, label: "Overview", href: "/dashboard" },
  { icon: Sparkles, label: "AI Coach", href: "/dashboard/ai-coach" },
  { icon: User, label: "My Profile", href: "/dashboard/settings" },
  { icon: Brain, label: "Assessments", href: "/dashboard/assessments" },
  { icon: Trophy, label: "Challenges", href: "/dashboard/challenges" },
  { icon: Briefcase, label: "Opportunities", href: "/internships" },
  { icon: FileText, label: "Applications", href: "/dashboard/applications" },
  { icon: Settings, label: "Settings", href: "/dashboard/settings" },
];

import { useQuery } from "@tanstack/react-query";
import { getStudentProfile } from "@/lib/firestore";
import { useAppStore } from "@/store/use-app-store";

export default function DashboardSidebar() {
  const pathname = usePathname();
  const { user } = useAppStore();

  const { data: profile } = useQuery({
    queryKey: ["student-profile", user?.id],
    queryFn: () => getStudentProfile(user?.id as string),
    enabled: !!user?.id,
  });

  return (
    <aside className="w-64 bg-surface border-r border-white/5 h-screen sticky top-0 flex flex-col pt-8">
      <div className="px-6 mb-10">
        <Link href="/" className="flex items-center gap-2">
          <div className="w-8 h-8 bg-primary rounded-lg flex items-center justify-center">
            <GraduationCap className="text-white w-5 h-5" />
          </div>
          <span className="text-xl font-bold font-heading tracking-tighter">
            AntCode<span className="text-primary">.</span>
          </span>
        </Link>
      </div>

      <nav className="flex-1 px-4 space-y-2">
        {menuItems.map((item) => (
          <Link
            key={item.href}
            href={item.href}
            className={cn(
              "flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-200 group",
              pathname === item.href 
                ? "bg-primary text-white shadow-lg shadow-primary/20" 
                : "text-muted-foreground hover:bg-white/5 hover:text-white"
            )}
          >
            <item.icon size={20} className={cn(
              pathname === item.href ? "text-white" : "group-hover:text-primary transition-colors"
            )} />
            <span className="font-medium">{item.label}</span>
          </Link>
        ))}
      </nav>

      <div className="p-4 border-t border-white/5 space-y-2">
        {profile?.username && (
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
          onClick={logOut}
          className="flex items-center gap-3 px-4 py-3 w-full rounded-xl text-muted-foreground hover:bg-destructive/10 hover:text-destructive transition-all"
        >
          <LogOut size={20} />
          <span className="font-medium">Logout</span>
        </button>
      </div>
    </aside>
  );
}
