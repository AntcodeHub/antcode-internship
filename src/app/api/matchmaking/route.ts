import { NextResponse } from 'next/server';
import { adminDb } from '@/lib/firebase-admin';
import { Query } from 'firebase-admin/firestore';
import { StudentProfile } from '@/types';

interface MatchRequest {
  userId?: string;
  skills: string[];
  preferredRole?: 'frontend' | 'backend' | 'fullstack' | 'designer' | 'mobile';
  projectIdea?: string;
  region?: string;
  university?: string;
}

interface MatchedStudent extends StudentProfile {
  compatibilityScore: number;
  complementarySkills: string[];
  sharedSkills: string[];
}

export async function POST(request: Request) {
  try {
    const body: MatchRequest = await request.json();

    if (!body.skills || !Array.isArray(body.skills)) {
      return NextResponse.json({ message: 'Skills are required and must be an array' }, { status: 400 });
    }

    const { skills, preferredRole, projectIdea, region, university, userId } = body;

    let query: Query = adminDb.collection('student_profiles');

    // Add filters if provided
    if (region) {
      query = query.where('region', '==', region);
    }
    if (university) {
      query = query.where('university', '==', university);
    }

    const querySnapshot = await query.get();
    const potentialMatches: MatchedStudent[] = [];

    querySnapshot.forEach((doc) => {
      const student = doc.data() as StudentProfile;

      // Exclude the requesting user
      if (userId && student.userId === userId) return;

      const studentSkills = student.skills || [];

      // Calculate skill overlap and complementarity
      const sharedSkills = skills.filter(skill => studentSkills.includes(skill));
      const complementarySkills = studentSkills.filter(skill => !skills.includes(skill));

      // Calculate compatibility score (0-100)
      let compatibilityScore = 0;

      // Complementary skills weight (40%)
      compatibilityScore += Math.min((complementarySkills.length / 5) * 40, 40);

      // Shared skills weight (20%) - some common ground is good
      compatibilityScore += Math.min((sharedSkills.length / 3) * 20, 20);

      // Readiness score weight (25%)
      compatibilityScore += (student.readinessScore?.total || 0) * 0.25;

      // Role complementarity weight (15%)
      const roleComplementarity = calculateRoleComplementarity(preferredRole, student.department);
      compatibilityScore += roleComplementarity * 15;

      // Region bonus (5%)
      if (region && student.region === region) {
        compatibilityScore += 5;
      }

      // University bonus (5%)
      if (university && student.university === university) {
        compatibilityScore += 5;
      }

      if (compatibilityScore > 30) { // Minimum threshold
        potentialMatches.push({
          ...student,
          compatibilityScore: Math.round(compatibilityScore),
          complementarySkills,
          sharedSkills,
        });
      }
    });

    // Sort by compatibility score
    potentialMatches.sort((a, b) => b.compatibilityScore - a.compatibilityScore);

    const topMatches = potentialMatches.slice(0, 10);

    await adminDb.collection('ai_match_logs').add({
      requestedBy: userId || null,
      skills,
      preferredRole: preferredRole || null,
      matchCount: potentialMatches.length,
      topMatchIds: topMatches.map((m) => m.userId),
      flaggedIncorrect: false,
      createdAt: new Date(),
    });

    return NextResponse.json({
      matches: topMatches,
      totalMatches: potentialMatches.length,
      searchCriteria: { skills, preferredRole, region, university },
    });

  } catch (error) {
    console.error('Error finding matches:', error);
    return NextResponse.json({ message: 'Error finding matches' }, { status: 500 });
  }
}

function calculateRoleComplementarity(preferredRole: string | undefined, studentDepartment: string): number {
  if (!preferredRole) return 0.5;
  
  const roleMap: Record<string, string[]> = {
    frontend: ['backend', 'fullstack', 'mobile'],
    backend: ['frontend', 'fullstack', 'devops'],
    fullstack: ['design', 'mobile', 'devops'],
    designer: ['frontend', 'mobile', 'product'],
    mobile: ['backend', 'design', 'frontend'],
  };
  
  const complementaryDepartments = roleMap[preferredRole] || [];
  return complementaryDepartments.includes(studentDepartment.toLowerCase()) ? 1 : 0.3;
}
