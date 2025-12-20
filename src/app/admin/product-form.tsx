'use client';

import { useState, useEffect } from 'react';
import { useForm, Controller } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { useFirestore } from '@/firebase';
import { collection, addDoc, updateDoc, doc } from 'firebase/firestore';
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

interface ProductFormProps {
  isOpen: boolean;
  setIsOpen: (open: boolean) => void;
  product: Product | null;
}

const formSchema = z.object({
  name: z.string().min(3, 'El nombre debe tener al menos 3 caracteres.'),
  description: z.string().min(10, 'La descripción debe tener al menos 10 caracteres.'),
  price: z.coerce.number().positive('El precio debe ser un número positivo.'),
  category: z.string().min(1, 'Debes seleccionar una categoría.'),
  stock: z.coerce.number().int().min(0, 'El stock no puede ser negativo.'),
  images: z.string().min(1, 'Debes añadir al menos una URL de imagen.'),
  videos: z.string().optional(),
});

type ProductFormData = z.infer<typeof formSchema>;

export default function ProductForm({ isOpen, setIsOpen, product }: ProductFormProps) {
  const firestore = useFirestore();
  const { toast } = useToast();
  const [isLoading, setIsLoading] = useState(false);

  const {
    register,
    handleSubmit,
    reset,
    control,
    formState: { errors },
  } = useForm<ProductFormData>({
    resolver: zodResolver(formSchema),
  });

  useEffect(() => {
    if (product) {
      reset({
        name: product.name,
        description: product.description,
        price: product.price,
        category: product.category,
        stock: product.stock,
        images: product.images.join(', '),
        videos: product.videos ? product.videos.join(', ') : '',
      });
    } else {
      reset({
        name: '',
        description: '',
        price: 0,
        category: '',
        stock: 0,
        images: '',
        videos: '',
      });
    }
  }, [product, reset, isOpen]);
  
  const generateSlug = (name: string) => {
    return name
      .toLowerCase()
      .replace(/ /g, '-')
      .replace(/[^\w-]+/g, '');
  };

  const onSubmit = async (data: ProductFormData) => {
    if (!firestore) return;
    setIsLoading(true);
    
    const productData: Omit<Product, 'id'> = {
      name: data.name,
      description: data.description,
      price: data.price,
      category: data.category,
      stock: data.stock,
      slug: generateSlug(data.name),
      images: data.images.split(',').map(url => url.trim()).filter(url => url),
      videos: data.videos ? data.videos.split(',').map(url => url.trim()).filter(url => url) : [],
    };

    try {
      if (product) {
        // Update existing product
        const productDoc = doc(firestore, 'products', product.id);
        await updateDoc(productDoc, productData);
        toast({ title: 'Producto actualizado', description: 'El producto se ha guardado correctamente.' });
      } else {
        // Add new product
        await addDoc(collection(firestore, 'products'), productData);
        toast({ title: 'Producto creado', description: 'El nuevo producto se ha añadido a la tienda.' });
      }
      setIsOpen(false);
    } catch (error) {
      console.error("Error saving product:", error);
      toast({ variant: 'destructive', title: 'Error', description: 'No se pudo guardar el producto.' });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={setIsOpen}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>{product ? 'Editar Producto' : 'Añadir Nuevo Producto'}</DialogTitle>
        </DialogHeader>
        <ScrollArea className="max-h-[80vh] pr-6">
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4 py-4">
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
              <Label htmlFor="price">Precio (USD)</Label>
              <Input id="price" type="number" step="0.01" {...register('price')} />
              {errors.price && <p className="text-sm text-destructive">{errors.price.message}</p>}
            </div>
            <div className="space-y-2">
              <Label htmlFor="stock">Stock</Label>
              <Input id="stock" type="number" {...register('stock')} />
              {errors.stock && <p className="text-sm text-destructive">{errors.stock.message}</p>}
            </div>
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
          <div className="space-y-2">
            <Label htmlFor="images">URLs de Imágenes</Label>
            <Input id="images" {...register('images')} placeholder="https://..., https://..." />
            <p className="text-xs text-muted-foreground">Separar múltiples URLs con comas.</p>
            {errors.images && <p className="text-sm text-destructive">{errors.images.message}</p>}
          </div>
           <div className="space-y-2">
            <Label htmlFor="videos">URLs de Videos (Opcional)</Label>
            <Input id="videos" {...register('videos')} placeholder="https://youtube.com/..., https://vimeo.com/..." />
            <p className="text-xs text-muted-foreground">Separar múltiples URLs con comas.</p>
            {errors.videos && <p className="text-sm text-destructive">{errors.videos.message}</p>}
          </div>
          <DialogFooter className="pt-4">
            <Button type="button" variant="outline" onClick={() => setIsOpen(false)}>Cancelar</Button>
            <Button type="submit" disabled={isLoading}>{isLoading ? 'Guardando...' : 'Guardar Producto'}</Button>
          </DialogFooter>
        </form>
        </ScrollArea>
      </DialogContent>
    </Dialog>
  );
}
