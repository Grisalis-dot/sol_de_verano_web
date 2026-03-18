
'use client';

import { useState, type FormEvent } from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { useAuth } from '@/hooks/use-auth';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { ScrollArea } from '@/components/ui/scroll-area';

const COLOMBIA_DATA = {
  "La Guajira": ["Palomino", "Riohacha", "Maicao", "Uribia"],
  "Magdalena": ["Santa Marta", "Ciénaga", "Fundación"],
  "Atlántico": ["Barranquilla", "Soledad", "Puerto Colombia"],
  "Bolívar": ["Cartagena", "Magangué", "Turbaco"],
  "Antioquia": ["Medellín", "Envigado", "Bello", "Rionegro"],
  "Bogotá D.C.": ["Bogotá"],
  "Valle del Cauca": ["Cali", "Palmira", "Buenaventura"]
};

export default function RegisterPage() {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    documentId: '',
    phone: '',
    department: '',
    city: '',
    addressDetail: ''
  });

  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');
  const { register } = useAuth();
  const router = useRouter();
  const searchParams = useSearchParams();
  const redirect = searchParams.get('redirect') || '/profile';

  const validatePassword = (pass: string) => {
    const minLength = pass.length >= 8;
    const hasUpper = /[A-Z]/.test(pass);
    const hasLower = /[a-z]/.test(pass);
    const hasNumber = /[0-9]/.test(pass);
    const hasSpecial = /[^A-Za-z0-9]/.test(pass);
    return minLength && hasUpper && hasLower && hasNumber && hasSpecial;
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError('');

    if (!validatePassword(formData.password)) {
      setError('La contraseña debe tener al menos 8 caracteres, una mayúscula, una minúscula, un número y un carácter especial.');
      return;
    }

    if (!formData.department || !formData.city) {
      setError('Por favor selecciona tu departamento y ciudad.');
      return;
    }

    setIsLoading(true);
    try {
      await register(formData);
      router.push(redirect);
    } catch (err: any) {
      setError(err.message || 'Error al registrar la cuenta. Inténtalo de nuevo.');
    } finally {
      setIsLoading(false);
    }
  };

  const departments = Object.keys(COLOMBIA_DATA);
  const cities = formData.department ? (COLOMBIA_DATA as any)[formData.department] : [];

  return (
    <div className="container flex min-h-[90vh] items-center justify-center py-12">
      <Card className="w-full max-w-xl shadow-2xl border-none">
        <CardHeader className="text-center">
          <CardTitle className="text-4xl font-headline font-bold text-primary">Crear Cuenta</CardTitle>
          <CardDescription>Únete a la comunidad de Sol de Verano.</CardDescription>
        </CardHeader>
        <CardContent>
          <ScrollArea className="max-h-[70vh] pr-4">
            <form onSubmit={handleSubmit} className="space-y-6">
              <div className="grid sm:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="name">Nombre Completo</Label>
                  <Input
                    id="name"
                    placeholder="Juan Pérez"
                    value={formData.name}
                    onChange={(e) => setFormData({...formData, name: e.target.value})}
                    required
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="documentId">CC o NIT</Label>
                  <Input
                    id="documentId"
                    placeholder="123456789"
                    value={formData.documentId}
                    onChange={(e) => setFormData({...formData, documentId: e.target.value})}
                    required
                  />
                </div>
              </div>

              <div className="grid sm:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="email">Correo Electrónico</Label>
                  <Input
                    id="email"
                    type="email"
                    placeholder="tu@email.com"
                    value={formData.email}
                    onChange={(e) => setFormData({...formData, email: e.target.value})}
                    required
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="phone">Teléfono / WhatsApp</Label>
                  <Input
                    id="phone"
                    placeholder="+57 300..."
                    value={formData.phone}
                    onChange={(e) => setFormData({...formData, phone: e.target.value})}
                    required
                  />
                </div>
              </div>

              <div className="grid sm:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>Departamento</Label>
                  <Select onValueChange={(val) => setFormData({...formData, department: val, city: ''})}>
                    <SelectTrigger>
                      <SelectValue placeholder="Selecciona..." />
                    </SelectTrigger>
                    <SelectContent>
                      {departments.map(dept => (
                        <SelectItem key={dept} value={dept}>{dept}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label>Ciudad / Municipio</Label>
                  <Select 
                    disabled={!formData.department}
                    onValueChange={(val) => setFormData({...formData, city: val})}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Selecciona..." />
                    </SelectTrigger>
                    <SelectContent>
                      {cities.map((city: string) => (
                        <SelectItem key={city} value={city}>{city}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="address">Dirección Específica</Label>
                <Input
                  id="address"
                  placeholder="Calle, número, conjunto, apto..."
                  value={formData.addressDetail}
                  onChange={(e) => setFormData({...formData, addressDetail: e.target.value})}
                  required
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="password">Contraseña</Label>
                <Input
                  id="password"
                  type="password"
                  placeholder="Mín. 8 caracteres (Aa1!)"
                  value={formData.password}
                  onChange={(e) => setFormData({...formData, password: e.target.value})}
                  required
                />
                <p className="text-[10px] text-muted-foreground">
                  Debe incluir mayúscula, minúscula, número y símbolo.
                </p>
              </div>

              {error && <p className="text-sm text-destructive bg-destructive/10 p-3 rounded-md border border-destructive/20">{error}</p>}
              
              <Button type="submit" className="w-full h-12 text-lg shadow-lg" disabled={isLoading}>
                {isLoading ? 'Creando cuenta...' : 'Finalizar Registro'}
              </Button>
            </form>
          </ScrollArea>
          <div className="mt-6 text-center text-sm">
            ¿Ya tienes una cuenta?{' '}
            <Link href={`/login?redirect=${redirect}`} className="font-bold text-primary hover:underline">
              Inicia sesión
            </Link>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
