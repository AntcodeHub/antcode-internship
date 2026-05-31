import { NextResponse } from 'next/server';
import { adminAuth, adminDb } from '@/lib/firebase-admin';
import { requireAdmin } from '@/lib/admin-api-auth';
import { UserRole } from '@/types';

type RouteContext = { params: Promise<{ userId: string }> };

async function syncRoleProfile(
  userId: string,
  role: string,
  data: { isActive?: boolean; isVerified?: boolean; displayName?: string }
) {
  const patch: Record<string, unknown> = { updatedAt: new Date() };
  if (data.isActive !== undefined) patch.isActive = data.isActive;
  if (data.isVerified !== undefined) {
    patch.isVerified = data.isVerified;
    if (role === 'company') patch.verified = data.isVerified;
  }

  const collectionByRole: Record<string, string> = {
    student: 'student_profiles',
    company: 'companies',
    university: 'university_partners',
  };

  const collection = collectionByRole[role];
  if (!collection) return;

  const ref = adminDb.collection(collection).doc(userId);
  const snap = await ref.get();
  if (!snap.exists) return;

  const rolePatch = { ...patch };
  if (data.displayName !== undefined) {
    if (role === 'student') rolePatch.fullName = data.displayName;
    else if (role === 'company') rolePatch.companyName = data.displayName;
    else if (role === 'university') rolePatch.institutionName = data.displayName;
  }

  await ref.update(rolePatch);
}

export async function PATCH(request: Request, context: RouteContext) {
  const authResult = await requireAdmin(request);
  if (authResult.error) return authResult.error;

  const { userId } = await context.params;

  try {
    const body = await request.json();
    const userRef = adminDb.collection('users').doc(userId);
    const userSnap = await userRef.get();

    if (!userSnap.exists) {
      return NextResponse.json({ message: 'User not found' }, { status: 404 });
    }

    const currentRole = userSnap.data()?.role as string;
    const role = (body.role as UserRole) || currentRole;
    const userUpdates: Record<string, unknown> = { updatedAt: new Date() };

    if (body.role !== undefined) userUpdates.role = body.role;
    if (body.displayName !== undefined) userUpdates.displayName = body.displayName;
    if (body.isActive !== undefined) userUpdates.isActive = body.isActive;
    if (body.isVerified !== undefined) userUpdates.isVerified = body.isVerified;
    if (body.assignedStudents !== undefined) {
      userUpdates.assignedStudents = body.assignedStudents;
    }
    if (body.expertise !== undefined) userUpdates.expertise = body.expertise;

    await userRef.update(userUpdates);

    if (body.isActive !== undefined) {
      await adminAuth.updateUser(userId, { disabled: !body.isActive });
    }

    if (body.role !== undefined && body.role !== currentRole) {
      await adminAuth.setCustomUserClaims(userId, { role: body.role });
    }

    await syncRoleProfile(userId, role, {
      isActive: body.isActive,
      isVerified: body.isVerified,
      displayName: body.displayName,
    });

    if (body.assignedStudents !== undefined && role === 'mentor') {
      const studentIds: string[] = body.assignedStudents;
      const prevAssigned: string[] = userSnap.data()?.assignedStudents || [];
      const toUnassign = prevAssigned.filter((id) => !studentIds.includes(id));
      const batch = adminDb.batch();

      for (const id of studentIds) {
        batch.update(adminDb.collection('student_profiles').doc(id), {
          mentorId: userId,
          updatedAt: new Date(),
        });
      }
      for (const id of toUnassign) {
        batch.update(adminDb.collection('student_profiles').doc(id), {
          mentorId: null,
          updatedAt: new Date(),
        });
      }

      await batch.commit();
    }

    return NextResponse.json({ message: 'User updated successfully' });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : 'Failed to update user';
    console.error('Update user error:', error);
    return NextResponse.json({ message }, { status: 500 });
  }
}

export async function DELETE(request: Request, context: RouteContext) {
  const authResult = await requireAdmin(request);
  if (authResult.error) return authResult.error;

  const { userId } = await context.params;

  try {
    const userSnap = await adminDb.collection('users').doc(userId).get();
    if (!userSnap.exists) {
      return NextResponse.json({ message: 'User not found' }, { status: 404 });
    }

    const role = userSnap.data()?.role as string;
    const collectionsByRole: Record<string, string> = {
      student: 'student_profiles',
      company: 'companies',
      university: 'university_partners',
    };

    const profileCollection = collectionsByRole[role];
    if (profileCollection) {
      await adminDb.collection(profileCollection).doc(userId).delete().catch(() => {});
    }

    await adminDb.collection('users').doc(userId).delete();
    await adminAuth.deleteUser(userId);

    return NextResponse.json({ message: 'User deleted successfully' });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : 'Failed to delete user';
    console.error('Delete user error:', error);
    return NextResponse.json({ message }, { status: 500 });
  }
}
