import { NextResponse } from 'next/server';
import { adminDb } from '@/lib/firebase-admin';
import { Query } from 'firebase-admin/firestore';

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { companyId, title, category, difficulty, duration, questionsCount, description } = body;

    if (!companyId || !title || !category || !difficulty || !duration || !questionsCount) {
      return NextResponse.json(
        { message: 'Missing required fields' },
        { status: 400 }
      );
    }

    // Create assessment document
    const assessmentRef = await adminDb.collection('assessments').add({
      companyId,
      title,
      category,
      difficulty,
      duration: parseInt(duration),
      questionsCount: parseInt(questionsCount),
      description: description || '',
      createdAt: new Date(),
      updatedAt: new Date(),
      status: 'active',
    });

    return NextResponse.json({
      message: 'Assessment created successfully',
      id: assessmentRef.id,
    });
  } catch (error: any) {
    console.error('Error creating assessment:', error);
    return NextResponse.json(
      { message: error.message || 'Failed to create assessment' },
      { status: 500 }
    );
  }
}

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const companyId = searchParams.get('companyId');

    let query: Query = adminDb.collection('assessments');

    if (companyId) {
      query = query.where('companyId', '==', companyId);
    }

    const snapshot = await query.get();
    const assessments = snapshot.docs.map(doc => ({
      id: doc.id,
      ...doc.data(),
    }));

    return NextResponse.json({ assessments });
  } catch (error: any) {
    console.error('Error fetching assessments:', error);
    return NextResponse.json(
      { message: error.message || 'Failed to fetch assessments' },
      { status: 500 }
    );
  }
}
