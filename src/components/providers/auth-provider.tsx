"use client";

import { useEffect } from "react";
import { onAuthStateChanged } from "firebase/auth";
import { auth } from "@/lib/firebase";
import { useAppStore } from "@/store/use-app-store";
import { getStudentProfile, getCompanyProfile } from "@/lib/firestore";
import { doc, onSnapshot, Unsubscribe } from "firebase/firestore";
import { db } from "@/lib/firestore";
import { usePathname } from "next/navigation";
import { ensureUserExists } from "@/lib/auth";

export default function AuthProvider({ children }: { children: React.ReactNode }) {
  const { setUser, setIsLoading, clearStore, user, isLoading } = useAppStore();
  const pathname = usePathname();

  useEffect(() => {
    setIsLoading(true);

    // Timeout to force loading to false if Firebase doesn't respond
    const timeout = setTimeout(() => {
      setIsLoading(false);
    }, 3000); // 3 second timeout

    let unsubscribeUser: (() => void) | null = null;

    const unsubscribe = onAuthStateChanged(auth, async (firebaseUser) => {
      clearTimeout(timeout);

      if (firebaseUser) {
        console.log('Firebase auth state changed - user logged in:', firebaseUser.uid);

        // Get tempRole from sessionStorage (set during signup/login)
        const tempRole = sessionStorage.getItem('tempRole') as string | null;
        if (tempRole) {
          console.log('Using tempRole from sessionStorage:', tempRole);
          sessionStorage.removeItem('tempRole'); // Clean up
        }

        // Ensure user document exists BEFORE setting up snapshot listener
        try {
          await ensureUserExists(firebaseUser, tempRole as any || 'student');
        } catch (error) {
          console.error('Error ensuring user exists:', error);
          // Continue anyway - snapshot listener will handle it
        }

        // Then listen for Firestore user data to get role and other fields
        const userRef = doc(db, "users", firebaseUser.uid);
        unsubscribeUser = onSnapshot(userRef, (userSnap) => {
          if (userSnap.exists()) {
            const userData = userSnap.data();
            const role = userData.role as string;
            console.log('Firestore user data loaded (real-time), role:', role);
            setUser({
              id: firebaseUser.uid,
              email: firebaseUser.email,
              displayName: firebaseUser.displayName,
              photoURL: firebaseUser.photoURL,
              role,
              tempRole: null, // No longer needed once Firestore role is loaded
              createdAt: userData.createdAt ?? null,
              updatedAt: userData.updatedAt ?? null,
              deletedAt: userData.deletedAt ?? null,
              isActive: userData.isActive ?? true,
              isVerified: userData.isVerified ?? firebaseUser.emailVerified,
              isPremium: userData.isPremium ?? false,
            });
            setIsLoading(false);
          } else {
            console.log('Firestore user doc does not exist yet for:', firebaseUser.uid, '- waiting for creation');
            // Set basic user info from Firebase Auth with tempRole while waiting
            setUser({
              id: firebaseUser.uid,
              email: firebaseUser.email,
              displayName: firebaseUser.displayName,
              photoURL: firebaseUser.photoURL,
              role: null, // Will be updated from Firestore
              tempRole, // Use tempRole from sessionStorage for immediate routing
              createdAt: null,
              updatedAt: null,
              deletedAt: null,
              isActive: true,
              isVerified: firebaseUser.emailVerified,
              isPremium: false,
            });
            setIsLoading(false);
          }
        });
      } else {
        console.log('Firebase auth state changed - user logged out');
        clearStore(); // Clear persisted data when user logs out
        setIsLoading(false);
      }
    });

    return () => {
      clearTimeout(timeout);
      unsubscribe();
      if (unsubscribeUser) unsubscribeUser();
    };
  }, [setUser, setIsLoading, clearStore]);

  // Separate effect to handle redirects after user is loaded
  useEffect(() => {
    if (!user || !user.role || isLoading) return;

    // Redirect authenticated users from auth pages to their dashboard
    if (pathname?.startsWith('/auth')) {
      // Use window.location for immediate redirect to avoid router initialization issues
      if (user.role === 'student') {
        window.location.href = '/dashboard';
      } else if (user.role === 'company') {
        window.location.href = '/dashboard/company';
      } else if (user.role === 'university') {
        window.location.href = '/dashboard/university';
      } else if (user.role === 'mentor') {
        window.location.href = '/dashboard/mentor';
      } else if (user.role === 'admin') {
        window.location.href = '/admin';
      }
    }
  }, [user, pathname, isLoading]);

  return <>{children}</>;
}
