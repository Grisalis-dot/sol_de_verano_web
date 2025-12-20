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
import type { HomePageSettings } from '@/lib/types';
import { Skeleton } from '@/components/ui/skeleton';

const formSchema = z.object({
  heroImageUrl: z.string().url('Por favor, introduce una URL válida.'),
});

type HeroImageFormData = z.infer<typeof formSchema>;

export default function HeroImageForm() {
  const firestore = useFirestore();
  const { toast } = useToast();
  const [isLoading, setIsLoading] = useState(false);

  const settingsDocRef = useMemoFirebase(() => {
    if (!firestore) return null;
    return doc(firestore, 'settings', 'homepage');
  }, [firestore]);

  const { data: settings, isLoading: isLoadingSettings } = useDoc<HomePageSettings>(settingsDocRef);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<HeroImageFormData>({
    resolver: zodResolver(formSchema),
  });

  useEffect(() => {
    if (settings) {
      reset({ heroImageUrl: settings.heroImageUrl });
    }
  }, [settings, reset]);

  const onSubmit = async (data: HeroImageFormData) => {
    if (!settingsDocRef) return;
    setIsLoading(true);
    try {
      await setDoc(settingsDocRef, data, { merge: true });
      toast({ title: 'Imagen principal actualizada', description: 'La nueva imagen se mostrará en la página de inicio.' });
    } catch (error) {
      console.error("Error updating hero image:", error);
      toast({ variant: 'destructive', title: 'Error', description: 'No se pudo guardar la imagen.' });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>Configuración de la Página de Inicio</CardTitle>
        <CardDescription>Cambia la imagen principal que se muestra en la cabecera de la tienda.</CardDescription>
      </CardHeader>
      <CardContent>
        {isLoadingSettings ? <Skeleton className="h-24 w-full" /> : (
            <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
            <div className="space-y-2">
                <Label htmlFor="heroImageUrl">URL de la Imagen Principal</Label>
                <Input
                id="heroImageUrl"
                {...register('heroImageUrl')}
                placeholder="https://images.unsplash.com/..."
                />
                {errors.heroImageUrl && <p className="text-sm text-destructive">{errors.heroImageUrl.message}</p>}
            </div>
            <Button type="submit" disabled={isLoading}>
                {isLoading ? 'Guardando...' : 'Guardar Imagen Principal'}
            </Button>
            </form>
        )}
      </CardContent>
    </Card>
  );
}
