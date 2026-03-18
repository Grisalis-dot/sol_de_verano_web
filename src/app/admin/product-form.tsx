'use client';

import { useState, useEffect } from 'react';
import { useForm, Controller, useFieldArray } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { useFirestore, useStorage } from '@/firebase';
import { collection, setDoc, doc } from 'firebase/firestore';
import { ref, uploadBytes, getDownloadURL } from 'firebase/storage';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import type { Product } from '@/lib/types';
import { categories } from '@/lib/data';
import { useToast } from '@/hooks/use-toast';
import { ScrollArea } from '@/components/ui/scroll-area';
import { PlusCircle, Trash2, X, AlertTriangle, Loader2 } from 'lucide-react';
import { v4 as uuidv4 } from 'uuid';
import Image from 'next/image';
import { errorEmitter } from '@/firebase/error-emitter';
import { FirestorePermissionError } from '@/firebase/errors';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';

interface ProductFormProps {
  isOpen: boolean;
  setIsOpen: (open: boolean) => void;
  product: Product | null;
}

const variantSchema = z.object({
  id: z.string(),
  color: z.string().min(1, 'El color es requerido.'),
  size: z.string().min(1, 'La talla es requerida.'),
  stock: z.coerce.number().int().min(0, 'El stock no puede ser negativo.'),
});

const formSchema = z.object({
  name: z.string().min(3, 'El nombre debe tener al menos 3 caracteres.'),
  description: z.string().min(10, 'La descripción debe tener al menos 10 caracteres.'),
  price: z.coerce.number().positive('El precio debe ser un número positivo.'),
  category: z.string().min(1, 'Debes seleccionar una categoría.'),
  stock: z.coerce.number().int().min(0, 'El stock no puede ser negativo.'),
  images: z.custom<FileList>().optional(),
  videos: z.custom<FileList>().optional(),
  variants: z.array(variantSchema).optional(),
});

type ProductFormData = z.infer<typeof formSchema>;

