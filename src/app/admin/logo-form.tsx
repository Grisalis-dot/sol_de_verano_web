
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
import { Upload } from 'lucide-react';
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
        // Delete old logo if exists
        if (settings?.logoUrl) {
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
        toast({ title: 'Logo actualizado' });
        reset();
    } catch (error) {
        toast({ variant: 'destructive', title: 'Error al subir logo' });
    } finally {
        setIsSubmitting(false);
    }
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>Logo del Sitio</CardTitle>
        <CardDescription>Sube el logo principal.</CardDescription>
      </CardHeader>
      <CardContent>
        {isLoading ? <Skeleton className="h-24 w-full" /> : (
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
            <div className="flex items-center gap-4">
              <div className="relative h-20 w-20 bg-muted/30 p-2 rounded-md border flex items-center justify-center">
                {previewImage && <Image src={previewImage} alt="Logo" width={64} height={64} className="object-contain" />}
              </div>
              <div className="flex-grow space-y-2">
                <Input type="file" accept="image/*" {...register('logoFile')} disabled={isSubmitting} />
                <Button type="submit" disabled={isSubmitting || !logoFile} size="sm">
                  {isSubmitting ? 'Subiendo...' : 'Actualizar Logo'}
                </Button>
              </div>
            </div>
          </form>
        )}
      </CardContent>
    </Card>
  );
}
