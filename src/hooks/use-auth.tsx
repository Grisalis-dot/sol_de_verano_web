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
        if (!loading) setLoading(true);
        return;
    }
    const unsubscribe = onAuthStateChanged(auth, (fbUser) => {
      if (fbUser) {
        setFirebaseUser(fbUser);
        setUser({
          id: fbUser.uid,
          name: fbUser.displayName || 'Usuario',
          email: fbUser.email || '',
          addresses: ['Calle Falsa 123, Palomino, La Guajira'], 
          orders: mockOrders, 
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
      
      const updatedUser = getAuth().currentUser;
      if (updatedUser) {
        // We need to manually set the state because onAuthStateChanged might not fire immediately
        setFirebaseUser(updatedUser);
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
