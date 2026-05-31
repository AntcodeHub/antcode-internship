import { NextResponse } from 'next/server';
import { adminDb } from '@/lib/firebase-admin';
import { requireAdmin } from '@/lib/admin-api-auth';
import {
  computeApplicationPipeline,
  computeCompanyAnalytics,
  computeInternshipPerformance,
  computePlatformAnalytics,
  computeStudentAnalytics,
  detectSpamApplications,
} from '@/lib/admin-stats';
import { Application, Company, Internship, StudentProfile } from '@/types';

export async function GET(request: Request) {
  const authResult = await requireAdmin(request);
  if (authResult.error) return authResult.error;

  try {
    const [studentsSnap, companiesSnap, internshipsSnap, applicationsSnap, usersSnap] =
      await Promise.all([
        adminDb.collection('student_profiles').get(),
        adminDb.collection('companies').get(),
        adminDb.collection('internships').get(),
        adminDb.collection('applications').get(),
        adminDb.collection('users').get(),
      ]);

    const students = studentsSnap.docs.map(
      (d) => ({ userId: d.id, ...d.data() } as StudentProfile)
    );
    const companies = companiesSnap.docs.map(
      (d) => ({ userId: d.id, ...d.data() } as Company)
    );
    const internships = internshipsSnap.docs.map(
      (d) => ({ id: d.id, ...d.data() } as Internship)
    );
    const applications = applicationsSnap.docs.map(
      (d) => ({ id: d.id, ...d.data() } as Application)
    );

    const internshipPerformance = internships.map((i) => ({
      id: i.id,
      title: i.title,
      companyName: i.companyName,
      status: i.status,
      featured: i.featured,
      ...computeInternshipPerformance(i.id, applications),
    }));

    const spamIds = [...detectSpamApplications(applications)];

    return NextResponse.json({
      platform: computePlatformAnalytics(
        students,
        companies,
        internships,
        applications,
        usersSnap.size
      ),
      students: computeStudentAnalytics(students),
      companies: computeCompanyAnalytics(companies, internships, applications),
      applications: {
        pipeline: computeApplicationPipeline(applications),
        spamApplicationIds: spamIds,
      },
      internships: {
        performance: internshipPerformance.sort(
          (a, b) => b.applicationsCount - a.applicationsCount
        ),
      },
    });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : 'Analytics failed';
    console.error(error);
    return NextResponse.json({ message }, { status: 500 });
  }
}
