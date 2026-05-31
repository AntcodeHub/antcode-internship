"use client";

import { useMemo } from "react";
import { useQuery } from "@tanstack/react-query";
import Link from "next/link";
import { Sparkles, TrendingUp, Star, MapPin, ArrowRight } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { PageHeader } from "@/components/student/page-header";
import { useAppStore } from "@/store/use-app-store";
import { getStudentProfile, getInternships } from "@/lib/firestore";
import { rankInternshipsForStudent } from "@/lib/internship-matching";

export default function AIMatchesPage() {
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

  const ranked = useMemo(() => {
    if (!profile) return [];
    return rankInternshipsForStudent(internships, profile);
  }, [profile, internships]);

  const recommended = ranked.filter((m) => m.matchPercent >= 60).slice(0, 10);
  const trending = [...ranked].sort((a, b) => {
    const aFeat = a.internship.featured ? 1 : 0;
    const bFeat = b.internship.featured ? 1 : 0;
    return bFeat - aFeat;
  }).slice(0, 5);
  const highMatch = ranked.filter((m) => m.matchPercent >= 75).slice(0, 5);

  const MatchCard = ({ match }: { match: (typeof ranked)[0] }) => (
    <Card className="glass-card border-white/5 hover:border-primary/30 transition-colors">
      <CardContent className="p-5 space-y-3">
        <div className="flex justify-between items-start gap-2">
          <div>
            <h3 className="font-semibold text-white">{match.internship.title}</h3>
            <p className="text-sm text-muted-foreground">{match.internship.companyName}</p>
          </div>
          <span className="text-2xl font-bold text-primary">{match.matchPercent}%</span>
        </div>
        <Progress value={match.matchPercent} className="h-2" />
        <div className="flex flex-wrap gap-2 text-xs text-muted-foreground">
          <MapPin className="h-3 w-3" /> {match.internship.location} · {match.internship.type}
        </div>
        {match.missingSkills.length > 0 && (
          <p className="text-xs text-orange-400">
            Missing: {match.missingSkills.slice(0, 3).join(", ")}
          </p>
        )}
        <div className="flex gap-2">
          <Link href={`/dashboard/learn?internship=${match.internship.id}`} className="flex-1">
            <Button variant="outline" size="sm" className="w-full border-white/10">
              Improve match
            </Button>
          </Link>
          <Link href="/internships">
            <Button size="sm" className="bg-primary">
              Apply <ArrowRight className="h-3 w-3 ml-1" />
            </Button>
          </Link>
        </div>
      </CardContent>
    </Card>
  );

  return (
    <div className="space-y-10 pb-16">
      <PageHeader
        title="AI Internship Matching"
        description="Personalized matches based on your Skill Passport and internship requirements."
      />

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card className="glass-card border-primary/20 bg-primary/5">
          <CardContent className="p-4 flex items-center gap-3">
            <Sparkles className="h-8 w-8 text-primary" />
            <div>
              <p className="text-sm text-muted-foreground">Recommended for you</p>
              <p className="text-2xl font-bold text-white">{recommended.length}</p>
            </div>
          </CardContent>
        </Card>
        <Card className="glass-card border-white/5">
          <CardContent className="p-4 flex items-center gap-3">
            <Star className="h-8 w-8 text-yellow-500" />
            <div>
              <p className="text-sm text-muted-foreground">High match (75%+)</p>
              <p className="text-2xl font-bold text-white">{highMatch.length}</p>
            </div>
          </CardContent>
        </Card>
        <Card className="glass-card border-white/5">
          <CardContent className="p-4 flex items-center gap-3">
            <TrendingUp className="h-8 w-8 text-green-500" />
            <div>
              <p className="text-sm text-muted-foreground">Open roles</p>
              <p className="text-2xl font-bold text-white">{ranked.length}</p>
            </div>
          </CardContent>
        </Card>
      </div>

      <section>
        <h2 className="text-xl font-bold text-white mb-4 flex items-center gap-2">
          <Sparkles className="h-5 w-5 text-primary" /> Recommended for you
        </h2>
        <div className="grid md:grid-cols-2 gap-4">
          {recommended.length === 0 ? (
            <p className="text-muted-foreground">Complete your profile and add skills to get matches.</p>
          ) : (
            recommended.map((m) => <MatchCard key={m.internship.id} match={m} />)
          )}
        </div>
      </section>

      <section>
        <h2 className="text-xl font-bold text-white mb-4">Trending internships</h2>
        <div className="grid md:grid-cols-2 gap-4">
          {trending.map((m) => (
            <MatchCard key={`t-${m.internship.id}`} match={m} />
          ))}
        </div>
      </section>
    </div>
  );
}
