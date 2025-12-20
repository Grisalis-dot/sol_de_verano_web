'use client';

import { useState } from 'react';
import Image from 'next/image';
import { notFound } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { useCart } from '@/hooks/use-cart';
import type { Product } from '@/lib/types';
import { PlaceHolderImages } from '@/lib/placeholder-images';
import { Minus, Plus, ShoppingCart, CheckCircle } from 'lucide-react';
import { useCollection, useFirestore, useMemoFirebase } from '@/firebase';
import { collection, query, where, limit } from 'firebase/firestore';
import { Skeleton } from '@/components/ui/skeleton';

export default function ProductDetailPage({ params }: { params: { slug: string } }) {
  const [quantity, setQuantity] = useState(1);
  const [selectedImage, setSelectedImage] = useState(0);

  const { addToCart } = useCart();
  const firestore = useFirestore();

  const productQuery = useMemoFirebase(() => {
    if (!firestore) return null;
    return query(collection(firestore, 'products'), where('slug', '==', params.slug), limit(1));
  }, [firestore, params.slug]);

  const { data: productData, isLoading } = useCollection<Product>(productQuery);
  const product = productData?.[0];

  if (isLoading) {
    return <ProductDetailSkeleton />;
  }
  
  if (!product && !isLoading) {
    notFound();
  }

  const handleAddToCart = () => {
    if (product) {
      addToCart(product, quantity);
    }
  };
  
  const formatPrice = (price: number) => {
    return new Intl.NumberFormat('es-CO', {
      style: 'currency',
      currency: 'COP',
      minimumFractionDigits: 0,
    }).format(price * 4000); // Mock conversion rate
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
          <p className="text-muted-foreground mb-4 leading-relaxed">{product.description}</p>
          
          <div className="flex items-center gap-2 mb-6">
              <CheckCircle className="text-accent w-5 h-5"/>
              <p className="text-muted-foreground">{product.stock > 0 ? `${product.stock} disponibles` : 'Agotado'}</p>
          </div>

          <div className="flex flex-col sm:flex-row items-center gap-4 mb-6">
            <div className="flex items-center border rounded-md">
              <Button variant="ghost" size="icon" onClick={() => setQuantity(Math.max(1, quantity - 1))} disabled={product.stock === 0}>
                <Minus className="w-4 h-4" />
              </Button>
              <span className="w-12 text-center font-medium">{quantity}</span>
              <Button variant="ghost" size="icon" onClick={() => setQuantity(Math.min(product.stock, quantity + 1))} disabled={product.stock === 0}>
                <Plus className="w-4 h-4" />
              </Button>
            </div>
            <Button size="lg" onClick={handleAddToCart} className="w-full sm:w-auto sm:flex-grow" disabled={product.stock === 0}>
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
