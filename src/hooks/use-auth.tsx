'use client';

import { createContext, useContext, useState, useEffect, type ReactNode } from 'react';
import type { User } from '@/lib/types';
import { mockUser } from '@/lib/data';
import { useRouter } from 'next/navigation';

interface AuthContextType {
  user: User | null;
  login: (email: string, pass: string) => Promise<void>;
  logout: () => void;
  register: (name: string, email: string, pass: string) => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const router = useRouter();

  useEffect(() => {
    // Check for a logged-in user in localStorage
    try {
      const storedUser = localStorage.getItem('raices-user');
      if (storedUser) {
        setUser(JSON.parse(storedUser));
      }
    } catch (e) {
      console.error("Could not parse user from localStorage", e);
      localStorage.removeItem('raices-user');
    }
    setLoading(false);
  }, []);

  const login = async (email: string, pass: string) => {
    // Mock login: always successful with mockUser data
    return new Promise<void>((resolve) => {
      setTimeout(() => {
        const loggedInUser = { ...mockUser, email, name: mockUser.name };
        setUser(loggedInUser);
        localStorage.setItem('raices-user', JSON.stringify(loggedInUser));
        resolve();
      }, 500);
    });
  };

  const register = async (name: string, email: string, pass: string) => {
     // Mock registration: same as login
     return new Promise<void>((resolve) => {
      setTimeout(() => {
        const newUser = { ...mockUser, email, name };
        setUser(newUser);
        localStorage.setItem('raices-user', JSON.stringify(newUser));
        resolve();
      }, 500);
    });
  };

  const logout = () => {
    setUser(null);
    localStorage.removeItem('raices-user');
    router.push('/');
    router.refresh();
  };

  return (
    <AuthContext.Provider value={{ user, login, logout, register }}>
      {!loading && children}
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
