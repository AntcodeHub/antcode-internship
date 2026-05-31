import { 
  getFirestore, 
  doc, 
  setDoc, 
  getDoc, 
  collection, 
  query, 
  where, 
  getDocs, 
  addDoc, 
  updateDoc,
  deleteDoc,
  orderBy,
  limit,
  Timestamp
} from "firebase/firestore";
import { app } from "./firebase";
import {
  StudentProfile,
  Company,
  Internship,
  Application,
  ApplicationStatus,
  UniversityPlacementStats,
  Assessment,
  UniversityPartner,
  Challenge,
  Notification,
  AICoachFeedback,
} from "@/types";
import { calculateIRS } from "@/lib/irs";

export const db = getFirestore(app);

// User Profiles
export const getStudentProfile = async (userId: string) => {
  const docRef = doc(db, "student_profiles", userId);
  const docSnap = await getDoc(docRef);
  return docSnap.exists() ? (docSnap.data() as StudentProfile) : null;
};

export const createStudentProfile = async (userId: string, data: Omit<StudentProfile, 'userId'>) => {
  const docRef = doc(db, "student_profiles", userId);
  return setDoc(docRef, { userId, ...data });
};

export const updateStudentProfile = async (userId: string, data: Partial<StudentProfile>) => {
  const docRef = doc(db, "student_profiles", userId);
  return updateDoc(docRef, data);
};

export const deleteStudentProfile = async (userId: string) => {
  const docRef = doc(db, "student_profiles", userId);
  return deleteDoc(docRef);
};

export const getStudentProfileByUsername = async (username: string) => {
  const q = query(collection(db, "student_profiles"), where("username", "==", username), limit(1));
  const querySnapshot = await getDocs(q);
  return querySnapshot.empty ? null : (querySnapshot.docs[0].data() as StudentProfile);
};

export const getCompanyProfile = async (userId: string) => {
  const docRef = doc(db, "companies", userId);
  const docSnap = await getDoc(docRef);
  return docSnap.exists() ? (docSnap.data() as Company) : null;
};

export const createCompanyProfile = async (userId: string, data: Omit<Company, 'userId'>) => {
  const docRef = doc(db, "companies", userId);
  return setDoc(docRef, { userId, ...data });
};

export const updateCompanyProfile = async (userId: string, data: Partial<Company>) => {
  const docRef = doc(db, "companies", userId);
  return updateDoc(docRef, data);
};

export const getAllCompanies = async (): Promise<Company[]> => {
  const querySnapshot = await getDocs(collection(db, "companies"));
  return querySnapshot.docs.map(
    (d) => ({ userId: d.id, ...d.data() } as Company)
  );
};

export const deleteCompanyProfile = async (userId: string) => {
  const docRef = doc(db, "companies", userId);
  return deleteDoc(docRef);
};

export const getUniversityPartner = async (userId: string) => {
  const docRef = doc(db, "university_partners", userId);
  const docSnap = await getDoc(docRef);
  return docSnap.exists() ? docSnap.data() : null;
};

export const createUniversityPartner = async (userId: string, data: Omit<UniversityPartner, 'userId'>) => {
  const docRef = doc(db, "university_partners", userId);
  return setDoc(docRef, { userId, ...data });
};

export const updateUniversityPartner = async (userId: string, data: Partial<UniversityPartner>) => {
  const docRef = doc(db, "university_partners", userId);
  return updateDoc(docRef, data);
};

export const getAllStudentProfiles = async (): Promise<StudentProfile[]> => {
  const querySnapshot = await getDocs(collection(db, "student_profiles"));
  return querySnapshot.docs.map(
    (d) => ({ userId: d.id, ...d.data() } as StudentProfile)
  );
};

export const getStudentsByUniversity = async (
  institutionName: string
): Promise<StudentProfile[]> => {
  const q = query(
    collection(db, "student_profiles"),
    where("university", "==", institutionName)
  );
  const querySnapshot = await getDocs(q);
  return querySnapshot.docs.map(
    (d) => ({ userId: d.id, ...d.data() } as StudentProfile)
  );
};

// Internships
export const getInternships = async (filters?: any) => {
  const collRef = collection(db, "internships");
  let q = query(collRef, orderBy("createdAt", "desc"));
  
  if (filters?.companyId) {
    q = query(q, where("companyId", "==", filters.companyId));
  }
  
  const querySnapshot = await getDocs(q);
  return querySnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Internship));
};