export default function ProductForm({ isOpen, setIsOpen, product }: ProductFormProps) {
  const firestore = useFirestore();
  const storage = useStorage();
  const { toast } = useToast();
  const [isLoading, setIsLoading] = useState(false);
  const [existingImages, setExistingImages] = useState<string[]>([]);
  const [existingVideos, setExistingVideos] = useState<string[]>([]);
  const [imagePreviews, setImagePreviews] = useState<string[]>([]);
  
  const {
    register,
    handleSubmit,
    reset,
    control,
    watch,
    formState: { errors },
  } = useForm<ProductFormData>({
    resolver: zodResolver(formSchema),
    defaultValues: {
        name: '',
        description: '',
        price: 0,
        category: '',
        stock: 0,
        variants: [],
    }
  });

  const { fields, append, remove } = useFieldArray({
    control,
    name: "variants",
  });

  const watchCategory = watch("category");
  const isBeachwear = watchCategory === 'ropa-playa';
  const watchedImages = watch('images');

  useEffect(() => {
    if (watchedImages && watchedImages.length > 0) {
      const urls = Array.from(watchedImages).map(file => URL.createObjectURL(file));
      setImagePreviews(urls);
      return () => urls.forEach(url => URL.revokeObjectURL(url));
    } else {
      setImagePreviews([]);
    }
  }, [watchedImages]);

  useEffect(() => {
    if (isOpen) {
      if (product) {
        reset({
          name: product.name,
          description: product.description,
          price: product.price,
          category: product.category,
          stock: product.stock,
          variants: product.variants || [],
        });
        setExistingImages(product.images || []);
        setExistingVideos(product.videos || []);
      } else {
        reset({
          name: '',
          description: '',
          price: 0,
          category: '',
          stock: 0,
          variants: [],
        });
        setExistingImages([]);
        setExistingVideos([]);
      }
      setImagePreviews([]);
    }
  }, [product, reset, isOpen]);
  
  const generateSlug = (name: string) => {
    return name
      .toLowerCase()
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .replace(/ /g, '-')
      .replace(/[^\w-]+/g, '');
  };

  const uploadFiles = async (files: FileList | undefined, productId: string, type: 'images' | 'videos'): Promise<string[]> => {
    if (!storage || !files || files.length === 0) return [];

    const uploadPromises = Array.from(files).map(async (file) => {
      const fileId = uuidv4();
      const storagePath = `products/${productId}/${type}/${fileId}-${file.name}`;
      const storageRef = ref(storage, storagePath);
      await uploadBytes(storageRef, file);
      return await getDownloadURL(storageRef);
    });

    return Promise.all(uploadPromises);
  };

  const handleRemoveExistingImage = (imageUrl: string) => {
    setExistingImages(prev => prev.filter(url => url !== imageUrl));
  };

  const onSubmit = async (data: ProductFormData) => {
    if (!firestore || !storage) return;
    setIsLoading(true);

    try {
        const currentProductId = product?.id || doc(collection(firestore, 'products')).id;
        const docRef = doc(firestore, 'products', currentProductId);

        // Subir archivos
        let newImageUrls: string[] = [];
        let newVideoUrls: string[] = [];
        
        try {
            newImageUrls = await uploadFiles(data.images, currentProductId, 'images');
            newVideoUrls = await uploadFiles(data.videos, currentProductId, 'videos');
        } catch (storageError: any) {
            console.error("Storage upload error:", storageError);
            throw new Error(`Error de subida. Es muy probable que necesites configurar CORS en tu bucket de Firebase Storage para permitir subidas desde este dominio.`);
        }
        
        const finalImages = [...existingImages, ...newImageUrls];
        const finalVideos = [...existingVideos, ...newVideoUrls];

        if (finalImages.length === 0) {
            toast({ variant: 'destructive', title: 'Error', description: 'El producto debe tener al menos una imagen.' });
            setIsLoading(false);
            return;
        }

        const totalStock = isBeachwear 
            ? (data.variants || []).reduce((sum, v) => sum + Number(v.stock), 0)
            : Number(data.stock);

        const finalProductData = {
            id: currentProductId,
            name: data.name,
            description: data.description,
            price: Number(data.price),
            category: data.category,
            stock: totalStock,
            slug: generateSlug(data.name),
            variants: isBeachwear ? data.variants : [],
            images: finalImages,
            videos: finalVideos,
        };

        // Guardado en Firestore
        await setDoc(docRef, finalProductData, { merge: true });
        
        toast({ title: product ? 'Producto actualizado' : 'Producto creado' });
        setIsOpen(false);

    } catch (error: any) {
        console.error("Error processing product:", error);
        
        if (error.message?.includes('permission-denied')) {
             errorEmitter.emit('permission-error', new FirestorePermissionError({
                path: 'products',
                operation: 'write',
            }));
        } else {
            toast({ 
                variant: 'destructive', 
                title: 'Error al procesar', 
                description: error.message || 'No se pudo guardar el producto. Revisa la consola para más detalles.' 
            });
        }
    } finally {
        setIsLoading(false);
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={setIsOpen}>
      <DialogContent className="sm:max-w-2xl bg-background border-none shadow-2xl">
        <DialogHeader>
          <DialogTitle className="text-2xl font-headline font-bold">{product ? 'Editar Producto' : 'Añadir Nuevo Producto'}</DialogTitle>
        </DialogHeader>
        <ScrollArea className="max-h-[80vh] pr-6">
        <div className="space-y-6 py-4">
          <Alert variant="destructive" className="bg-destructive/10 border-destructive/20">
            <AlertTriangle className="h-4 w-4" />
            <AlertTitle className="font-bold">Nota de Desarrollo (CORS)</AlertTitle>
            <AlertDescription className="text-xs">
              Si la subida falla con <code>net::ERR_FAILED</code>, es un bloqueo de seguridad de Firebase. Debes configurar <b>CORS</b> en tu bucket de Google Cloud.
            </AlertDescription>
          </Alert>

          <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
            <div className="space-y-2">
              <Label htmlFor="name" className="text-foreground font-semibold">Nombre del Producto</Label>
              <Input id="name" {...register('name')} className="bg-white" />
              {errors.name && <p className="text-sm text-destructive">{errors.name.message}</p>}
            </div>

            <div className="space-y-2">
              <Label htmlFor="description" className="text-foreground font-semibold">Descripción</Label>
              <Textarea id="description" {...register('description')} className="bg-white min-h-[100px]" />
              {errors.description && <p className="text-sm text-destructive">{errors.description.message}</p>}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="price" className="text-foreground font-semibold">Precio (COP)</Label>
                <Input id="price" type="number" step="1" {...register('price')} className="bg-white" />
                {errors.price && <p className="text-sm text-destructive">{errors.price.message}</p>}
              </div>
              <div className="space-y-2">
                  <Label htmlFor="category" className="text-foreground font-semibold">Categoría</Label>
                  <Controller
                      name="category"
                      control={control}
                      render={({ field }) => (
                          <Select onValueChange={field.onChange} value={field.value}>
                              <SelectTrigger className="bg-white">
                                  <SelectValue placeholder="Selecciona..." />
                              </SelectTrigger>
                              <SelectContent>
                                  {categories.map((cat) => (
                                      <SelectItem key={cat.id} value={cat.slug}>{cat.name}</SelectItem>
                                  ))}
                              </SelectContent>
                          </Select>
                      )}
                  />
                  {errors.category && <p className="text-sm text-destructive">{errors.category.message}</p>}
              </div>
            </div>
            
            {isBeachwear ? (
              <div className="space-y-4 rounded-xl border-2 border-primary/10 p-5 bg-primary/5">
                  <div className="flex justify-between items-center mb-4">
                      <Label className="font-bold text-lg text-primary">Variantes de Talla y Color</Label>
                      <Button type="button" size="sm" onClick={() => append({ id: uuidv4(), color: '', size: '', stock: 0 })} className="rounded-full shadow-md">
                          <PlusCircle className="mr-2 h-4 w-4" /> Añadir
                      </Button>
                  </div>
                  <div className="space-y-3">
                    {fields.map((field, index) => (
                        <div key={field.id} className="grid grid-cols-1 sm:grid-cols-[1fr_1fr_1fr_40px] gap-3 items-end bg-white p-3 rounded-lg border shadow-sm">
                            <div className="space-y-1">
                                <Label className="text-xs font-bold text-muted-foreground">Color</Label>
                                <Input {...register(`variants.${index}.color`)} placeholder="Rojo" className="h-9"/>
                            </div>
                            <div className="space-y-1">
                                <Label className="text-xs font-bold text-muted-foreground">Talla</Label>
                                <Input {...register(`variants.${index}.size`)} placeholder="M" className="h-9" />
                            </div>
                            <div className="space-y-1">
                                <Label className="text-xs font-bold text-muted-foreground">Stock</Label>
                                <Input {...register(`variants.${index}.stock`)} type="number" className="h-9" />
                            </div>
                            <Button type="button" variant="ghost" size="icon" className="text-destructive hover:bg-destructive/10" onClick={() => remove(index)}>
                                <Trash2 className="h-4 w-4" />
                            </Button>
                        </div>
                    ))}
                    {fields.length === 0 && <p className="text-center text-sm text-muted-foreground py-4">No hay variantes definidas.</p>}
                  </div>
              </div>
            ) : (
               <div className="space-y-2">
                <Label htmlFor="stock" className="text-foreground font-semibold">Stock Total</Label>
                <Input id="stock" type="number" {...register('stock')} className="bg-white" />
                {errors.stock && <p className="text-sm text-destructive">{errors.stock.message}</p>}
              </div>
            )}

            <div className="space-y-3">
              <Label className="text-foreground font-semibold">Imágenes del Producto</Label>
              <Input id="images" type="file" accept="image/*" multiple {...register('images')} className="file:bg-primary file:text-white file:rounded-full file:px-4 file:mr-4 file:border-none bg-white cursor-pointer" />
              
              <div className="flex flex-wrap gap-3 mt-3">
                {existingImages.map((url, index) => (
                  <div key={index} className="relative w-28 h-28 group">
                    <Image src={url} alt="Existente" fill className="rounded-xl object-cover border-2 border-primary/10 shadow-sm" />
                    <Button type="button" variant="destructive" size="icon" className="absolute -top-2 -right-2 h-7 w-7 rounded-full shadow-lg opacity-0 group-hover:opacity-100 transition-opacity" onClick={() => handleRemoveExistingImage(url)}>
                      <X className="h-4 w-4" />
                    </Button>
                  </div>
                ))}
                 {imagePreviews.map((preview, index) => (
                  <div key={index} className="relative w-28 h-28">
                    <Image src={preview} alt="Vista previa" fill className="rounded-xl object-cover border-2 border-primary/20 shadow-md brightness-90" />
                    <div className="absolute inset-0 flex items-center justify-center">
                        <Loader2 className="h-5 w-5 text-white animate-spin" />
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <DialogFooter className="pt-8 border-t">
              <Button type="button" variant="outline" onClick={() => setIsOpen(false)} disabled={isLoading} className="rounded-full px-8">Cancelar</Button>
              <Button type="submit" disabled={isLoading} className="rounded-full px-8 shadow-xl min-w-[150px]">
                {isLoading ? (
                    <>
                        <Loader2 className="mr-2 h-4 w-4 animate-spin" /> 
                        Guardando...
                    </>
                ) : (
                    product ? 'Actualizar Producto' : 'Crear Producto'
                )}
              </Button>
            </DialogFooter>
          </form>
        </div>
        </ScrollArea>
      </DialogContent>
    </Dialog>
  );
}
