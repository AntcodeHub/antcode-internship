import { NextResponse } from 'next/server';
import { adminDb } from '@/lib/firebase-admin';
import { requireAdmin } from '@/lib/admin-api-auth';

type RouteContext = { params: Promise<{ id: string }> };

export async function PATCH(request: Request, context: RouteContext) {
  const authResult = await requireAdmin(request);
  if (authResult.error) return authResult.error;

  const { id } = await context.params;
  const body = await request.json();
  await adminDb.collection('cms_posts').doc(id).update({ ...body, updatedAt: new Date() });
  return NextResponse.json({ message: 'Post updated' });
}

export async function DELETE(request: Request, context: RouteContext) {
  const authResult = await requireAdmin(request);
  if (authResult.error) return authResult.error;

  const { id } = await context.params;
  await adminDb.collection('cms_posts').doc(id).delete();
  return NextResponse.json({ message: 'Post deleted' });
}
