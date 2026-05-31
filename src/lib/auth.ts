import { 
  signInWithPopup, 
  GoogleAuthProvider, 
  GithubAuthProvider, 
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  sendPasswordResetEmail,
  signOut,
  onAuthStateChanged,
  User as FirebaseUser
} from "firebase/auth";
import { auth } from "./firebase";
import { doc, getDoc, setDoc, Timestamp, query, where, getDocs, collection } from "firebase/firestore";
import { db } from "./firestore";
import { UserRole } from "@/types";

export const signInWithGoogle = async (role: UserRole = 'student') => {
  const provider = new GoogleAuthProvider();
  const result = await signInWithPopup(auth, provider);
  await ensureUserExists(result.user, role);
  return { user: result.user, role };
};

export const signInWithGithub = async (role: UserRole = 'student') => {
  const provider = new GithubAuthProvider();
  const result = await signInWithPopup(auth, provider);
  await ensureUserExists(result.user, role);
  return { user: result.user, role };
};

export const signInWithEmail = async (email: string, password: string, role: UserRole = 'student') => {
  const result = await signInWithEmailAndPassword(auth, email, password);
  await ensureUserExists(result.user, role);
  return { user: result.user, role };
};

export const signUpWithEmail = async (
  email: string,
  password: string,
  role: UserRole,
  fullName?: string,
  companyName?: string
) => {
  const result = await createUserWithEmailAndPassword(auth, email, password);
  await ensureUserExists(result.user, role, fullName, companyName);
  return { user: result.user, role };
};

export const resetPassword = async (email: string) => {
  await sendPasswordResetEmail(auth, email);
};

export const logOut = () => signOut(auth);

export const ensureUserExists = async (
  user: FirebaseUser,
  role: UserRole = 'student',
  fullName?: string,
  companyName?: string
) => {
  console.log('ensureUserExists called for:', user.uid, 'with role:', role);

  // Force fallback role - never allow null
  const safeRole = role ?? 'student';
  console.log('Using safeRole:', safeRole);

  // Explicit auth check before writing
  if (!auth.currentUser) {
    console.error('❌ No authenticated user yet - Firebase Auth not ready');
    throw new Error('Firebase Auth not ready');
  }

  const userRef = doc(db, "users", user.uid);
  const userSnap = await getDoc(userRef);

  if (!userSnap.exists()) {
    console.log('Creating Firestore user document for:', user.uid, 'with safeRole:', safeRole);
    try {
      await setDoc(userRef, {
        id: user.uid,
        email: user.email,
        role: safeRole,
        createdAt: Timestamp.now()
      });
      console.log('✅ User document created successfully in Firestore');

      // Create empty profile
      if (safeRole === 'student') {
        await setDoc(doc(db, "student_profiles", user.uid), {
          userId: user.uid,
          fullName: fullName || user.displayName || "",
          username: "",
          university: "",
          region: "",
          department: "",
          level: "",
          bio: "",
          skills: [],
          projects: [],
          profilePicture: "",
          githubUrl: "",
          linkedinUrl: "",
          twitterUrl: "",
          completionPercentage: 0,
          readinessScore: {
            total: 0,
            technicalSkills: 0,
            projects: 0,
            communication: 0,
            teamwork: 0,
            consistency: 0
          },
          tier: 'Bronze',
          verifiedCertifications: []
        });
        console.log('✅ Student profile created successfully');
      } else if (safeRole === 'company') {
        await setDoc(doc(db, "companies", user.uid), {
          userId: user.uid,
          companyName: companyName || user.displayName || "",
          description: "",
          industry: "",
          website: "",
          location: "",
          logo: "",
          verified: false
        });
        console.log('✅ Company profile created successfully');
      } else if (safeRole === 'university') {
        await setDoc(doc(db, "university_partners", user.uid), {
          userId: user.uid,
          institutionName: fullName || user.displayName || "Partner Institution",
          region: "",
        });
        console.log('✅ University partner profile created successfully');
      }
    } catch (error) {
      console.error('❌ Firestore write failed:', error);
      throw error;
    }
  } else {
    console.log('User document already exists for:', user.uid);
  }
};
