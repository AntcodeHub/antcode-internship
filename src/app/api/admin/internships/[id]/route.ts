import { NextResponse } from 'next/server';
import { adminDb } from '@/lib/firebase-admin';
import { requireAdmin } from '@/lib/admin-api-auth';
import { writeAuditLog } from '@/lib/audit-log';

type RouteContext = { params: Promise<{ id: string }> };

export async function PATCH(request: Request, context: RouteContext) {
  const authResult = await requireAdmin(request);
  if (authResult.error) return authResult.error;

  const { id } = await context.params;

  try {
    const body = await request.json();
    const ref = adminDb.collection('internships').doc(id);
    const snap = await ref.get();
    if (!snap.exists) {
      return NextResponse.json({ message: 'Internship not found' }, { status: 404 });
    }

    const allowedFields = [
      'title',
      'description',
      'requirements',
      'location',
      'type',
      'stipend',
      'deadline',
      'status',
      'featured',
      'rejectionReason',
      'flaggedAsFraud',
      'adminNotes',
      'companyName',
    ] as const;

    const updates: Record<string, unknown> = { updatedAt: new Date() };
    for (const key of allowedFields) {
      if (body[key] !== undefined) updates[key] = body[key];
    }

    await ref.update(updates);

    const adminUser = await adminDb.collection('users').doc(authResult.uid).get();
    await writeAuditLog({
      adminId: authResult.uid,
      adminEmail: adminUser.data()?.email,
      action: body.status === 'approved' ? 'internship.approve' : body.status === 'rejected' ? 'internship.reject' : 'internship.update',
      targetType: 'internship',
      targetId: id,
      details: updates,
    });

    return NextResponse.json({ message: 'Internship updated', id });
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
    await adminDb.collection('internships').doc(id).delete();
    const adminUser = await adminDb.collection('users').doc(authResult.uid).get();
    await writeAuditLog({
      adminId: authResult.uid,
      adminEmail: adminUser.data()?.email,
      action: 'internship.delete',
      targetType: 'internship',
      targetId: id,
    });
    return NextResponse.json({ message: 'Internship removed' });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : 'Delete failed';
    return NextResponse.json({ message }, { status: 500 });
  }
}
