'use client';

import { useState, useEffect } from 'react';
import { useForm, Controller, useFieldArray } from 'react-hook-form';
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
import type { Product, ProductVariant } from '@/lib/types';
import { categories } from '@/lib/data';
import { useToast } from '@/hooks/use-toast';
import { ScrollArea } from '@/components/ui/scroll-area';
import { PlusCircle, Trash2 } from 'lucide-react';
import { v4 as uuidv4 } from 'uuid';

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
  images: z.string().min(1, 'Debes añadir al menos una URL de imagen.'),
  videos: z.string().optional(),
  variants: z.array(variantSchema).optional(),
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
        images: '',
        videos: '',
        variants: [],
    }
  });

  const { fields, append, remove } = useFieldArray({
    control,
    name: "variants",
  });

  const watchCategory = watch("category");
  const isBeachwear = watchCategory === 'ropa-playa';

  useEffect(() => {
    if (isOpen) {
      if (product) {
        reset({
          name: product.name,
          description: product.description,
          price: product.price,
          category: product.category,
          stock: product.stock,
          images: product.images.join(', '),
          videos: product.videos ? product.videos.join(', ') : '',
          variants: product.variants || [],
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
          variants: [],
        });
      }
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

    const totalStock = isBeachwear 
      ? (data.variants || []).reduce((sum, v) => sum + v.stock, 0)
      : data.stock;
    
    const productData: Omit<Product, 'id'> = {
      name: data.name,
      description: data.description,
      price: data.price,
      category: data.category,
      stock: totalStock,
      slug: generateSlug(data.name),
      images: data.images.split(',').map(url => url.trim()).filter(url => url),
      videos: data.videos ? data.videos.split(',').map(url => url.trim()).filter(url => url) : [],
      variants: isBeachwear ? data.variants : [],
    };

    try {
      if (product) {
        // Update existing product
        const productDoc = doc(firestore, 'products', product.id);
        await updateDoc(productDoc, productData as any); // Use `as any` to bypass strict type check for variants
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
      <DialogContent className="sm:max-w-2xl">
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
                            <Label htmlFor={`variants.${index}.color`} className="text-xs">Color</Label>
                            <Input {...register(`variants.${index}.color`)} placeholder="Ej: Rojo"/>
                            {errors.variants?.[index]?.color && <p className="text-xs text-destructive">{errors.variants?.[index]?.color?.message}</p>}
                        </div>
                        <div className="space-y-1">
                            <Label htmlFor={`variants.${index}.size`} className="text-xs">Talla</Label>
                            <Input {...register(`variants.${index}.size`)} placeholder="Ej: M" />
                            {errors.variants?.[index]?.size && <p className="text-xs text-destructive">{errors.variants?.[index]?.size?.message}</p>}
                        </div>
                        <div className="space-y-1">
                            <Label htmlFor={`variants.${index}.stock`} className="text-xs">Stock</Label>
                            <Input {...register(`variants.${index}.stock`)} type="number" placeholder="0" />
                            {errors.variants?.[index]?.stock && <p className="text-xs text-destructive">{errors.variants?.[index]?.stock?.message}</p>}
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
