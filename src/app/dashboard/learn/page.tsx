"use client";

import { useMemo, Suspense } from "react";
import { useSearchParams } from "next/navigation";
import { useQuery } from "@tanstack/react-query";
import Link from "next/link";
import { BookOpen, ListChecks, Lightbulb } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { PageHeader } from "@/components/student/page-header";
import { useAppStore } from "@/store/use-app-store";
import { getStudentProfile, getInternships } from "@/lib/firestore";
import { rankInternshipsForStudent, getLearningRoadmap } from "@/lib/internship-matching";

function LearnContent() {
  const searchParams = useSearchParams();
  const internshipId = searchParams.get("internship");
  const { user } = useAppStore();

  const { data: profile } = useQuery({
    queryKey: ["student-profile", user?.id],
    queryFn: () => getStudentProfile(user?.id as string),
    enabled: !!user?.id,
  });

  const { data: internships = [] } = useQuery({
    queryKey: ["internships"],
    queryFn: () => getInternships(),
  });

  const focusMatch = useMemo(() => {
    if (!profile) return null;
    const ranked = rankInternshipsForStudent(internships, profile);
    if (internshipId) {
      return ranked.find((m) => m.internship.id === internshipId) || ranked[0];
    }
    return ranked[0];
  }, [profile, internships, internshipId]);

  const roadmap = focusMatch ? getLearningRoadmap(focusMatch, profile!) : null;

  return (
    <div className="space-y-8 pb-16">
      <PageHeader
        title="Learning & Improvement"
        description="Skill gap analysis and AI learning roadmap before you apply."
      />

      {!focusMatch ? (
        <p className="text-muted-foreground">Add skills to your profile to get a personalized roadmap.</p>
      ) : (
        <>
          <Card className="glass-card border-primary/20">
            <CardHeader>
              <CardTitle>Target role: {focusMatch.internship.title}</CardTitle>
              <p className="text-sm text-muted-foreground">
                Current match: {focusMatch.matchPercent}% at {focusMatch.internship.companyName}
              </p>
            </CardHeader>
          </Card>

          {roadmap && (
            <>
              <Card className="glass-card border-white/5">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <BookOpen className="h-5 w-5" /> Skill gaps
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <ul className="list-disc list-inside space-y-2 text-muted-foreground">
                    {roadmap.gaps.map((g) => (
                      <li key={g}>{g}</li>
                    ))}
                  </ul>
                </CardContent>
              </Card>

              <Card className="glass-card border-white/5">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <ListChecks className="h-5 w-5" /> Suggested tasks
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <ul className="space-y-3">
                    {roadmap.tasks.map((t, i) => (
                      <li key={i} className="p-3 rounded-lg bg-white/5 text-sm text-white">
                        {t}
                      </li>
                    ))}
                  </ul>
                </CardContent>
              </Card>

              <Card className="glass-card border-white/5">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Lightbulb className="h-5 w-5 text-yellow-500" /> Project recommendation
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-muted-foreground">{roadmap.projectIdea}</p>
                  <Link href="/dashboard/settings" className="inline-block mt-4">
                    <Button>Add project to portfolio</Button>
                  </Link>
                </CardContent>
              </Card>
            </>
          )}

          <Link href="/dashboard/matches">
            <Button variant="outline" className="border-white/10">
              View all AI matches
            </Button>
          </Link>
        </>
      )}
    </div>
  );
}

export default function LearnPage() {
  return (
    <Suspense fallback={<div className="py-20 text-center">Loading…</div>}>
      <LearnContent />
    </Suspense>
  );
}