export const getInternshipById = async (id: string) => {
  const docRef = doc(db, "internships", id);
  const docSnap = await getDoc(docRef);
  return docSnap.exists() ? ({ id: docSnap.id, ...docSnap.data() } as Internship) : null;
};

export const createInternship = async (data: Omit<Internship, 'id' | 'createdAt'>) => {
  const collRef = collection(db, "internships");
  return addDoc(collRef, {
    ...data,
    status: data.status ?? 'pending',
    featured: data.featured ?? false,
    flaggedAsFraud: data.flaggedAsFraud ?? false,
    createdAt: Timestamp.now(),
  });
};

export const updateInternship = async (id: string, data: Partial<Internship>) => {
  const docRef = doc(db, "internships", id);
  return updateDoc(docRef, data);
};

export const deleteInternship = async (id: string) => {
  const docRef = doc(db, "internships", id);
  return deleteDoc(docRef);
};

// Applications
export const getApplications = async (): Promise<Application[]> => {
  const collRef = collection(db, "applications");
  const querySnapshot = await getDocs(collRef);
  return querySnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Application));
};

export const deleteApplication = async (id: string) => {
  const docRef = doc(db, "applications", id);
  return deleteDoc(docRef);
};

// Assessments
export const getAssessments = async () => {
  const collRef = collection(db, "assessments");
  const querySnapshot = await getDocs(collRef);
  return querySnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Assessment));
};

export const submitAssessmentResult = async (userId: string, assessmentId: string, score: number, skillName: string) => {
  // 1. Record the result
  const resultsRef = collection(db, "assessment_results");
  await addDoc(resultsRef, {
    userId,
    assessmentId,
    score,
    completedAt: Timestamp.now()
  });

  // 2. If passed (e.g., > 70%), verify the skill in student profile
  if (score >= 70) {
    const profileRef = doc(db, "student_profiles", userId);
    const profileSnap = await getDoc(profileRef);
    
    if (profileSnap.exists()) {
      const currentProfile = profileSnap.data() as StudentProfile;
      const verifiedCertifications = currentProfile.verifiedCertifications || [];
      
      if (!verifiedCertifications.includes(skillName)) {
        await updateDoc(profileRef, {
          verifiedCertifications: [...verifiedCertifications, skillName]
        });
      }
    }
  }
};

export const getAssessmentResults = async (userId: string) => {
  const q = query(collection(db, "assessment_results"), where("userId", "==", userId));
  const querySnapshot = await getDocs(q);
  return querySnapshot.docs.map(doc => doc.data());
};

// Applications
export const applyForInternship = async (
  data: Omit<Application, "id" | "appliedAt" | "updatedAt">
) => {
  const collRef = collection(db, "applications");
  return addDoc(collRef, {
    ...data,
    appliedAt: Timestamp.now(),
    updatedAt: Timestamp.now(),
    status: data.status ?? "Applied",
  });
};

export const getApplicationsForStudent = async (studentId: string) => {
  const q = query(
    collection(db, "applications"),
    where("studentId", "==", studentId)
  );
  const querySnapshot = await getDocs(q);
  return querySnapshot.docs.map(
    (d) => ({ id: d.id, ...d.data() } as Application)
  );
};

export const getApplicationsForCompany = async (companyId: string) => {
  const internships = await getInternships({ companyId });
  const internshipIds = new Set(internships.map((i) => i.id));

  const querySnapshot = await getDocs(collection(db, "applications"));
  return querySnapshot.docs
    .map((d) => ({ id: d.id, ...d.data() } as Application))
    .filter(
      (app) =>
        app.companyId === companyId || internshipIds.has(app.internshipId)
    );
};

export const updateApplication = async (
  applicationId: string,
  data: Partial<Application>
) => {
  const docRef = doc(db, "applications", applicationId);
  return updateDoc(docRef, {
    ...data,
    updatedAt: Timestamp.now(),
  });
};

export const updateApplicationStatus = async (
  applicationId: string,
  status: ApplicationStatus
) => updateApplication(applicationId, { status });

export const scheduleApplicationInterview = async (
  applicationId: string,
  payload: {
    scheduledAt: Date;
    meetingLink?: string;
    notes?: string;
  }
) =>
  updateApplication(applicationId, {
    status: "Interview",
    interviewScheduledAt: Timestamp.fromDate(payload.scheduledAt),
    interviewMeetingLink: payload.meetingLink,
    interviewNotes: payload.notes,
  });

