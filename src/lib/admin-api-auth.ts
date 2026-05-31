import { NextResponse } from 'next/server';
import { adminAuth, adminDb } from '@/lib/firebase-admin';

export type AdminAuthResult =
  | { uid: string; error?: never }
  | { uid?: never; error: NextResponse };

export async function requireAdmin(request: Request): Promise<AdminAuthResult> {
  const authHeader = request.headers.get('Authorization');
  if (!authHeader?.startsWith('Bearer ')) {
    return {
      error: NextResponse.json({ message: 'Unauthorized' }, { status: 401 }),
    };
  }

  try {
    const token = authHeader.slice(7);
    const decoded = await adminAuth.verifyIdToken(token);
    const userDoc = await adminDb.collection('users').doc(decoded.uid).get();

    if (!userDoc.exists || userDoc.data()?.role !== 'admin') {
      return {
        error: NextResponse.json({ message: 'Forbidden' }, { status: 403 }),
      };
    }

    return { uid: decoded.uid };
  } catch {
    return {
      error: NextResponse.json({ message: 'Unauthorized' }, { status: 401 }),
    };
  }
}
