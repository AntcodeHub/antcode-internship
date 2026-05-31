import { NextResponse } from 'next/server';
import { adminDb } from '@/lib/firebase-admin';
import { Query } from 'firebase-admin/firestore';

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { companyId, title, description, difficulty, rewardPoints, deadline } = body;

    if (!companyId || !title || !description || !difficulty || !rewardPoints || !deadline) {
      return NextResponse.json(
        { message: 'Missing required fields' },
        { status: 400 }
      );
    }

    // Create challenge document
    const challengeRef = await adminDb.collection('challenges').add({
      companyId,
      title,
      description,
      difficulty,
      rewardPoints: parseInt(rewardPoints),
      deadline: new Date(deadline),
      participantsCount: 0,
      createdAt: new Date(),
      updatedAt: new Date(),
      status: 'active',
    });

    return NextResponse.json({
      message: 'Challenge created successfully',
      id: challengeRef.id,
    });
  } catch (error: any) {
    console.error('Error creating challenge:', error);
    return NextResponse.json(
      { message: error.message || 'Failed to create challenge' },
      { status: 500 }
    );
  }
}

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const companyId = searchParams.get('companyId');

    let query: Query = adminDb.collection('challenges');

    if (companyId) {
      query = query.where('companyId', '==', companyId);
    }

    const snapshot = await query.get();
    const challenges = snapshot.docs.map(doc => ({
      id: doc.id,
      ...doc.data(),
    }));

    return NextResponse.json({ challenges });
  } catch (error: any) {
    console.error('Error fetching challenges:', error);
    return NextResponse.json(
      { message: error.message || 'Failed to fetch challenges' },
      { status: 500 }
    );
  }
}
