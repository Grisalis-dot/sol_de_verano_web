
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
import { PlusCircle, Trash2, X, Loader2, Video, Image as ImageIcon } from 'lucide-react';
import { v4 as uuidv4 } from 'uuid';
import Image from 'next/image';
import { errorEmitter } from '@/firebase/error-emitter';
import { FirestorePermissionError } from '@/firebase/errors';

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
  const [isSubmitting, setIsSubmitting] = useState(false);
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
      try {
        await uploadBytes(storageRef, file);
        return await getDownloadURL(storageRef);
      } catch (e) {
        console.error(`Error uploading ${type}:`, e);
        throw e;
      }
    });

    return Promise.all(uploadPromises);
  };

  const onSubmit = async (data: ProductFormData) => {
    if (!firestore || !storage) return;
    setIsSubmitting(true);

    try {
        const currentProductId = product?.id || doc(collection(firestore, 'products')).id;
        const docRef = doc(firestore, 'products', currentProductId);

        // Upload files (must await these to get URLs)
        let newImageUrls: string[] = [];
        let newVideoUrls: string[] = [];
        
        try {
          newImageUrls = await uploadFiles(data.images, currentProductId, 'images');
          newVideoUrls = await uploadFiles(data.videos, currentProductId, 'videos');
        } catch (uploadError: any) {
          toast({ 
            variant: 'destructive', 
            title: 'Error de red', 
            description: 'No se pudieron subir los archivos. Verifica tu conexión.' 
          });
          setIsSubmitting(false);
          return;
        }
        
        const finalImages = [...existingImages, ...newImageUrls];
        const finalVideos = [...existingVideos, ...newVideoUrls];

        if (finalImages.length === 0) {
            toast({ variant: 'destructive', title: 'Faltan imágenes', description: 'El producto debe tener al menos una imagen.' });
            setIsSubmitting(false);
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

        // Blocking Firestore update (Esperamos a que termine de guardar)
        await setDoc(docRef, finalProductData, { merge: true });
        
        toast({ title: product ? 'Producto actualizado' : 'Producto creado' });
        setIsOpen(false);

    } catch (error: any) {
        console.error("Submission error:", error);
        
        // Detectar si el error fue por permisos (intentar subir con otro correo)
        if (error.code === 'permission-denied') {
             errorEmitter.emit('permission-error', new FirestorePermissionError({
                path: 'products',
                operation: 'write',
                requestResourceData: {}
            }));
        }

        toast({ 
            variant: 'destructive', 
            title: 'Error al guardar', 
            description: error.message || 'Verifica que hayas iniciado sesión como administrador.' 
        });
    } finally {
        setIsSubmitting(false);
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={setIsOpen}>
      <DialogContent className="sm:max-w-2xl bg-background border-none shadow-2xl p-0 overflow-hidden">
        <DialogHeader className="p-6 pb-0">
          <DialogTitle className="text-2xl font-headline font-bold">
            {product ? 'Editar Producto' : 'Añadir Nuevo Producto'}
          </DialogTitle>
        </DialogHeader>
        <ScrollArea className="max-h-[80vh] px-6 py-4">
          <form id="product-form" onSubmit={handleSubmit(onSubmit)} className="space-y-6 pb-6">
            <div className="space-y-2">
              <Label htmlFor="name" className="font-semibold">Nombre del Producto</Label>
              <Input id="name" {...register('name')} className="bg-white" disabled={isSubmitting} />
              {errors.name && <p className="text-xs text-destructive">{errors.name.message}</p>}
            </div>

            <div className="space-y-2">
              <Label htmlFor="description" className="font-semibold">Descripción</Label>
              <Textarea id="description" {...register('description')} className="bg-white min-h-[100px]" disabled={isSubmitting} />
              {errors.description && <p className="text-xs text-destructive">{errors.description.message}</p>}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="price" className="font-semibold">Precio (COP)</Label>
                <Input id="price" type="number" step="1" {...register('price')} className="bg-white" disabled={isSubmitting} />
                {errors.price && <p className="text-xs text-destructive">{errors.price.message}</p>}
              </div>
              <div className="space-y-2">
                  <Label htmlFor="category" className="font-semibold">Categoría</Label>
                  <Controller
                      name="category"
                      control={control}
                      render={({ field }) => (
                          <Select onValueChange={field.onChange} value={field.value} disabled={isSubmitting}>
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
                  {errors.category && <p className="text-xs text-destructive">{errors.category.message}</p>}
              </div>
            </div>
            
            {isBeachwear ? (
              <div className="space-y-4 rounded-xl border-2 border-primary/10 p-5 bg-primary/5">
                  <div className="flex justify-between items-center mb-2">
                      <Label className="font-bold text-primary">Variantes de Talla y Color</Label>
                      <Button type="button" size="sm" variant="outline" onClick={() => append({ id: uuidv4(), color: '', size: '', stock: 0 })} className="rounded-full h-8" disabled={isSubmitting}>
                          <PlusCircle className="mr-2 h-3 w-3" /> Añadir
                      </Button>
                  </div>
                  <div className="space-y-2">
                    {fields.map((field, index) => (
                        <div key={field.id} className="grid grid-cols-[1fr_1fr_1fr_40px] gap-2 items-end bg-white p-2 rounded-lg border shadow-sm">
                            <Input {...register(`variants.${index}.color`)} placeholder="Color" className="h-8 text-xs" disabled={isSubmitting} />
                            <Input {...register(`variants.${index}.size`)} placeholder="Talla" className="h-8 text-xs" disabled={isSubmitting} />
                            <Input {...register(`variants.${index}.stock`)} type="number" placeholder="Stock" className="h-8 text-xs" disabled={isSubmitting} />
                            <Button type="button" variant="ghost" size="icon" className="h-8 w-8 text-destructive" onClick={() => remove(index)} disabled={isSubmitting}>
                                <Trash2 className="h-3 w-3" />
                            </Button>
                        </div>
                    ))}
                  </div>
              </div>
            ) : (
               <div className="space-y-2">
                <Label htmlFor="stock" className="font-semibold">Stock Total</Label>
                <Input id="stock" type="number" {...register('stock')} className="bg-white" disabled={isSubmitting} />
                {errors.stock && <p className="text-xs text-destructive">{errors.stock.message}</p>}
              </div>
            )}

            <div className="space-y-4 border-t pt-4">
              <Label className="font-semibold flex items-center gap-2">
                <ImageIcon className="h-4 w-4 text-primary" /> Imágenes del Producto
              </Label>
              <Input type="file" accept="image/*" multiple {...register('images')} className="bg-white cursor-pointer h-10 file:bg-primary file:text-white file:border-none file:rounded-full file:px-3 file:mr-3 text-xs" disabled={isSubmitting} />
              
              <div className="flex flex-wrap gap-2">
                {existingImages.map((url, index) => (
                  <div key={index} className="relative w-20 h-20 group">
                    <Image src={url} alt="Existente" fill className="rounded-lg object-cover border" />
                    <button type="button" className="absolute -top-1 -right-1 bg-destructive text-white rounded-full p-0.5 opacity-0 group-hover:opacity-100 transition-opacity" onClick={() => setExistingImages(prev => prev.filter(u => u !== url))} disabled={isSubmitting}>
                      <X className="h-3 w-3" />
                    </button>
                  </div>
                ))}
                 {imagePreviews.map((preview, index) => (
                  <div key={index} className="relative w-20 h-20">
                    <Image src={preview} alt="Vista previa" fill className="rounded-lg object-cover border-2 border-primary/20" />
                  </div>
                ))}
              </div>
            </div>

            <div className="space-y-4 border-t pt-4">
              <Label className="font-semibold flex items-center gap-2">
                <Video className="h-4 w-4 text-primary" /> Videos del Producto
              </Label>
              <Input type="file" accept="video/*" multiple {...register('videos')} className="bg-white cursor-pointer h-10 file:bg-primary file:text-white file:border-none file:rounded-full file:px-3 file:mr-3 text-xs" disabled={isSubmitting} />
              
              <div className="flex flex-wrap gap-2">
                {existingVideos.map((url, index) => (
                  <div key={index} className="relative w-20 h-20 group bg-muted rounded-lg flex items-center justify-center border">
                    <Video className="h-6 w-6 text-primary/40" />
                    <button type="button" className="absolute -top-1 -right-1 bg-destructive text-white rounded-full p-0.5 opacity-0 group-hover:opacity-100 transition-opacity" onClick={() => setExistingVideos(prev => prev.filter(u => u !== url))} disabled={isSubmitting}>
                      <X className="h-3 w-3" />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          </form>
        </ScrollArea>
        <DialogFooter className="p-6 border-t bg-muted/20">
          <Button type="button" variant="outline" onClick={() => setIsOpen(false)} disabled={isSubmitting} className="rounded-full px-6">Cancelar</Button>
          <Button form="product-form" type="submit" disabled={isSubmitting} className="rounded-full px-8 shadow-lg min-w-[140px]">
            {isSubmitting ? (
                <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" /> 
                    Guardando...
                </>
            ) : (
                product ? 'Actualizar' : 'Crear Producto'
            )}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
