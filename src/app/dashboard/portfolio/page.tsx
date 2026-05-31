"use client";

import { useQuery } from "@tanstack/react-query";
import Link from "next/link";
import { ExternalLink, Download, Github, Share2 } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { PageHeader } from "@/components/student/page-header";
import { useAppStore } from "@/store/use-app-store";
import { getStudentProfile } from "@/lib/firestore";
import { buildSkillPassport } from "@/lib/skill-passport";
import { toast } from "sonner";

export default function PortfolioPage() {
  const { user } = useAppStore();

  const { data: profile } = useQuery({
    queryKey: ["student-profile", user?.id],
    queryFn: () => getStudentProfile(user?.id as string),
    enabled: !!user?.id,
  });

  if (!profile) {
    return <div className="py-20 text-center text-muted-foreground">Loading portfolio…</div>;
  }

  const skills = buildSkillPassport(profile);
  const publicUrl = profile.username ? `/u/${profile.username}` : null;

  const handleCopyLink = () => {
    if (!publicUrl) {
      toast.error("Set a username in Settings first");
      return;
    }
    navigator.clipboard.writeText(`${window.location.origin}${publicUrl}`);
    toast.success("Portfolio link copied");
  };

  return (
    <div className="space-y-8 pb-16">
      <PageHeader
        title="Portfolio Builder"
        description="Auto-generated career portfolio from your Skill Passport."
      >
        <div className="flex gap-2">
          {profile.resumeUrl && (
            <a href={profile.resumeUrl} target="_blank" rel="noopener noreferrer">
              <Button variant="outline" className="border-white/10">
                <Download className="h-4 w-4 mr-2" /> Resume
              </Button>
            </a>
          )}
          <Button onClick={handleCopyLink}>
            <Share2 className="h-4 w-4 mr-2" /> Share link
          </Button>
        </div>
      </PageHeader>

      <Card className="glass-card border-white/5">
        <CardHeader>
          <CardTitle className="text-2xl">{profile.fullName}</CardTitle>
          <p className="text-muted-foreground">{profile.bio || "No bio yet"}</p>
          <p className="text-sm text-primary">
            {profile.university} · {profile.department} · {profile.level}
          </p>
        </CardHeader>
        <CardContent className="space-y-6">
          <div>
            <h3 className="font-semibold text-white mb-2">Skills</h3>
            <div className="flex flex-wrap gap-2">
              {skills.map((s) => (
                <Badge key={s.name} variant="secondary">
                  {s.name} · {s.level}
                </Badge>
              ))}
            </div>
          </div>

          <div>
            <h3 className="font-semibold text-white mb-2">Projects</h3>
            {profile.projects?.length ? (
              profile.projects.map((p) => (
                <div key={p.title} className="mb-3 p-4 bg-white/5 rounded-xl">
                  <p className="font-medium text-white">{p.title}</p>
                  <p className="text-sm text-muted-foreground">{p.description}</p>
                  {p.link && (
                    <a href={p.link} className="text-primary text-sm inline-flex items-center gap-1 mt-1">
                      View <ExternalLink className="h-3 w-3" />
                    </a>
                  )}
                </div>
              ))
            ) : (
              <p className="text-muted-foreground text-sm">Add projects in Settings</p>
            )}
          </div>

          <div className="flex gap-4">
            {profile.githubUrl && (
              <a href={profile.githubUrl} target="_blank" rel="noopener noreferrer">
                <Button variant="outline" size="sm">
                  <Github className="h-4 w-4 mr-2" /> GitHub
                </Button>
              </a>
            )}
            {publicUrl && (
              <Link href={publicUrl} target="_blank">
                <Button variant="outline" size="sm">
                  <ExternalLink className="h-4 w-4 mr-2" /> Public page
                </Button>
              </Link>
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
