'use client';

import {
  createContext,
  useContext,
  useState,
  useEffect,
  type ReactNode,
} from 'react';
import {
  getAuth,
  onAuthStateChanged,
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signOut,
  type User as FirebaseUser,
  updateProfile,
} from 'firebase/auth';
import { useFirebase } from '@/firebase/provider';
import type { User, Order } from '@/lib/types';
import { useRouter } from 'next/navigation';
import {mockOrders} from "@/lib/data";

interface AuthContextType {
  user: User | null;
  firebaseUser: FirebaseUser | null;
  loading: boolean;
  login: (email: string, pass: string) => Promise<void>;
  logout: () => void;
  register: (name: string, email: string, pass: string) => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [firebaseUser, setFirebaseUser] = useState<FirebaseUser | null>(null);
  const [loading, setLoading] = useState(true);
  const { auth } = useFirebase();
  const router = useRouter();

  useEffect(() => {
    if (!auth) {
        // Firebase Auth might not be initialized yet
        if (!loading) setLoading(true);
        return;
    }
    const unsubscribe = onAuthStateChanged(auth, (fbUser) => {
      if (fbUser) {
        setFirebaseUser(fbUser);
        // This is a simplified user object. In a real app, you might fetch
        // additional profile information from Firestore here.
        setUser({
          id: fbUser.uid,
          name: fbUser.displayName || 'Usuario',
          email: fbUser.email || '',
          addresses: ['Calle Falsa 123, Palomino, La Guajira'], // Mock data
          orders: mockOrders, // Mock data
        });
      } else {
        setFirebaseUser(null);
        setUser(null);
      }
      setLoading(false);
    });

    return () => unsubscribe();
  }, [auth, loading]);

  const login = async (email: string, pass: string) => {
    await signInWithEmailAndPassword(auth, email, pass);
  };

  const register = async (name: string, email: string, pass: string) => {
    const userCredential = await createUserWithEmailAndPassword(
      auth,
      email,
      pass
    );
    if (userCredential.user) {
      await updateProfile(userCredential.user, {
        displayName: name,
      });
      // Force a reload of the user to get the new display name
      await userCredential.user.reload();
      // Update state after profile update
      const updatedUser = getAuth().currentUser;
      setFirebaseUser(updatedUser);
      if (updatedUser) {
        setUser({
            id: updatedUser.uid,
            name: updatedUser.displayName || 'Usuario',
            email: updatedUser.email || '',
            addresses: [],
            orders: [],
        });
      }
    }
  };

  const logout = async () => {
    await signOut(auth);
    router.push('/');
    router.refresh(); // To ensure server components re-render with the new auth state
  };

  return (
    <AuthContext.Provider value={{ user, firebaseUser, loading, login, logout, register }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
