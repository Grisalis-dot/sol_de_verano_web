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
import { Upload, AlertCircle } from 'lucide-react';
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
    } else {
        setPreviewImage("data:image/jpeg;base64,/9j/4AAQSkZJRgABAQAAAQABAAD/2wCEAAkGBxITEhUTExIWFhUXGB8bGBcXGBcZIBcgGBcaGBodHRodHSggGBolGxgaITEhJSorLi4uFx8zODMtNygtLisBCgoKDg0OGxAQGi8lICUvLS0tLzEtLS0tLi0tLS0vLS0uLS0tLS0tLS4rLS0tLS0tLy0tLSstLS0tLS0tLS0tLf/AABEIAQMAwgMBIgACEQEDEQH/xAAcAAACAgMBAQAAAAAAAAAAAAAFBgMEAAIHAQj/xABLEAACAQIEAwQHAwgIBAUFAAABAhEAAwQSITEFQVEGImFxEzKBkaGxwUJS0QcUI2JygrLwJDNzkqLC4fE0U2OzFRYlQ6MXdNLT4v/EABkBAAMBAQEAAAAAAAAAAAAAAAECAwAEBf/EADARAAICAQMBBwMDBAMAAAAAAAABAhEDEiExQQQTIlFhcfAyocFSkeEjgbHRBTPx/aAAwDAQACEQEDEQH/xAAcAAACAgMBAQAAAAAAAAAAAAAFBgMEAAIHAQj/xABLEAACAQIEAwQHAwgIBAUFAAABAhEAAwQSITEFQVEGImFxEzKBkaGxwUJS0QcUI2JygrLwJDNzkqLC4fE0U2OzFRYlQ6MXdNLT4v/EABkBAAMBAQEAAAAAAAAAAAAAAAECAwAEBf/EADARAAICAQMBBwMDBAMAAAAAAAABAhEDEiExQQQTIlFhcfAyocFSkeEjgbHRBTPx/9k=");
    }
  }, [settings, heroImageFile]);
  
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
          title: 'Error de subida', 
          description: 'No se pudo subir la imagen. Es muy probable que necesites configurar CORS en tu bucket de Storage para permitir subidas desde este dominio.' 
        });
    } finally {
        setIsSubmitting(false);
    }
  };
  
  return (
    <Card>
      <CardHeader>
        <CardTitle>Configuración de la Página de Inicio</CardTitle>
        <CardDescription>Sube la imagen principal que se muestra en la cabecera de la tienda.</CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <Alert variant="destructive" className="bg-destructive/10">
          <AlertCircle className="h-4 w-4" />
          <AlertTitle>Error de Red / CORS</AlertTitle>
          <AlertDescription className="text-xs">
            Si recibes <code>net::ERR_FAILED</code>, debes configurar el CORS de tu bucket en Google Cloud Console.
          </AlertDescription>
        </Alert>

        {isLoadingSettings ? (
          <Skeleton className="h-48 w-full" />
        ) : (
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
            <div className="space-y-2">
              <Label>Imagen Principal Actual</Label>
              {previewImage ? (
                <div className="relative aspect-video w-full max-w-lg overflow-hidden rounded-md border">
                  <Image src={previewImage} alt="Vista previa de la imagen principal" fill className="object-cover" />
                </div>
              ) : (
                <div className="flex aspect-video w-full max-w-lg items-center justify-center rounded-md border border-dashed">
                  <p className="text-muted-foreground">No hay imagen</p>
                </div>
              )}
            </div>
            
            <div className="space-y-2">
                <Label htmlFor="heroImageFile">Subir Nueva Imagen</Label>
                <Input
                    id="heroImageFile"
                    type="file"
                    accept="image/*"
                    className="file:text-foreground"
                    {...register('heroImageFile')}
                    disabled={isSubmitting}
                />
                {formErrors.heroImageFile && <p className="text-sm text-destructive">{formErrors.heroImageFile.message as string}</p>}
            </div>
            
            <Button type="submit" disabled={isSubmitting}>
                {isSubmitting ? 'Guardando...' : <><Upload className="mr-2 h-4 w-4" /> Guardar y Subir Imagen</>}
            </Button>
          </form>
        )}
      </CardContent>
    </Card>
  );
}