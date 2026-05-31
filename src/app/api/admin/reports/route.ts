import { NextResponse } from 'next/server';
import { adminDb } from '@/lib/firebase-admin';
import { requireAdmin } from '@/lib/admin-api-auth';
import { writeAuditLog } from '@/lib/audit-log';

export async function GET(request: Request) {
  const authResult = await requireAdmin(request);
  if (authResult.error) return authResult.error;

  const snap = await adminDb
    .collection('moderation_reports')
    .orderBy('createdAt', 'desc')
    .limit(100)
    .get();

  const reports = snap.docs.map((d) => ({ id: d.id, ...d.data() }));
  return NextResponse.json({ reports });
}

export async function POST(request: Request) {
  const authResult = await requireAdmin(request);
  if (authResult.error) return authResult.error;

  const body = await request.json();
  const ref = await adminDb.collection('moderation_reports').add({
    ...body,
    status: body.status || 'open',
    createdAt: new Date(),
  });

  return NextResponse.json({ id: ref.id, message: 'Report created' });
}
