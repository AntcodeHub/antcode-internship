import { NextResponse } from 'next/server';
import { adminDb } from '@/lib/firebase-admin';
import { requireAdmin } from '@/lib/admin-api-auth';
import { writeAuditLog } from '@/lib/audit-log';
import { ApplicationStatus } from '@/types';

type RouteContext = { params: Promise<{ id: string }> };

const VALID_STATUSES: ApplicationStatus[] = [
  'Applied',
  'Under Review',
  'Interview',
  'Accepted',
  'Rejected',
];

export async function PATCH(request: Request, context: RouteContext) {
  const authResult = await requireAdmin(request);
  if (authResult.error) return authResult.error;

  const { id } = await context.params;

  try {
    const body = await request.json();
    const ref = adminDb.collection('applications').doc(id);
    const snap = await ref.get();
    if (!snap.exists) {
      return NextResponse.json({ message: 'Application not found' }, { status: 404 });
    }

    const updates: Record<string, unknown> = { updatedAt: new Date() };

    if (body.status !== undefined) {
      if (!VALID_STATUSES.includes(body.status)) {
        return NextResponse.json({ message: 'Invalid status' }, { status: 400 });
      }
      updates.status = body.status;
      updates.adminOverride = true;
      updates.adminOverrideReason = body.adminOverrideReason || 'Admin override';
    }
    if (body.isSpam !== undefined) updates.isSpam = body.isSpam;
    if (body.disputeStatus !== undefined) updates.disputeStatus = body.disputeStatus;
    if (body.disputeNotes !== undefined) updates.disputeNotes = body.disputeNotes;

    await ref.update(updates);

    const adminUser = await adminDb.collection('users').doc(authResult.uid).get();
    await writeAuditLog({
      adminId: authResult.uid,
      adminEmail: adminUser.data()?.email,
      action: 'application.update',
      targetType: 'application',
      targetId: id,
      details: updates,
    });

    return NextResponse.json({ message: 'Application updated' });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : 'Update failed';
    return NextResponse.json({ message }, { status: 500 });
  }
}

export async function DELETE(request: Request, context: RouteContext) {
  const authResult = await requireAdmin(request);
  if (authResult.error) return authResult.error;

  const { id } = await context.params;

  try {
    await adminDb.collection('applications').doc(id).delete();
    const adminUser = await adminDb.collection('users').doc(authResult.uid).get();
    await writeAuditLog({
      adminId: authResult.uid,
      adminEmail: adminUser.data()?.email,
      action: 'application.delete',
      targetType: 'application',
      targetId: id,
    });
    return NextResponse.json({ message: 'Application deleted' });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : 'Delete failed';
    return NextResponse.json({ message }, { status: 500 });
  }
}
