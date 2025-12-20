'use client';

import { useState, useMemo } from 'react';
import Image from 'next/image';
import { notFound } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { useCart } from '@/hooks/use-cart';
import type { Product, ProductVariant } from '@/lib/types';
import { PlaceHolderImages } from '@/lib/placeholder-images';
import { Minus, Plus, ShoppingCart, CheckCircle, XCircle } from 'lucide-react';
import { useCollection, useFirestore, useMemoFirebase } from '@/firebase';
import { collection, query, where, limit } from 'firebase/firestore';
import { Skeleton } from '@/components/ui/skeleton';
import { cn } from '@/lib/utils';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Label } from '@/components/ui/label';
import { useToast } from '@/hooks/use-toast';

export default function ProductDetailPage({ params }: { params: { slug: string } }) {
  const [quantity, setQuantity] = useState(1);
  const [selectedImage, setSelectedImage] = useState(0);
  const [selectedVariant, setSelectedVariant] = useState<ProductVariant | null>(null);

  const { addToCart } = useCart();
  const { toast } = useToast();
  const firestore = useFirestore();

  const productQuery = useMemoFirebase(() => {
    if (!firestore) return null;
    return query(collection(firestore, 'products'), where('slug', '==', params.slug), limit(1));
  }, [firestore, params.slug]);

  const { data: productData, isLoading } = useCollection<Product>(productQuery);
  const product = productData?.[0];

  const isBeachwear = product?.category === 'ropa-playa';

  const colorOptions = useMemo(() => {
    if (!product?.variants) return [];
    return [...new Set(product.variants.map(v => v.color))];
  }, [product?.variants]);

  const sizeOptions = useMemo(() => {
    if (!product?.variants) return [];
    return [...new Set(product.variants.map(v => v.size))];
  }, [product?.variants]);

  const selectedColor = selectedVariant?.color;
  const selectedSize = selectedVariant?.size;

  const handleColorSelect = (color: string) => {
    const availableVariant = product?.variants?.find(v => v.color === color && v.stock > 0);
    if(availableVariant) {
        setSelectedVariant(availableVariant);
    } else {
        const firstVariantOfColor = product?.variants?.find(v => v.color === color);
        setSelectedVariant(firstVariantOfColor || null);
    }
    setQuantity(1);
  };
  
  const handleSizeSelect = (size: string) => {
    const availableVariant = product?.variants?.find(v => v.size === size && v.color === selectedColor && v.stock > 0);
    if (availableVariant) {
        setSelectedVariant(availableVariant);
    }
    setQuantity(1);
  };
  
  const availableSizesForSelectedColor = useMemo(() => {
    if (!selectedColor || !product?.variants) return [];
    return product.variants.filter(v => v.color === selectedColor).map(v => v.size);
  }, [selectedColor, product?.variants]);

  const currentStock = isBeachwear ? selectedVariant?.stock ?? 0 : product?.stock ?? 0;

  useEffect(() => {
    if (product && isBeachwear) {
        const firstAvailableVariant = product.variants?.find(v => v.stock > 0);
        setSelectedVariant(firstAvailableVariant || product.variants?.[0] || null);
    }
  }, [product, isBeachwear]);

  if (isLoading) {
    return <ProductDetailSkeleton />;
  }
  
  if (!product && !isLoading) {
    notFound();
  }

  const handleAddToCart = () => {
    if (isBeachwear && !selectedVariant) {
      toast({
        variant: "destructive",
        title: "Selecciona una variante",
        description: "Por favor, elige color y talla.",
      });
      return;
    }
    if (currentStock === 0) {
      toast({
        variant: "destructive",
        title: "Producto agotado",
        description: "Esta variante no está disponible.",
      });
      return;
    }
    if (product) {
      addToCart(product, quantity, selectedVariant || undefined);
    }
  };
  
  const formatPrice = (price: number) => {
    return new Intl.NumberFormat('es-CO', {
      style: 'currency',
      currency: 'COP',
      minimumFractionDigits: 0,
    }).format(price);
  };

  return (
    <div className="container py-8 md:py-12">
      <div className="grid md:grid-cols-2 gap-8 lg:gap-16">
        {/* Image Gallery */}
        <div>
          <div className="aspect-square relative w-full overflow-hidden rounded-lg shadow-lg mb-4">
            <Image
              src={product.images[selectedImage]}
              alt={product.name}
              fill
              className="object-cover transition-opacity duration-300"
              sizes="(max-width: 768px) 100vw, 50vw"
              data-ai-hint={PlaceHolderImages.find(p => p.imageUrl === product.images[selectedImage])?.imageHint || ''}
              priority
            />
          </div>
          <div className="flex gap-2 md:gap-4">
            {product.images.map((img, index) => (
              <div
                key={index}
                className={`w-20 h-20 md:w-24 md:h-24 relative rounded-md overflow-hidden cursor-pointer border-2 transition-colors ${selectedImage === index ? 'border-primary' : 'border-transparent hover:border-border'}`}
                onClick={() => setSelectedImage(index)}
              >
                <Image
                  src={img}
                  alt={`${product.name} thumbnail ${index + 1}`}
                  fill
                  className="object-cover"
                  sizes="100px"
                  data-ai-hint={PlaceHolderImages.find(p => p.imageUrl === img)?.imageHint || ''}
                />
              </div>
            ))}
          </div>
        </div>

        {/* Product Info */}
        <div className="flex flex-col justify-center">
          <h1 className="text-3xl lg:text-4xl font-headline font-bold mb-3">{product.name}</h1>
          <p className="text-2xl md:text-3xl text-primary font-semibold mb-4">{formatPrice(product.price)}</p>
          <p className="text-muted-foreground mb-6 leading-relaxed">{product.description}</p>

          {isBeachwear && (
            <div className="space-y-6 mb-6">
              {/* Color Selector */}
              <div>
                <Label className="text-lg font-medium mb-2 block">Color: <span className='text-muted-foreground'>{selectedColor}</span></Label>
                <RadioGroup onValueChange={handleColorSelect} value={selectedColor} className="flex flex-wrap gap-2">
                    {colorOptions.map(color => (
                        <RadioGroupItem key={color} value={color} id={`color-${color}`} className="sr-only"/>
                        <Label 
                            htmlFor={`color-${color}`}
                            className={cn(
                                "cursor-pointer rounded-md border-2 px-4 py-2 text-sm transition-colors",
                                selectedColor === color ? 'border-primary bg-primary/10' : 'border-border hover:bg-muted/50'
                            )}
                        >
                            {color}
                        </Label>
                    ))}
                </RadioGroup>
              </div>

              {/* Size Selector */}
              {selectedColor && (
                <div>
                    <Label className="text-lg font-medium mb-2 block">Talla: <span className='text-muted-foreground'>{selectedSize}</span></Label>
                    <RadioGroup onValueChange={handleSizeSelect} value={selectedSize} className="flex flex-wrap gap-2">
                        {sizeOptions.filter(size => availableSizesForSelectedColor.includes(size)).map(size => {
                            const variant = product.variants?.find(v => v.color === selectedColor && v.size === size);
                            const isAvailable = variant && variant.stock > 0;
                            return (
                                <div key={size}>
                                    <RadioGroupItem value={size} id={`size-${size}`} className="sr-only" disabled={!isAvailable} />
                                    <Label 
                                        htmlFor={`size-${size}`}
                                        className={cn(
                                            "cursor-pointer rounded-md border-2 px-4 py-2 text-sm transition-colors",
                                            !isAvailable && "cursor-not-allowed opacity-50 text-muted-foreground line-through",
                                            isAvailable && (selectedSize === size ? 'border-primary bg-primary/10' : 'border-border hover:bg-muted/50')
                                        )}
                                    >
                                        {size}
                                    </Label>
                                </div>
                            )
                        })}
                    </RadioGroup>
                </div>
              )}
            </div>
          )}
          
          <div className="flex items-center gap-2 mb-6">
              {currentStock > 0 ? (
                <>
                    <CheckCircle className="text-accent w-5 h-5"/>
                    <p className="text-muted-foreground">{currentStock} disponibles</p>
                </>
              ) : (
                <>
                    <XCircle className="text-destructive w-5 h-5"/>
                    <p className="text-destructive">Agotado</p>
                </>
              )}
          </div>

          <div className="flex flex-col sm:flex-row items-center gap-4 mb-6">
            <div className="flex items-center border rounded-md">
              <Button variant="ghost" size="icon" onClick={() => setQuantity(Math.max(1, quantity - 1))} disabled={currentStock === 0}>
                <Minus className="w-4 h-4" />
              </Button>
              <span className="w-12 text-center font-medium">{quantity}</span>
              <Button variant="ghost" size="icon" onClick={() => setQuantity(Math.min(currentStock, quantity + 1))} disabled={currentStock === 0}>
                <Plus className="w-4 h-4" />
              </Button>
            </div>
            <Button size="lg" onClick={handleAddToCart} className="w-full sm:w-auto sm:flex-grow" disabled={currentStock === 0}>
              <ShoppingCart className="mr-2 h-5 w-5" />
              Añadir al carrito
            </Button>
          </div>
          
          {product.videos && product.videos.length > 0 && (
            <div className="mt-8">
              <h3 className="text-xl md:text-2xl font-headline font-bold mb-4">Videos</h3>
              <div className="grid grid-cols-1 gap-4">
                {product.videos.map((videoUrl, index) => (
                  <div key={index} className="aspect-w-16 aspect-h-9">
                    <iframe
                      src={videoUrl.replace("watch?v=", "embed/")}
                      title={`Video del producto ${index + 1}`}
                      allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                      allowFullScreen
                      className="w-full h-full rounded-lg"
                    ></iframe>
                  </div>
                ))}
              </div>
            </div>
          )}

        </div>
      </div>
    </div>
  );
}

function ProductDetailSkeleton() {
  return (
    <div className="container py-8 md:py-12">
      <div className="grid md:grid-cols-2 gap-8 lg:gap-16">
        <div>
          <Skeleton className="aspect-square w-full rounded-lg mb-4" />
          <div className="flex gap-4">
            <Skeleton className="w-24 h-24 rounded-md" />
            <Skeleton className="w-24 h-24 rounded-md" />
            <Skeleton className="w-24 h-24 rounded-md" />
          </div>
        </div>
        <div className="flex flex-col justify-center space-y-4">
          <Skeleton className="h-12 w-3/4" />
          <Skeleton className="h-8 w-1/4" />
          <Skeleton className="h-20 w-full" />
          <Skeleton className="h-6 w-1/3" />
          <div className="flex flex-col sm:flex-row gap-4">
            <Skeleton className="h-12 w-32" />
            <Skeleton className="h-12 flex-grow" />
          </div>
        </div>
      </div>
    </div>
  );
}
