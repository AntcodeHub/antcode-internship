import { NextResponse } from 'next/server';
import { adminAuth, adminDb } from '@/lib/firebase-admin';
import { requireAdmin } from '@/lib/admin-api-auth';
import { UserRole } from '@/types';

export async function POST(request: Request) {
  const authResult = await requireAdmin(request);
  if (authResult.error) return authResult.error;

  try {
    const body = await request.json();
    const { email, password, role, displayName } = body;

    if (!email || !password || !role) {
      return NextResponse.json(
        { message: 'Email, password, and role are required' },
        { status: 400 }
      );
    }

    // Create user in Firebase Auth
    const userRecord = await adminAuth.createUser({
      email,
      password,
      displayName: displayName || '',
    });

    const isPendingVerification = role === 'company' || role === 'university';

    await adminDb.collection('users').doc(userRecord.uid).set({
      id: userRecord.uid,
      email: userRecord.email,
      displayName: displayName || '',
      fullName: role === 'mentor' ? displayName || '' : undefined,
      role,
      isActive: true,
      isVerified: isPendingVerification ? false : role !== 'student',
      expertise: role === 'mentor' ? [] : undefined,
      assignedStudents: role === 'mentor' ? [] : undefined,
      createdAt: new Date(),
      updatedAt: new Date(),
    });

    // Create role-specific collection document
    if (role === 'student') {
      await adminDb.collection('student_profiles').doc(userRecord.uid).set({
        userId: userRecord.uid,
        fullName: displayName || '',
        email: userRecord.email,
        university: '',
        department: '',
        level: '',
        skills: [],
        projects: [],
        completionPercentage: 0,
        readinessScore: {
          total: 0,
          technicalSkills: 0,
          projects: 0,
          communication: 0,
          teamwork: 0,
          consistency: 0,
        },
        tier: 'Bronze',
        verifiedCertifications: [],
        isActive: true,
        isVerified: false,
        createdAt: new Date(),
      });
    } else if (role === 'company') {
      await adminDb.collection('companies').doc(userRecord.uid).set({
        userId: userRecord.uid,
        companyName: displayName || '',
        description: '',
        industry: '',
        website: '',
        location: '',
        email: userRecord.email,
        isActive: true,
        isVerified: false,
        createdAt: new Date(),
      });
    } else if (role === 'university') {
      await adminDb.collection('university_partners').doc(userRecord.uid).set({
        userId: userRecord.uid,
        institutionName: displayName || '',
        region: '',
        email: userRecord.email,
        isActive: true,
        isVerified: false,
        createdAt: new Date(),
      });
    }

    await adminAuth.setCustomUserClaims(userRecord.uid, { role: role as UserRole });

    return NextResponse.json({
      message: 'User created successfully',
      userId: userRecord.uid,
      email: userRecord.email,
    });
  } catch (error: any) {
    console.error('Error creating user:', error);
    return NextResponse.json(
      { message: error.message || 'Failed to create user' },
      { status: 500 }
    );
  }
}
