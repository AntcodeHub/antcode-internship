import { NextResponse } from 'next/server';
import { adminDb } from '@/lib/firebase-admin';
import { requireAdmin } from '@/lib/admin-api-auth';

export async function GET(request: Request) {
  const authResult = await requireAdmin(request);
  if (authResult.error) return authResult.error;

  const snap = await adminDb
    .collection('ai_match_logs')
    .orderBy('createdAt', 'desc')
    .limit(50)
    .get();

  const logs = snap.docs.map((d) => ({ id: d.id, ...d.data() }));

  const settingsSnap = await adminDb.collection('settings').doc('platform').get();
  const settings = settingsSnap.data();

  return NextResponse.json({
    logs,
    weights: settings?.aiMatchingWeights || {
      complementarySkills: 40,
      sharedSkills: 30,
      readinessScore: 20,
      regionMatch: 10,
    },
    aiMatchingEnabled: settings?.featureFlags?.aiMatching ?? true,
  });
}

export async function PATCH(request: Request) {
  const authResult = await requireAdmin(request);
  if (authResult.error) return authResult.error;

  const body = await request.json();

  if (body.logId && body.flaggedIncorrect !== undefined) {
    await adminDb.collection('ai_match_logs').doc(body.logId).update({
      flaggedIncorrect: body.flaggedIncorrect,
    });
  }

  if (body.aiMatchingWeights) {
    await adminDb.collection('settings').doc('platform').set(
      { aiMatchingWeights: body.aiMatchingWeights },
      { merge: true }
    );
  }

  return NextResponse.json({ message: 'AI settings updated' });
}
