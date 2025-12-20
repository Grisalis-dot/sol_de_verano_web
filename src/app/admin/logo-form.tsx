'use client';

import { useState, useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { useFirestore, useDoc, useMemoFirebase, useStorage } from '@/firebase';
import { doc, setDoc } from 'firebase/firestore';
import { ref, uploadBytes, getDownloadURL } from 'firebase/storage';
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
    .transform((file) => (file && file.length > 0 ? file[0] : null))
    .nullable(),
});

type LogoFormData = z.infer<typeof formSchema>;

export default function LogoForm() {
  const firestore = useFirestore();
  const storage = useStorage();
  const { toast } = useToast();
  const [isLoading, setIsLoading] = useState(false);
  const [currentLogo, setCurrentLogo] = useState<string | null>(null);
  const [previewImage, setPreviewImage] = useState<string | null>(null);

  const settingsDocRef = useMemoFirebase(() => {
    if (!firestore) return null;
    return doc(firestore, 'settings', 'logo');
  }, [firestore]);

  const { data: settings, isLoading: isLoadingSettings } = useDoc<HomePageSettings>(settingsDocRef);

  const {
    register,
    handleSubmit,
    watch,
    reset,
    formState: { errors: formErrors },
  } = useForm<LogoFormData>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      logoFile: null,
    }
  });

  const logoFile = watch('logoFile');

  useEffect(() => {
    if (settings?.logoUrl) {
      setCurrentLogo(settings.logoUrl);
      setPreviewImage(settings.logoUrl);
    }
  }, [settings]);

  useEffect(() => {
    if (logoFile && logoFile instanceof File) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setPreviewImage(reader.result as string);
      };
      reader.readAsDataURL(logoFile);
    } else if (currentLogo) {
      setPreviewImage(currentLogo);
    }
  }, [logoFile, currentLogo]);


  const onSubmit = async (data: LogoFormData) => {
    if (!firestore || !storage || !settingsDocRef) return;
    if (!data.logoFile) {
      toast({
        variant: 'destructive',
        title: 'No has seleccionado ninguna imagen',
        description: 'Por favor, selecciona un archivo para subir.',
      });
      return;
    }

    setIsLoading(true);
    try {
      const file = data.logoFile;
      const storageRef = ref(storage, `logo/${Date.now()}-${file.name}`);
      const uploadResult = await uploadBytes(storageRef, file);
      
      const downloadURL = await getDownloadURL(uploadResult.ref);

      await setDoc(settingsDocRef, { logoUrl: downloadURL }, { merge: true });

      setCurrentLogo(downloadURL);
      toast({ title: 'Logo actualizado', description: 'El nuevo logo se mostrará en toda la web.' });
      reset();
    } catch (error) {
      console.error("Error updating logo:", error);
      toast({ variant: 'destructive', title: 'Error', description: 'No se pudo guardar la imagen.' });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>Logo del Sitio</CardTitle>
        <CardDescription>Sube el logo que aparecerá en el encabezado.</CardDescription>
      </CardHeader>
      <CardContent>
        {isLoadingSettings ? (
          <Skeleton className="h-24 w-full" />
        ) : (
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
            <div className="space-y-2">
              <Label>Logo Actual</Label>
              {previewImage ? (
                <div className="relative h-20 w-20 bg-muted/30 p-2 rounded-md border flex items-center justify-center">
                  <Image src={previewImage} alt="Vista previa del logo" width={64} height={64} className="object-contain" />
                </div>
              ) : (
                <div className="flex h-20 w-20 items-center justify-center rounded-md border border-dashed">
                  <p className="text-xs text-muted-foreground">No hay logo</p>
                </div>
              )}
            </div>
            
            <div className="space-y-2">
                <Label htmlFor="logoFile">Subir Nuevo Logo</Label>
                <Input
                    id="logoFile"
                    type="file"
                    accept="image/*,.svg"
                    className="file:text-foreground"
                    {...register('logoFile')}
                />
                {formErrors.logoFile && <p className="text-sm text-destructive">{formErrors.logoFile.message}</p>}
            </div>
            
            <Button type="submit" disabled={isLoading}>
                {isLoading ? 'Guardando...' : <><Upload className="mr-2 h-4 w-4" /> Guardar Logo</>}
            </Button>
          </form>
        )}
      </CardContent>
    </Card>
  );
}