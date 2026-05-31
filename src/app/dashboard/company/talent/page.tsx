"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import {
  BarChart3,
  Search,
  Filter,
  Loader2,
  MapPin,
  ShieldCheck,
  ExternalLink,
} from "lucide-react";
import { useQuery } from "@tanstack/react-query";
import { getAllStudentProfiles } from "@/lib/firestore";
import { useAppStore } from "@/store/use-app-store";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Progress } from "@/components/ui/progress";
import {
  DEFAULT_TALENT_FILTERS,
  extractFilterOptions,
  filterTalentPool,
  getStudentIrs,
  getStudentRegion,
  type TalentFilterState,
} from "@/lib/talent-filters";
import { getReputationTier } from "@/lib/irs";

export default function TalentAnalyticsPage() {
  const { user } = useAppStore();
  const [filters, setFilters] = useState<TalentFilterState>(DEFAULT_TALENT_FILTERS);

  const { data: students, isLoading } = useQuery({
    queryKey: ["talent-pool"],
    queryFn: getAllStudentProfiles,
    enabled: !!user?.id && user.role === "company",
  });

  const options = useMemo(
    () => extractFilterOptions(students ?? []),
    [students]
  );

  const filtered = useMemo(
    () => filterTalentPool(students ?? [], filters),
    [students, filters]
  );

  const avgIrs = filtered.length
    ? Math.round(
        filtered.reduce((s, p) => s + getStudentIrs(p), 0) / filtered.length
      )
    : 0;

  if (user?.role !== "company") {
    return (
      <div className="text-center py-20">
        <p className="text-muted-foreground">Talent Analytics is for company accounts only.</p>
        <Link href="/dashboard" className="text-primary font-bold mt-4 inline-block">
          Back to dashboard
        </Link>
      </div>
    );
  }

  return (
    <div className="space-y-10 max-w-7xl mx-auto">
      <div>
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-primary/10 text-primary text-xs font-bold border border-primary/20 mb-4">
          <BarChart3 size={14} /> TALENT ANALYTICS
        </div>
        <h1 className="text-4xl font-bold font-heading tracking-tight">
          Discover Top Talent
        </h1>
        <p className="text-muted-foreground text-lg mt-2">
          Filter students by IRS, verified skills, and region (institution).
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <Card className="glass-card border-white/5">
          <CardContent className="p-6">
            <p className="text-xs font-bold text-muted-foreground uppercase">Matches</p>
            <p className="text-3xl font-bold mt-1">{filtered.length}</p>
          </CardContent>
        </Card>
        <Card className="glass-card border-white/5">
          <CardContent className="p-6">
            <p className="text-xs font-bold text-muted-foreground uppercase">Avg IRS</p>
            <p className="text-3xl font-bold mt-1 text-primary">{avgIrs}%</p>
          </CardContent>
        </Card>
        <Card className="glass-card border-white/5">
          <CardContent className="p-6">
            <p className="text-xs font-bold text-muted-foreground uppercase">Pool size</p>
            <p className="text-3xl font-bold mt-1">{students?.length ?? 0}</p>
          </CardContent>
        </Card>
      </div>

      <Card className="glass-card border-white/5">
        <CardHeader>
          <CardTitle className="flex items-center gap-2 font-heading">
            <Filter size={18} /> Filters
          </CardTitle>
          <CardDescription>Refine your talent search in real time.</CardDescription>
        </CardHeader>
        <CardContent className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="relative lg:col-span-2">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" size={16} />
            <Input
              placeholder="Search name, skills, university..."
              className="pl-10 bg-white/5 border-white/10 rounded-xl"
              value={filters.search}
              onChange={(e) =>
                setFilters((f) => ({ ...f, search: e.target.value }))
              }
            />
          </div>

          <div className="space-y-1">
            <p className="text-[10px] font-bold uppercase text-muted-foreground">Min IRS: {filters.minIrs}%</p>
            <input
              type="range"
              min={0}
              max={100}
              value={filters.minIrs}
              onChange={(e) =>
                setFilters((f) => ({
                  ...f,
                  minIrs: Number(e.target.value),
                }))
              }
              className="w-full accent-primary"
            />
          </div>

          <div className="space-y-1">
            <p className="text-[10px] font-bold uppercase text-muted-foreground">Max IRS: {filters.maxIrs}%</p>
            <input
              type="range"
              min={0}
              max={100}
              value={filters.maxIrs}
              onChange={(e) =>
                setFilters((f) => ({
                  ...f,
                  maxIrs: Number(e.target.value),
                }))
              }
              className="w-full accent-primary"
            />
          </div>

          <Select
            value={filters.region}
            onValueChange={(v) =>
              setFilters((f) => ({ ...f, region: v ?? "all" }))
            }
          >
            <SelectTrigger className="bg-white/5 border-white/10 rounded-xl">
              <SelectValue placeholder="Region / Institution" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All regions</SelectItem>
              {options.regions.map((r) => (
                <SelectItem key={r} value={r}>
                  {r}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>

          <Select
            value={filters.verifiedSkill}
            onValueChange={(v) =>
              setFilters((f) => ({ ...f, verifiedSkill: v ?? "all" }))
            }
          >
            <SelectTrigger className="bg-white/5 border-white/10 rounded-xl">
              <SelectValue placeholder="Verified skill" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All skills</SelectItem>
              {options.skills.map((s) => (
                <SelectItem key={s} value={s}>
                  {s}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>

          <Select
            value={filters.department}
            onValueChange={(v) =>
              setFilters((f) => ({ ...f, department: v ?? "all" }))
            }
          >
            <SelectTrigger className="bg-white/5 border-white/10 rounded-xl">
              <SelectValue placeholder="Department" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All departments</SelectItem>
              {options.departments.map((d) => (
                <SelectItem key={d} value={d}>
                  {d}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>

          <Button
            variant="outline"
            className="rounded-xl border-white/10"
            onClick={() => setFilters(DEFAULT_TALENT_FILTERS)}
          >
            Reset filters
          </Button>
        </CardContent>
      </Card>

      {isLoading ? (
        <div className="flex justify-center py-20">
          <Loader2 className="w-8 h-8 animate-spin text-primary" />
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {filtered.map((student) => {
            const irs = getStudentIrs(student);
            const tier = getReputationTier(irs);
            return (
              <Card
                key={student.userId}
                className="glass-card border-white/5 hover:border-primary/20 transition-all"
              >
                <CardContent className="p-6 space-y-4">
                  <div className="flex justify-between items-start gap-4">
                    <div>
                      <h3 className="font-bold text-lg">{student.fullName || "Student"}</h3>
                      <p className="text-sm text-muted-foreground flex items-center gap-1 mt-1">
                        <MapPin size={14} className="text-primary" />
                        {getStudentRegion(student)} · {student.department || "—"}
                      </p>
                    </div>
                    <Badge className="rounded-lg">{tier}</Badge>
                  </div>

                  <div className="space-y-2">
                    <div className="flex justify-between text-xs font-bold">
                      <span className="text-muted-foreground uppercase">IRS</span>
                      <span>{irs}%</span>
                    </div>
                    <Progress value={irs} className="h-2" />
                  </div>

                  <div className="flex flex-wrap gap-2">
                    {(student.verifiedCertifications ?? []).slice(0, 4).map((cert) => (
                      <Badge
                        key={cert}
                        variant="outline"
                        className="text-[10px] border-success/30 text-success"
                      >
                        <ShieldCheck size={10} className="mr-1" />
                        {cert}
                      </Badge>
                    ))}
                    {(student.skills ?? []).slice(0, 3).map((skill) => (
                      <Badge key={skill} variant="secondary" className="text-[10px]">
                        {skill}
                      </Badge>
                    ))}
                  </div>

                  {student.username && (
                    <Link
                      href={`/u/${student.username}`}
                      target="_blank"
                      className="inline-flex items-center gap-1 text-sm font-bold text-primary hover:underline"
                    >
                      View portfolio <ExternalLink size={14} />
                    </Link>
                  )}
                </CardContent>
              </Card>
            );
          })}

          {!filtered.length && (
            <div className="md:col-span-2 text-center py-16 text-muted-foreground">
              No students match your filters. Try lowering the minimum IRS or broadening region.
            </div>
          )}
        </div>
      )}
    </div>
  );
}
