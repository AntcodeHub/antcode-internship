import { calculateIRS } from "@/lib/irs";
import type { StudentProfile } from "@/types";

export interface TalentFilterState {
  search: string;
  minIrs: number;
  maxIrs: number;
  region: string;
  verifiedSkill: string;
  department: string;
}

export const DEFAULT_TALENT_FILTERS: TalentFilterState = {
  search: "",
  minIrs: 0,
  maxIrs: 100,
  region: "all",
  verifiedSkill: "all",
  department: "all",
};

export function getStudentIrs(profile: StudentProfile): number {
  return profile.readinessScore?.total ?? calculateIRS(profile).total;
}

export function getStudentRegion(profile: StudentProfile): string {
  return profile.region?.trim() || profile.university?.trim() || "Unknown";
}

export function filterTalentPool(
  students: StudentProfile[],
  filters: TalentFilterState
): StudentProfile[] {
  const search = filters.search.toLowerCase().trim();

  return students.filter((student) => {
    const irs = getStudentIrs(student);
    if (irs < filters.minIrs || irs > filters.maxIrs) return false;

    if (
      filters.region !== "all" &&
      getStudentRegion(student).toLowerCase() !== filters.region.toLowerCase()
    ) {
      return false;
    }

    if (
      filters.department !== "all" &&
      (student.department || "").toLowerCase() !==
        filters.department.toLowerCase()
    ) {
      return false;
    }

    if (filters.verifiedSkill !== "all") {
      const verified = student.verifiedCertifications ?? [];
      const hasSkill = verified.some(
        (s) => s.toLowerCase() === filters.verifiedSkill.toLowerCase()
      );
      const hasInSkills = (student.skills ?? []).some(
        (s) => s.toLowerCase() === filters.verifiedSkill.toLowerCase()
      );
      if (!hasSkill && !hasInSkills) return false;
    }

    if (search) {
      const haystack = [
        student.fullName,
        student.university,
        student.department,
        student.region,
        ...(student.skills ?? []),
        ...(student.verifiedCertifications ?? []),
      ]
        .join(" ")
        .toLowerCase();
      if (!haystack.includes(search)) return false;
    }

    return true;
  });
}

export function extractFilterOptions(students: StudentProfile[]) {
  const regions = new Set<string>();
  const departments = new Set<string>();
  const skills = new Set<string>();

  for (const s of students) {
    regions.add(getStudentRegion(s));
    if (s.department) departments.add(s.department);
    for (const cert of s.verifiedCertifications ?? []) skills.add(cert);
    for (const skill of s.skills ?? []) skills.add(skill);
  }

  return {
    regions: [...regions].sort(),
    departments: [...departments].sort(),
    skills: [...skills].sort(),
  };
}
