"use client";

import { useEffect } from "react";
import { onAuthStateChanged } from "firebase/auth";
import { auth } from "@/lib/firebase";
import { useAppStore } from "@/store/use-app-store";
import { getStudentProfile, getCompanyProfile } from "@/lib/firestore";
import { doc, getDoc } from "firebase/firestore";
import { db } from "@/lib/firestore";

export default function AuthProvider({ children }: { children: React.ReactNode }) {
  const { setUser, setIsLoading } = useAppStore();

  useEffect(() => {
    setIsLoading(true);
    const unsubscribe = onAuthStateChanged(auth, async (firebaseUser) => {
      if (firebaseUser) {
        // Fetch extra user data from Firestore (role)
        const userRef = doc(db, "users", firebaseUser.uid);
        const userSnap = await getDoc(userRef);
        
        if (userSnap.exists()) {
          const userData = userSnap.data();
          const role = userData.role as string;
          setUser({
            id: firebaseUser.uid,
            email: firebaseUser.email,
            displayName: firebaseUser.displayName,
            photoURL: firebaseUser.photoURL,
            role,
            createdAt: userData.createdAt ?? null,
            updatedAt: userData.updatedAt ?? null,
            deletedAt: userData.deletedAt ?? null,
            isActive: userData.isActive ?? true,
            isVerified: userData.isVerified ?? false,
            isPremium: userData.isPremium ?? false,
            isAdmin: role === "admin",
            isCompany: role === "company",
            isStudent: role === "student",
            isMentor: role === "mentor",
          });
        } else {
          // Fallback if user doc doesn't exist yet (should be handled in auth.ts)
          setUser(null);
        }
      } else {
        setUser(null);
      }
      setIsLoading(false);
    });

    return () => unsubscribe();
  }, [setUser, setIsLoading]);

  return <>{children}</>;
}