export async function getUniversityPlacementStats(
  institutionName: string
): Promise<UniversityPlacementStats> {
  const students = await getStudentsByUniversity(institutionName);
  const studentIds = new Set(students.map((s) => s.userId));

  const appsSnap = await getDocs(collection(db, "applications"));
  const relevantApps = appsSnap.docs
    .map((d) => ({ id: d.id, ...d.data() } as Application))
    .filter((a) => studentIds.has(a.studentId));

  const studentsWithApplications = new Set(
    relevantApps.map((a) => a.studentId)
  ).size;

  const acceptedCount = relevantApps.filter(
    (a) => a.status === "Accepted"
  ).length;
  const interviewCount = relevantApps.filter(
    (a) => a.status === "Interview"
  ).length;

  const irsScores = students.map((s) => {
    const stored = s.readinessScore?.total;
    return stored ?? calculateIRS(s).total;
  });
  const averageReadinessScore = irsScores.length
    ? Math.round(
        irsScores.reduce((sum, n) => sum + n, 0) / irsScores.length
      )
    : 0;

  const placementRate =
    students.length > 0
      ? Math.round((acceptedCount / students.length) * 100)
      : 0;

  const deptMap = new Map<string, { count: number; irsSum: number }>();
  for (const s of students) {
    const dept = s.department || "General";
    const irs = s.readinessScore?.total ?? calculateIRS(s).total;
    const entry = deptMap.get(dept) ?? { count: 0, irsSum: 0 };
    deptMap.set(dept, {
      count: entry.count + 1,
      irsSum: entry.irsSum + irs,
    });
  }

  const byDepartment = [...deptMap.entries()].map(([department, v]) => ({
    department,
    count: v.count,
    avgIrs: Math.round(v.irsSum / v.count),
  }));

  return {
    institutionName,
    totalStudents: students.length,
    studentsWithApplications,
    placementRate,
    averageReadinessScore,
    acceptedCount,
    interviewCount,
    byDepartment,
  };
}

// Challenges
export const getChallenges = async () => {
  const collRef = collection(db, "challenges");
  const querySnapshot = await getDocs(collRef);
  return querySnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Challenge));
};

export const getChallengeById = async (id: string) => {
  const docRef = doc(db, "challenges", id);
  const docSnap = await getDoc(docRef);
  return docSnap.exists() ? ({ id: docSnap.id, ...docSnap.data() } as Challenge) : null;
};

export const createChallenge = async (data: Omit<Challenge, 'id'>) => {
  const collRef = collection(db, "challenges");
  return addDoc(collRef, data);
};

export const updateChallenge = async (id: string, data: Partial<Challenge>) => {
  const docRef = doc(db, "challenges", id);
  return updateDoc(docRef, data);
};

export const deleteChallenge = async (id: string) => {
  const docRef = doc(db, "challenges", id);
  return deleteDoc(docRef);
};

// Notifications
export const getNotifications = async (userId: string) => {
  const q = query(
    collection(db, "notifications"),
    where("userId", "==", userId),
    orderBy("createdAt", "desc")
  );
  const querySnapshot = await getDocs(q);
  return querySnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Notification));
};

export const createNotification = async (data: Omit<Notification, 'id' | 'createdAt'>) => {
  const collRef = collection(db, "notifications");
  return addDoc(collRef, {
    ...data,
    createdAt: Timestamp.now()
  });
};

export const updateNotification = async (id: string, data: Partial<Notification>) => {
  const docRef = doc(db, "notifications", id);
  return updateDoc(docRef, data);
};

export const markNotificationAsRead = async (id: string) => {
  const docRef = doc(db, "notifications", id);
  return updateDoc(docRef, { read: true });
};

export const deleteNotification = async (id: string) => {
  const docRef = doc(db, "notifications", id);
  return deleteDoc(docRef);
};

// AI Coach Feedback
export const getAICoachFeedback = async (userId: string) => {
  const q = query(collection(db, "ai_coach_feedback"), where("userId", "==", userId), limit(1));
  const querySnapshot = await getDocs(q);
  return querySnapshot.empty ? null : (querySnapshot.docs[0].data() as AICoachFeedback);
};

export const createAICoachFeedback = async (userId: string, data: Omit<AICoachFeedback, 'id'>) => {
  const collRef = collection(db, "ai_coach_feedback");
  return addDoc(collRef, { ...data, userId });
};

export const updateAICoachFeedback = async (id: string, data: Partial<AICoachFeedback>) => {
  const docRef = doc(db, "ai_coach_feedback", id);
  return updateDoc(docRef, data);
};

export const deleteAICoachFeedback = async (id: string) => {
  const docRef = doc(db, "ai_coach_feedback", id);
  return deleteDoc(docRef);
};
