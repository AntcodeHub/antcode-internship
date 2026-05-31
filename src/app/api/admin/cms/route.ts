import { NextResponse } from 'next/server';
import { adminDb } from '@/lib/firebase-admin';
import { requireAdmin } from '@/lib/admin-api-auth';

export async function GET(request: Request) {
  const authResult = await requireAdmin(request);
  if (authResult.error) return authResult.error;

  const snap = await adminDb.collection('cms_posts').orderBy('createdAt', 'desc').get();
  const posts = snap.docs.map((d) => ({ id: d.id, ...d.data() }));
  return NextResponse.json({ posts });
}

export async function POST(request: Request) {
  const authResult = await requireAdmin(request);
  if (authResult.error) return authResult.error;

  const body = await request.json();
  const ref = await adminDb.collection('cms_posts').add({
    ...body,
    createdAt: new Date(),
    updatedAt: new Date(),
  });
  return NextResponse.json({ id: ref.id });
}
