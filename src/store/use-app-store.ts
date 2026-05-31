import { Timestamp } from "firebase/firestore";
import { create } from "zustand";
import { persist } from "zustand/middleware";

interface User {
  id: string;
  email: string | null;
  displayName: string | null;
  photoURL: string | null;
  role: string | null;
  tempRole: string | null; // Temporary role from auth, used before Firestore loads
  createdAt: Timestamp | null;
  updatedAt: Timestamp | null;
  deletedAt: Timestamp | null;
  isActive: boolean;
  isVerified: boolean;
  isPremium: boolean;
}

interface AppState {
  user: User | null;
  setUser: (user: User | null) => void;
  isLoading: boolean;
  setIsLoading: (loading: boolean) => void;
  clearStore: () => void;
}

export const useAppStore = create<AppState>()(
  persist(
    (set) => ({
      user: null,
      setUser: (user) => {
        console.log('Setting user in store:', user);
        set({ user });
      },
      isLoading: true,
      setIsLoading: (loading) => {
        console.log('Setting isLoading:', loading);
        set({ isLoading: loading });
      },
      clearStore: () => {
        // Clear localStorage directly to ensure persisted data is removed
        if (typeof window !== 'undefined') {
          localStorage.removeItem('app-storage');
          localStorage.removeItem('app-storage-state'); // Zustand persist might use this too
        }
        console.log('Clearing store');
        // Force a re-render by setting to null first
        set({ user: null, isLoading: false });
      },
    }),
    {
      name: "app-storage",
    }
  )
);
