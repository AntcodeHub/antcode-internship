import { NextResponse } from 'next/server';
import { adminDb } from '@/lib/firebase-admin';
import { requireAdmin } from '@/lib/admin-api-auth';
import { StudentProfile } from '@/types';

export async function GET(request: Request) {
  const authResult = await requireAdmin(request);
  if (authResult.error) return authResult.error;

  const configSnap = await adminDb.collection('settings').doc('leaderboard').get();
  const studentsSnap = await adminDb.collection('student_profiles').get();

  const rankings = studentsSnap.docs
    .map((d) => ({ userId: d.id, ...d.data() } as StudentProfile))
    .sort((a, b) => (b.readinessScore?.total ?? 0) - (a.readinessScore?.total ?? 0))
    .slice(0, 50)
    .map((s, i) => ({
      rank: i + 1,
      userId: s.userId,
      fullName: s.fullName,
      score: s.readinessScore?.total ?? 0,
      tier: s.tier,
      flagged: (configSnap.data()?.cheatingFlags || []).includes(s.userId),
    }));

  return NextResponse.json({
    config: configSnap.data() || {
      cycle: 'monthly',
      rewardsEnabled: false,
      cheatingFlags: [],
    },
    rankings,
  });
}

export async function PATCH(request: Request) {
  const authResult = await requireAdmin(request);
  if (authResult.error) return authResult.error;

  const body = await request.json();
  await adminDb.collection('settings').doc('leaderboard').set(body, { merge: true });
  return NextResponse.json({ message: 'Leaderboard config updated' });
}
