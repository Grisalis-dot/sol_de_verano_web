
'use client';

import { useState, useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { useFirestore, useDoc, useMemoFirebase } from '@/firebase';
import { doc, setDoc } from 'firebase/firestore';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useToast } from '@/hooks/use-toast';
import { Skeleton } from '@/components/ui/skeleton';
import { Save } from 'lucide-react';
import type { CompanyInfo } from '@/lib/types';

const companySchema = z.object({
  name: z.string().min(2, 'El nombre es requerido.'),
  nit: z.string().min(5, 'NIT o CC requerido.'),
  address: z.string().min(5, 'Dirección requerida.'),
  email: z.string().email('Email inválido.'),
  phone: z.string().min(7, 'Teléfono requerido.'),
});

export default function CompanySettingsForm() {
  const firestore = useFirestore();
  const { toast } = useToast();
  const [isSubmitting, setIsSubmitting] = useState(false);

  const companyDocRef = useMemoFirebase(() => {
    if (!firestore) return null;
    return doc(firestore, 'settings', 'company');
  }, [firestore]);

  const { data: companyData, isLoading } = useDoc<CompanyInfo>(companyDocRef);

  const { register, handleSubmit, reset, formState: { errors } } = useForm<CompanyInfo>({
    resolver: zodResolver(companySchema),
  });

  useEffect(() => {
    if (companyData) reset(companyData);
  }, [companyData, reset]);

  const onSubmit = async (data: CompanyInfo) => {
    if (!companyDocRef) return;
    setIsSubmitting(true);
    try {
      await setDoc(companyDocRef, data, { merge: true });
      toast({ title: 'Datos actualizados', description: 'La información de la empresa ha sido guardada.' });
    } catch (error) {
      toast({ variant: 'destructive', title: 'Error', description: 'No se pudo guardar la información.' });
    } finally {
      setIsSubmitting(false);
    }
  };

  if (isLoading) return <Skeleton className="h-64 w-full" />;

  return (
    <Card>
      <CardHeader>
        <CardTitle>Información de la Empresa</CardTitle>
        <CardDescription>Datos legales y de contacto para facturación y envíos.</CardDescription>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <div className="grid sm:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label>Nombre de la Empresa</Label>
              <Input {...register('name')} placeholder="Sol de Verano S.A.S" />
              {errors.name && <p className="text-xs text-destructive">{errors.name.message}</p>}
            </div>
            <div className="space-y-2">
              <Label>NIT o CC</Label>
              <Input {...register('nit')} placeholder="900.000.000-1" />
              {errors.nit && <p className="text-xs text-destructive">{errors.nit.message}</p>}
            </div>
          </div>
          <div className="space-y-2">
            <Label>Dirección Física</Label>
            <Input {...register('address')} placeholder="Calle Principal, Palomino" />
            {errors.address && <p className="text-xs text-destructive">{errors.address.message}</p>}
          </div>
          <div className="grid sm:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label>Correo Electrónico</Label>
              <Input {...register('email')} type="email" placeholder="contacto@soldeverano.com" />
              {errors.email && <p className="text-xs text-destructive">{errors.email.message}</p>}
            </div>
            <div className="space-y-2">
              <Label>Teléfono de Contacto</Label>
              <Input {...register('phone')} placeholder="+57 300 000 0000" />
              {errors.phone && <p className="text-xs text-destructive">{errors.phone.message}</p>}
            </div>
          </div>
          <Button type="submit" disabled={isSubmitting} className="w-full">
            {isSubmitting ? 'Guardando...' : <><Save className="mr-2 h-4 w-4" /> Actualizar Datos de Empresa</>}
          </Button>
        </form>
      </CardContent>
    </Card>
  );
}
