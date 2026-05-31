import { adminDb } from '@/lib/firebase-admin';

export async function writeAuditLog(params: {
  adminId: string;
  adminEmail?: string;
  action: string;
  targetType: string;
  targetId: string;
  details?: Record<string, unknown>;
}) {
  await adminDb.collection('audit_logs').add({
    ...params,
    createdAt: new Date(),
  });
}
