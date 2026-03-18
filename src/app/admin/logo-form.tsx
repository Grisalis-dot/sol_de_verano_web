'use client';

import { useState, useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { useFirestore, useDoc, useMemoFirebase, useStorage } from '@/firebase';
import { doc, setDoc } from 'firebase/firestore';
import { ref, uploadBytes, getDownloadURL, deleteObject } from 'firebase/storage';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useToast } from '@/hooks/use-toast';
import { Skeleton } from '@/components/ui/skeleton';
import { Upload, Loader2 } from 'lucide-react';
import Image from 'next/image';
import type { HomePageSettings } from '@/lib/types';

const formSchema = z.object({
  logoFile: z
    .custom<FileList>()
    .transform((files) => (files && files.length > 0 ? files[0] : null))
    .nullable(),
});

type LogoFormData = z.infer<typeof formSchema>;

export default function LogoForm() {
  const firestore = useFirestore();
  const storage = useStorage();
  const { toast } = useToast();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [previewImage, setPreviewImage] = useState<string | null>(null);

  const settingsDocRef = useMemoFirebase(() => {
    if (!firestore) return null;
    return doc(firestore, 'settings', 'logo');
  }, [firestore]);

  const { data: settings, isLoading } = useDoc<HomePageSettings>(settingsDocRef);

  const { register, handleSubmit, watch, reset } = useForm<LogoFormData>({
    resolver: zodResolver(formSchema),
  });

  const logoFile = watch('logoFile');

  useEffect(() => {
    if (settings?.logoUrl && !logoFile) setPreviewImage(settings.logoUrl);
    else if (!settings?.logoUrl && !logoFile) setPreviewImage("/soldeverano.jpg");
  }, [settings, logoFile]);

  useEffect(() => {
    if (logoFile && logoFile instanceof File) {
      const reader = new FileReader();
      reader.onloadend = () => setPreviewImage(reader.result as string);
      reader.readAsDataURL(logoFile);
    }
  }, [logoFile]);

  const onSubmit = async (data: LogoFormData) => {
    if (!firestore || !storage || !settingsDocRef || !data.logoFile) return;
    setIsSubmitting(true);
    try {
        // Delete old logo if exists and it's a URL from storage
        if (settings?.logoUrl && settings.logoUrl.includes('firebasestorage')) {
          try {
            const oldRef = ref(storage, settings.logoUrl);
            await deleteObject(oldRef);
          } catch (e) { console.warn("Could not delete old logo", e); }
        }

        const file = data.logoFile as File;
        const storageRef = ref(storage, `brand/logo-${Date.now()}`);
        await uploadBytes(storageRef, file);
        const downloadURL = await getDownloadURL(storageRef);

        await setDoc(settingsDocRef, { logoUrl: downloadURL }, { merge: true });
        toast({ title: 'Logo actualizado con éxito' });
        reset();
    } catch (error: any) {
        console.error("Logo upload error:", error);
        toast({ 
            variant: 'destructive', 
            title: 'Error de subida',
            description: 'No se pudo actualizar el logo. Por favor, intenta de nuevo.'
        });
    } finally {
        setIsSubmitting(false);
    }
  };

  return (
    <Card className="shadow-lg border-none">
      <CardHeader>
        <CardTitle>Logo de la Marca</CardTitle>
        <CardDescription>Sube tu logo oficial en alta resolución.</CardDescription>
      </CardHeader>
      <CardContent>
        {isLoading ? <Skeleton className="h-24 w-full rounded-xl" /> : (
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
            <div className="flex flex-col sm:flex-row items-center gap-6">
              <div className="relative h-28 w-28 bg-white p-3 rounded-full border-4 border-primary/10 shadow-md flex items-center justify-center overflow-hidden">
                {previewImage ? (
                  <Image src={previewImage} alt="Logo" width={80} height={80} className="object-contain" />
                ) : (
                  <Upload className="h-8 w-8 text-muted-foreground" />
                )}
              </div>
              <div className="flex-grow w-full space-y-4">
                <div className="space-y-2">
                    <Label htmlFor="logoFile" className="font-semibold">Subir nuevo archivo</Label>
                    <Input id="logoFile" type="file" accept="image/*" {...register('logoFile')} disabled={isSubmitting} className="cursor-pointer file:bg-primary file:text-white file:border-none file:rounded-full file:px-4 file:mr-4 h-12" />
                </div>
                <Button type="submit" disabled={isSubmitting || !logoFile} className="w-full sm:w-auto rounded-full px-8 shadow-lg">
                  {isSubmitting ? (
                    <><Loader2 className="mr-2 h-4 w-4 animate-spin" /> Actualizando...</>
                  ) : 'Actualizar Logo'}
                </Button>
              </div>
            </div>
          </form>
        )}
      </CardContent>
    </Card>
  );
}
