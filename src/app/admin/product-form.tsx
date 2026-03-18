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
import { PlusCircle, Trash2, X, AlertTriangle } from 'lucide-react';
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
            throw new Error(`Error al subir archivos: ${storageError.message}. Revisa la configuración de CORS en Firebase Storage.`);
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
        setIsLoading(false);
        setIsOpen(false);

    } catch (error: any) {
        setIsLoading(false);
        console.error("Error processing product:", error);
        
        if (error.message.includes('permission-denied')) {
             errorEmitter.emit('permission-error', new FirestorePermissionError({
                path: 'products',
                operation: 'write',
            }));
        } else {
            toast({ 
                variant: 'destructive', 
                title: 'Error', 
                description: error.message || 'No se pudo procesar el producto.' 
            });
        }
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={setIsOpen}>
      <DialogContent className="sm:max-w-2xl">
        <DialogHeader>
          <DialogTitle>{product ? 'Editar Producto' : 'Añadir Nuevo Producto'}</DialogTitle>
        </DialogHeader>
        <ScrollArea className="max-h-[80vh] pr-6">
        <div className="space-y-4 py-4">
          <Alert variant="destructive" className="bg-destructive/10">
            <AlertTriangle className="h-4 w-4" />
            <AlertTitle>Importante: Configuración de Storage</AlertTitle>
            <AlertDescription className="text-xs">
              Si recibes un error <code>net::ERR_FAILED</code> al subir imágenes, asegúrate de configurar <b>CORS</b> en tu bucket de Google Cloud Storage.
            </AlertDescription>
          </Alert>

          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="name">Nombre del Producto</Label>
              <Input id="name" {...register('name')} />
              {errors.name && <p className="text-sm text-destructive">{errors.name.message}</p>}
            </div>
            <div className="space-y-2">
              <Label htmlFor="description">Descripción</Label>
              <Textarea id="description" {...register('description')} />
              {errors.description && <p className="text-sm text-destructive">{errors.description.message}</p>}
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="price">Precio (COP)</Label>
                <Input id="price" type="number" step="1" {...register('price')} />
                {errors.price && <p className="text-sm text-destructive">{errors.price.message}</p>}
              </div>
              <div className="space-y-2">
                  <Label htmlFor="category">Categoría</Label>
                  <Controller
                      name="category"
                      control={control}
                      render={({ field }) => (
                          <Select onValueChange={field.onChange} value={field.value}>
                              <SelectTrigger>
                                  <SelectValue placeholder="Selecciona una categoría" />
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
              <div className="space-y-4 rounded-md border p-4">
                  <div className="flex justify-between items-center">
                      <Label className="font-semibold">Variantes (Talla/Color)</Label>
                      <Button type="button" size="sm" variant="outline" onClick={() => append({ id: uuidv4(), color: '', size: '', stock: 0 })}>
                          <PlusCircle className="mr-2 h-4 w-4" /> Añadir Variante
                      </Button>
                  </div>
                  {fields.map((field, index) => (
                      <div key={field.id} className="grid grid-cols-1 sm:grid-cols-4 gap-2 items-center border-t pt-2">
                          <div className="space-y-1">
                              <Label className="text-xs">Color</Label>
                              <Input {...register(`variants.${index}.color`)} placeholder="Ej: Rojo"/>
                          </div>
                          <div className="space-y-1">
                              <Label className="text-xs">Talla</Label>
                              <Input {...register(`variants.${index}.size`)} placeholder="Ej: M" />
                          </div>
                          <div className="space-y-1">
                              <Label className="text-xs">Stock</Label>
                              <Input {...register(`variants.${index}.stock`)} type="number" placeholder="0" />
                          </div>
                          <Button type="button" variant="ghost" size="icon" className="mt-4" onClick={() => remove(index)}>
                              <Trash2 className="h-4 w-4 text-destructive" />
                          </Button>
                      </div>
                  ))}
              </div>
            ) : (
               <div className="space-y-2">
                <Label htmlFor="stock">Stock General</Label>
                <Input id="stock" type="number" {...register('stock')} />
                {errors.stock && <p className="text-sm text-destructive">{errors.stock.message}</p>}
              </div>
            )}

            <div className="space-y-2">
              <Label htmlFor="images">Imágenes del Producto</Label>
              <Input id="images" type="file" accept="image/*" multiple {...register('images')} className="file:text-foreground" />
              
              <div className="flex flex-wrap gap-2 mt-2">
                {existingImages.map((url, index) => (
                  <div key={index} className="relative w-24 h-24">
                    <Image src={url} alt="Existente" fill className="rounded-md object-cover" />
                    <Button type="button" variant="destructive" size="icon" className="absolute -top-2 -right-2 h-6 w-6 rounded-full" onClick={() => handleRemoveExistingImage(url)}>
                      <X className="h-4 w-4" />
                    </Button>
                  </div>
                ))}
                 {imagePreviews.map((preview, index) => (
                  <div key={index} className="relative w-24 h-24">
                    <Image src={preview} alt="Vista previa" fill className="rounded-md object-cover" />
                  </div>
                ))}
              </div>
            </div>
             <div className="space-y-2">
              <Label htmlFor="videos">Videos del Producto (Opcional)</Label>
              <Input id="videos" type="file" accept="video/*" multiple {...register('videos')} className="file:text-foreground" />
            </div>
            <DialogFooter className="pt-4">
              <Button type="button" variant="outline" onClick={() => setIsOpen(false)}>Cancelar</Button>
              <Button type="submit" disabled={isLoading}>{isLoading ? 'Guardando...' : 'Guardar Producto'}</Button>
            </DialogFooter>
          </form>
        </div>
        </ScrollArea>
      </DialogContent>
    </Dialog>
  );
}