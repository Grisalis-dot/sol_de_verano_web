'use client';

import { useState } from 'react';
import Image from 'next/image';
import { products } from '@/lib/data';
import { notFound } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { useCart } from '@/hooks/use-cart';
import type { Product } from '@/lib/types';
import { PlaceHolderImages } from '@/lib/placeholder-images';
import { Minus, Plus, ShoppingCart, CheckCircle } from 'lucide-react';

export default function ProductDetailPage({ params }: { params: { slug: string } }) {
  const [quantity, setQuantity] = useState(1);
  const [selectedImage, setSelectedImage] = useState(0);

  const product = products.find((p) => p.slug === params.slug) as Product | undefined;
  const { addToCart } = useCart();
  
  if (!product) {
    notFound();
  }

  const handleAddToCart = () => {
    addToCart(product, quantity);
  };
  
  const formatPrice = (price: number) => {
    return new Intl.NumberFormat('es-CO', {
      style: 'currency',
      currency: 'COP',
      minimumFractionDigits: 0,
    }).format(price * 4000); // Mock conversion rate
  };

  return (
    <div className="container py-12">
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
            />
          </div>
          <div className="flex gap-4">
            {product.images.map((img, index) => (
              <div
                key={index}
                className={`w-24 h-24 relative rounded-md overflow-hidden cursor-pointer border-2 transition-colors ${selectedImage === index ? 'border-primary' : 'border-transparent hover:border-border'}`}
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
          <h1 className="text-4xl lg:text-5xl font-headline font-bold mb-4">{product.name}</h1>
          <p className="text-3xl text-primary font-semibold mb-6">{formatPrice(product.price)}</p>
          <p className="text-muted-foreground mb-6 leading-relaxed">{product.description}</p>
          
          <div className="flex items-center gap-2 mb-6">
              <CheckCircle className="text-accent w-5 h-5"/>
              <p className="text-muted-foreground">{product.stock > 0 ? `${product.stock} disponibles` : 'Agotado'}</p>
          </div>

          <div className="flex items-center gap-4 mb-6">
            <div className="flex items-center border rounded-md">
              <Button variant="ghost" size="icon" onClick={() => setQuantity(Math.max(1, quantity - 1))} disabled={product.stock === 0}>
                <Minus className="w-4 h-4" />
              </Button>
              <span className="w-12 text-center font-medium">{quantity}</span>
              <Button variant="ghost" size="icon" onClick={() => setQuantity(Math.min(product.stock, quantity + 1))} disabled={product.stock === 0}>
                <Plus className="w-4 h-4" />
              </Button>
            </div>
            <Button size="lg" onClick={handleAddToCart} className="flex-grow" disabled={product.stock === 0}>
              <ShoppingCart className="mr-2 h-5 w-5" />
              Añadir al carrito
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
