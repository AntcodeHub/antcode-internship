import { NextResponse } from 'next/server';
import { adminAuth, adminDb } from '@/lib/firebase-admin';
import { requireAdmin } from '@/lib/admin-api-auth';
import { UserRole } from '@/types';

export async function POST(request: Request) {
  const authResult = await requireAdmin(request);

  if (authResult.error) {
    return authResult.error;
  }

  try {
    const body = await request.json();

    const {
      email,
      password,
      role,
      displayName,
    }: {
      email: string;
      password: string;
      role: UserRole;
      displayName?: string;
    } = body;

    if (!email || !password || !role) {
      return NextResponse.json(
        {
          message: 'Email, password and role are required',
        },
        {
          status: 400,
        }
      );
    }

    // Create Firebase Auth user
    const userRecord = await adminAuth.createUser({
      email,
      password,
      displayName: displayName || '',
    });

    const isPendingVerification =
      role === 'company' || role === 'university';

    // Base user document
    const userData: any = {
      id: userRecord.uid,
      email: userRecord.email,
      displayName: displayName || '',
      role,
      isActive: true,
      isVerified: isPendingVerification
        ? false
        : role !== 'student',
      createdAt: new Date(),
      updatedAt: new Date(),
    };

    // Mentor-only fields
    if (role === 'mentor') {
      userData.fullName = displayName || '';
      userData.expertise = [];
      userData.assignedStudents = [];
    }

    // Save users document
    await adminDb
      .collection('users')
      .doc(userRecord.uid)
      .set(userData);

    // Student profile
    if (role === 'student') {
      await adminDb
        .collection('student_profiles')
        .doc(userRecord.uid)
        .set({
          userId: userRecord.uid,
          fullName: displayName || '',
          email: userRecord.email,
          university: '',
          department: '',
          level: '',
          bio: '',
          skills: [],
          projects: [],
          profilePicture: '',
          githubUrl: '',
          linkedinUrl: '',
          twitterUrl: '',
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
          updatedAt: new Date(),
        });
    }

    // Company profile
    else if (role === 'company') {
      await adminDb
        .collection('companies')
        .doc(userRecord.uid)
        .set({
          userId: userRecord.uid,
          companyName: displayName || '',
          description: '',
          industry: '',
          website: '',
          location: '',
          logo: '',
          email: userRecord.email,
          verified: false,
          isActive: true,
          isVerified: false,
          createdAt: new Date(),
          updatedAt: new Date(),
        });
    }

    // University profile
    else if (role === 'university') {
      await adminDb
        .collection('university_partners')
        .doc(userRecord.uid)
        .set({
          userId: userRecord.uid,
          institutionName: displayName || '',
          region: '',
          email: userRecord.email,
          isActive: true,
          isVerified: false,
          createdAt: new Date(),
          updatedAt: new Date(),
        });
    }

    // Mentor profile
    else if (role === 'mentor') {
      await adminDb
        .collection('mentors')
        .doc(userRecord.uid)
        .set({
          userId: userRecord.uid,
          fullName: displayName || '',
          email: userRecord.email,
          expertise: [],
          assignedStudents: [],
          bio: '',
          isActive: true,
          isVerified: true,
          createdAt: new Date(),
          updatedAt: new Date(),
        });
    }

    // Set custom claims
    await adminAuth.setCustomUserClaims(userRecord.uid, {
      role,
    });

    return NextResponse.json(
      {
        success: true,
        message: 'User created successfully',
        userId: userRecord.uid,
        email: userRecord.email,
      },
      {
        status: 201,
      }
    );
  } catch (error: any) {
    console.error('Create user error:', error);

    return NextResponse.json(
      {
        success: false,
        message: error.message || 'Failed to create user',
      },
      {
        status: 500,
      }
    );
  }
}