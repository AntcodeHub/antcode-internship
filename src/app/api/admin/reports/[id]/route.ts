import { NextResponse } from 'next/server';
import { adminDb } from '@/lib/firebase-admin';
import { requireAdmin } from '@/lib/admin-api-auth';
import { writeAuditLog } from '@/lib/audit-log';

type RouteContext = { params: Promise<{ id: string }> };

export async function PATCH(request: Request, context: RouteContext) {
  const authResult = await requireAdmin(request);
  if (authResult.error) return authResult.error;

  const { id } = await context.params;
  const body = await request.json();

  await adminDb.collection('moderation_reports').doc(id).update({
    ...body,
    resolvedAt: body.status === 'resolved' ? new Date() : null,
    resolvedBy: body.status === 'resolved' ? authResult.uid : null,
  });

  const adminUser = await adminDb.collection('users').doc(authResult.uid).get();
  await writeAuditLog({
    adminId: authResult.uid,
    adminEmail: adminUser.data()?.email,
    action: 'report.update',
    targetType: 'report',
    targetId: id,
    details: body,
  });

  return NextResponse.json({ message: 'Report updated' });
}
