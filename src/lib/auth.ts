import { 
  signInWithPopup, 
  GoogleAuthProvider, 
  GithubAuthProvider, 
  signOut,
  onAuthStateChanged,
  User as FirebaseUser
} from "firebase/auth";
import { auth } from "./firebase";
import { doc, getDoc, setDoc, Timestamp } from "firebase/firestore";
import { db } from "./firestore";
import { UserRole } from "@/types";

export const signInWithGoogle = async (role: UserRole = 'student') => {
  const provider = new GoogleAuthProvider();
  const result = await signInWithPopup(auth, provider);
  await ensureUserExists(result.user, role);
  return result.user;
};

export const signInWithGithub = async (role: UserRole = 'student') => {
  const provider = new GithubAuthProvider();
  const result = await signInWithPopup(auth, provider);
  await ensureUserExists(result.user, role);
  return result.user;
};

export const logOut = () => signOut(auth);

export const ensureUserExists = async (user: FirebaseUser, role: UserRole) => {
  const userRef = doc(db, "users", user.uid);
  const userSnap = await getDoc(userRef);

  if (!userSnap.exists()) {
    await setDoc(userRef, {
      id: user.uid,
      email: user.email,
      role: role,
      createdAt: Timestamp.now()
    });

    // Create empty profile
    if (role === 'student') {
      await setDoc(doc(db, "student_profiles", user.uid), {
        userId: user.uid,
        fullName: user.displayName || "",
        university: "",
        department: "",
        level: "",
        skills: [],
        projects: [],
        completionPercentage: 0
      });
    } else if (role === 'company') {
      await setDoc(doc(db, "companies", user.uid), {
        userId: user.uid,
        companyName: user.displayName || "",
        description: "",
        industry: "",
        website: "",
        location: "",
        verified: false
      });
    }
  }
};
