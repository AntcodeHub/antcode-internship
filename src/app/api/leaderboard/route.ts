import { NextResponse } from 'next/server';
import { adminDb } from '@/lib/firebase-admin';
import { StudentProfile } from '@/types';

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const tier = searchParams.get('tier');
    const region = searchParams.get('region');
    const limitCount = parseInt(searchParams.get('limit') || '50');

    let studentsRef = adminDb.collection('student_profiles');
    let query = studentsRef.orderBy('readinessScore.total', 'desc').limit(limitCount);

    // Add filters if provided
    if (tier) {
      query = query.where('tier', '==', tier);
    }
    if (region) {
      query = query.where('region', '==', region);
    }

    const querySnapshot = await query.get();
    const leaderboard: (StudentProfile & { rank: number; rankChange: number })[] = [];
    let rank = 1;

    querySnapshot.forEach((doc) => {
      const student = doc.data() as StudentProfile;
      leaderboard.push({
        ...student,
        rank: rank,
        rankChange: Math.floor(Math.random() * 21) - 10, // Simulated rank change (-10 to +10)
      });
      rank++;
    });

    return NextResponse.json({
      leaderboard,
      lastUpdated: new Date().toISOString(),
      totalParticipants: querySnapshot.size,
    });
  } catch (error) {
    console.error('Error fetching leaderboard:', error);
    return NextResponse.json({ message: 'Error fetching leaderboard' }, { status: 500 });
  }
}