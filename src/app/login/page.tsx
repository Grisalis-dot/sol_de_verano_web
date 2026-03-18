'use client';

import { useState, type FormEvent } from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { useAuth } from '@/hooks/use-auth';
import { useFirebase } from '@/firebase';
import { sendPasswordResetEmail } from 'firebase/auth';
import { collection, query, where, getDocs } from 'firebase/firestore';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { ArrowLeft } from 'lucide-react';

export default function LoginPage() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');
  const [view, setView] = useState<'login' | 'forgot'>('login');
  
  // Forgot password states
  const [resetEmail, setResetEmail] = useState('');
  const [isResetLoading, setIsResetLoading] = useState(false);
  const [resetError, setResetError] = useState('');
  const [resetSuccess, setResetSuccess] = useState(false);

  const { login } = useAuth();
  const { auth, firestore } = useFirebase();
  const router = useRouter();
  const searchParams = useSearchParams();
  const redirect = searchParams.get('redirect') || '/profile';

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setError('');
    try {
      await login(email, password);
      router.push(redirect);
    } catch (err) {
      setError('Error al iniciar sesión. Por favor, verifica tus credenciales.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleForgotPassword = async (e: FormEvent) => {
    e.preventDefault();
    if (!auth || !firestore) return;

    setIsResetLoading(true);
    setResetError('');
    setResetSuccess(false);

    try {
      // 1. Verificar si el correo existe en la colección de usuarios
      const usersRef = collection(firestore, 'users');
      const q = query(usersRef, where('email', '==', resetEmail));
      const querySnapshot = await getDocs(q);

      if (querySnapshot.empty) {
        setResetError('Lo lamento, correo inválido o no existe un cliente con este correo.');
        setIsResetLoading(false);
        return;
      }

      // 2. Enviar correo de restablecimiento (método seguro de Firebase)
      await sendPasswordResetEmail(auth, resetEmail);
      setResetSuccess(true);
    } catch (err: any) {
      console.error(err);
      setResetError('Ocurrió un error al intentar procesar tu solicitud. Inténtalo de nuevo.');
    } finally {
      setIsResetLoading(false);
    }
  };

  if (view === 'forgot') {
    return (
      <div className="container flex min-h-[80vh] items-center justify-center py-12">
        <Card className="w-full max-w-md border-none shadow-xl">
          <CardHeader className="text-center">
            <Button 
              variant="ghost" 
              size="sm" 
              className="absolute left-4 top-4" 
              onClick={() => { setView('login'); setResetError(''); setResetSuccess(false); }}
            >
              <ArrowLeft className="mr-2 h-4 w-4" /> Volver
            </Button>
            <CardTitle className="text-3xl font-headline mt-4">Recuperar Contraseña</CardTitle>
            <CardDescription>
              Confirma que el correo sea el correcto para enviarte las instrucciones.
            </CardDescription>
          </CardHeader>
          <CardContent>
            {resetSuccess ? (
              <div className="text-center space-y-4 py-4">
                <div className="bg-green-100 text-green-800 p-4 rounded-md text-sm">
                  ¡Listo! Hemos enviado un enlace de recuperación a <strong>{resetEmail}</strong>. Revisa tu bandeja de entrada.
                </div>
                <Button className="w-full" onClick={() => setView('login')}>Volver al Ingreso</Button>
              </div>
            ) : (
              <form onSubmit={handleForgotPassword} className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="reset-email">Correo Electrónico</Label>
                  <Input
                    id="reset-email"
                    type="email"
                    placeholder="tu@email.com"
                    value={resetEmail}
                    onChange={(e) => setResetEmail(e.target.value)}
                    required
                  />
                </div>
                {resetError && <p className="text-sm text-destructive bg-destructive/10 p-3 rounded-md">{resetError}</p>}
                <Button type="submit" className="w-full" disabled={isResetLoading}>
                  {isResetLoading ? 'Verificando...' : 'Enviar Instrucciones'}
                </Button>
              </form>
            )}
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="container flex min-h-[80vh] items-center justify-center py-12">
      <Card className="w-full max-w-md border-none shadow-xl">
        <CardHeader className="text-center">
          <CardTitle className="text-3xl font-headline">Iniciar Sesión</CardTitle>
          <CardDescription>Bienvenido de nuevo a Sol de Verano.</CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="email">Correo Electrónico</Label>
              <Input
                id="email"
                type="email"
                placeholder="tu@email.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
            </div>
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <Label htmlFor="password">Contraseña</Label>
                <button 
                  type="button"
                  onClick={() => setView('forgot')}
                  className="text-xs text-primary hover:underline font-medium"
                >
                  ¿Has olvidado tu contraseña?
                </button>
              </div>
              <Input
                id="password"
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
              />
            </div>
            {error && <p className="text-sm text-destructive bg-destructive/10 p-3 rounded-md">{error}</p>}
            <Button type="submit" className="w-full h-12 text-base" disabled={isLoading}>
              {isLoading ? 'Ingresando...' : 'Ingresar'}
            </Button>
          </form>
          <div className="mt-6 text-center text-sm">
            ¿No tienes una cuenta?{' '}
            <Link href={`/register?redirect=${redirect}`} className="font-bold text-primary hover:underline">
              Regístrate aquí
            </Link>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
