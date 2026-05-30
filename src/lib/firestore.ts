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
  orderBy,
  limit,
  Timestamp
} from "firebase/firestore";
import { app } from "./firebase";
import { StudentProfile, Company, Internship, Application } from "@/types";

export const db = getFirestore(app);

// User Profiles
export const getStudentProfile = async (userId: string) => {
  const docRef = doc(db, "student_profiles", userId);
  const docSnap = await getDoc(docRef);
  return docSnap.exists() ? (docSnap.data() as StudentProfile) : null;
};

export const getCompanyProfile = async (userId: string) => {
  const docRef = doc(db, "companies", userId);
  const docSnap = await getDoc(docRef);
  return docSnap.exists() ? (docSnap.data() as Company) : null;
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
    createdAt: Timestamp.now()
  });
};

export const updateStudentProfile = async (userId: string, data: Partial<StudentProfile>) => {
  const docRef = doc(db, "student_profiles", userId);
  return updateDoc(docRef, data);
};

// Applications
export const applyForInternship = async (data: Omit<Application, 'id' | 'appliedAt'>) => {
  const collRef = collection(db, "applications");
  return addDoc(collRef, {
    ...data,
    appliedAt: Timestamp.now(),
    status: 'Applied'
  });
};

export const getApplicationsForStudent = async (studentId: string) => {
  const q = query(collection(db, "applications"), where("studentId", "==", studentId));
  const querySnapshot = await getDocs(q);
  return querySnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Application));
};
