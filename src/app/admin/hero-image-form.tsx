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
import { Upload, AlertCircle, Loader2 } from 'lucide-react';
import Image from 'next/image';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';

const formSchema = z.object({
  heroImageFile: z
    .custom<FileList>()
    .transform((files) => (files && files.length > 0 ? files[0] : null))
    .nullable(),
});

type HeroImageFormData = z.infer<typeof formSchema>;

export default function HeroImageForm() {
  const firestore = useFirestore();
  const storage = useStorage();
  const { toast } = useToast();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [currentHeroImage, setCurrentHeroImage] = useState<string | null>(null);
  const [previewImage, setPreviewImage] = useState<string | null>(null);

  const settingsDocRef = useMemoFirebase(() => {
    if (!firestore) return null;
    return doc(firestore, 'settings', 'homepage');
  }, [firestore]);

  const { data: settings, isLoading: isLoadingSettings } = useDoc<{ heroImageUrl: string }>(settingsDocRef);

  const {
    register,
    handleSubmit,
    watch,
    reset,
    formState: { errors: formErrors },
  } = useForm<HeroImageFormData>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      heroImageFile: null,
    },
  });

  const heroImageFile = watch('heroImageFile');

  useEffect(() => {
    if (settings?.heroImageUrl) {
      setCurrentHeroImage(settings.heroImageUrl);
      if (!heroImageFile) {
        setPreviewImage(settings.heroImageUrl);
      }
    } else if (!isLoadingSettings) {
        setPreviewImage("/fondo.jpg");
    }
  }, [settings, heroImageFile, isLoadingSettings]);
  
  useEffect(() => {
    if (heroImageFile && heroImageFile instanceof File) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setPreviewImage(reader.result as string);
      };
      reader.readAsDataURL(heroImageFile);
    } else if (currentHeroImage) {
        setPreviewImage(currentHeroImage);
    }
  }, [heroImageFile, currentHeroImage]);


  const onSubmit = async (data: HeroImageFormData) => {
    if (!firestore || !storage || !settingsDocRef) return;
    
    if (!data.heroImageFile || !(data.heroImageFile instanceof File)) {
        toast({
            variant: 'destructive',
            title: 'Error',
            description: 'Por favor, selecciona un archivo de imagen válido.',
        });
        return;
    }

    setIsSubmitting(true);
    
    try {
        const file = data.heroImageFile;
        const storageRef = ref(storage, `hero/${Date.now()}-${file.name}`);
        
        await uploadBytes(storageRef, file);
        const downloadURL = await getDownloadURL(storageRef);

        await setDoc(settingsDocRef, { heroImageUrl: downloadURL }, { merge: true });

        setCurrentHeroImage(downloadURL);
        setPreviewImage(downloadURL);
        toast({ title: 'Imagen principal actualizada', description: 'La nueva imagen se mostrará en la página de inicio.' });
        reset();
    } catch (error: any) {
        console.error("Error updating hero image:", error);
        toast({ 
          variant: 'destructive', 
          title: 'Error de red / CORS', 
          description: 'No se pudo subir la imagen. Es muy probable que necesites configurar CORS en tu bucket de Firebase Storage.' 
        });
    } finally {
        setIsSubmitting(false);
    }
  };
  
  return (
    <Card className="shadow-lg border-none">
      <CardHeader>
        <CardTitle>Imagen de Portada</CardTitle>
        <CardDescription>Esta imagen aparecerá en la parte superior de la página de inicio.</CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <Alert variant="destructive" className="bg-destructive/10 border-destructive/20">
          <AlertCircle className="h-4 w-4" />
          <AlertTitle className="font-bold">Error de CORS</AlertTitle>
          <AlertDescription className="text-xs">
            Si recibes un error de red, debes configurar el CORS de tu bucket en Google Cloud Console.
          </AlertDescription>
        </Alert>

        {isLoadingSettings ? (
          <Skeleton className="h-48 w-full rounded-xl" />
        ) : (
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
            <div className="space-y-2">
              <Label className="font-semibold">Vista Previa Actual</Label>
              <div className="relative aspect-video w-full overflow-hidden rounded-xl border-4 border-white shadow-inner bg-muted">
                {previewImage ? (
                  <Image src={previewImage} alt="Vista previa" fill className="object-cover" />
                ) : (
                  <div className="flex h-full items-center justify-center text-muted-foreground">
                    Sin imagen cargada
                  </div>
                )}
              </div>
            </div>
            
            <div className="space-y-2">
                <Label htmlFor="heroImageFile" className="font-semibold">Elegir Nueva Imagen</Label>
                <Input
                    id="heroImageFile"
                    type="file"
                    accept="image/*"
                    className="cursor-pointer file:bg-primary file:text-white file:border-none file:rounded-full file:px-4 file:mr-4"
                    {...register('heroImageFile')}
                    disabled={isSubmitting}
                />
                {formErrors.heroImageFile && <p className="text-sm text-destructive">{formErrors.heroImageFile.message as string}</p>}
            </div>
            
            <Button type="submit" disabled={isSubmitting} className="w-full rounded-full shadow-lg h-12">
                {isSubmitting ? (
                    <><Loader2 className="mr-2 h-4 w-4 animate-spin" /> Guardando...</>
                ) : (
                    <><Upload className="mr-2 h-4 w-4" /> Subir y Guardar</>
                )}
            </Button>
          </form>
        )}
      </CardContent>
    </Card>
  );
}
