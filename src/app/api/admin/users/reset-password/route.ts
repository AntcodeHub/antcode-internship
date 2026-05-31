import { NextResponse } from 'next/server';
import { adminAuth, adminDb } from '@/lib/firebase-admin';
import { requireAdmin } from '@/lib/admin-api-auth';
import { sendPasswordResetEmail } from '@/lib/email';

export async function POST(request: Request) {
  const authResult = await requireAdmin(request);
  if (authResult.error) return authResult.error;

  try {
    const { email } = await request.json();
    if (!email) {
      return NextResponse.json({ message: 'Email is required' }, { status: 400 });
    }

    const appUrl = process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000';
    const resetLink = await adminAuth.generatePasswordResetLink(email, {
      url: `${appUrl}/auth/login`,
      handleCodeInApp: false,
    });

    const usersSnap = await adminDb
      .collection('users')
      .where('email', '==', email)
      .limit(1)
      .get();

    const recipientName =
      usersSnap.docs[0]?.data()?.displayName ||
      usersSnap.docs[0]?.data()?.fullName;

    const emailResult = await sendPasswordResetEmail({
      to: email,
      resetLink,
      recipientName,
    });

    if (emailResult.sent) {
      return NextResponse.json({
        message: 'Password reset email sent',
        emailSent: true,
      });
    }

    return NextResponse.json({
      message: 'Password reset link generated (email not configured)',
      emailSent: false,
      resetLink,
    });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : 'Failed to reset password';
    console.error('Password reset error:', error);
    return NextResponse.json({ message }, { status: 500 });
  }
}
