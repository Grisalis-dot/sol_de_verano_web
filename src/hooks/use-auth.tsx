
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
import { doc, setDoc, getDoc } from 'firebase/firestore';
import type { User } from '@/lib/types';
import { useRouter } from 'next/navigation';

interface AuthContextType {
  user: User | null;
  firebaseUser: FirebaseUser | null;
  loading: boolean;
  login: (email: string, pass: string) => Promise<void>;
  logout: () => void;
  register: (userData: Omit<User, 'id' | 'orders' | 'addresses'> & { password: string }) => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [firebaseUser, setFirebaseUser] = useState<FirebaseUser | null>(null);
  const [loading, setLoading] = useState(true);
  const { auth, firestore } = useFirebase();
  const router = useRouter();

  useEffect(() => {
    if (!auth || !firestore) {
        return;
    }
    const unsubscribe = onAuthStateChanged(auth, async (fbUser) => {
      if (fbUser) {
        setFirebaseUser(fbUser);
        const docRef = doc(firestore, 'users', fbUser.uid);
        const docSnap = await getDoc(docRef);
        
        if (docSnap.exists()) {
          setUser(docSnap.data() as User);
        } else {
          // Fallback if firestore document doesn't exist yet
          setUser({
            id: fbUser.uid,
            name: fbUser.displayName || 'Usuario',
            email: fbUser.email || '',
            documentId: '',
            phone: '',
            department: '',
            city: '',
            addressDetail: '',
            addresses: [],
            orders: [],
          });
        }
      } else {
        setFirebaseUser(null);
        setUser(null);
      }
      setLoading(false);
    });

    return () => unsubscribe();
  }, [auth, firestore]);

  const login = async (email: string, pass: string) => {
    await signInWithEmailAndPassword(auth!, email, pass);
  };

  const register = async (data: Omit<User, 'id' | 'orders' | 'addresses'> & { password: string }) => {
    if (!auth || !firestore) return;

    const userCredential = await createUserWithEmailAndPassword(
      auth,
      data.email,
      data.password
    );

    const firebaseUser = userCredential.user;

    await updateProfile(firebaseUser, {
      displayName: data.name,
    });

    const newUser: User = {
      id: firebaseUser.uid,
      name: data.name,
      email: data.email,
      documentId: data.documentId,
      phone: data.phone,
      department: data.department,
      city: data.city,
      addressDetail: data.addressDetail,
      addresses: [`${data.addressDetail}, ${data.city}, ${data.department}`],
      orders: [],
    };

    // Save to Firestore
    await setDoc(doc(firestore, 'users', firebaseUser.uid), newUser);
    
    setFirebaseUser(firebaseUser);
    setUser(newUser);
  };

  const logout = async () => {
    await signOut(auth!);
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
