'use client'

import Image from 'next/image';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { categories } from '@/lib/data';
import ProductCard from '@/components/product-card';
import { ArrowRight } from 'lucide-react';
import { useCollection, useFirestore, useMemoFirebase, useDoc } from '@/firebase';
import { collection, query, limit, doc } from 'firebase/firestore';
import type { Product, HomePageSettings } from '@/lib/types';
import { Skeleton } from '@/components/ui/skeleton';
import { PlaceHolderImages } from '@/lib/placeholder-images';

export default function Home() {
  const firestore = useFirestore();

  const productsQuery = useMemoFirebase(() => {
    if (!firestore) return null;
    return query(collection(firestore, 'products'), limit(4));
  }, [firestore]);
  
  const settingsDocRef = useMemoFirebase(() => {
    if (!firestore) return null;
    return doc(firestore, 'settings', 'homepage');
  }, [firestore]);

  const { data: featuredProducts, isLoading: isLoadingProducts } = useCollection<Product>(productsQuery);
  const { data: settings, isLoading: isLoadingSettings } = useDoc<HomePageSettings>(settingsDocRef);
  
  const heroImageUrl = "data:image/jpeg;base64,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";

  return (
    <div className="flex flex-col">
      {/* Hero Section */}
      <section className="relative w-full h-[60vh] md:h-[80vh] text-white">
        {isLoadingSettings ? (
          <Skeleton className="w-full h-full" />
        ) : (
          <Image
            src={heroImageUrl}
            alt="Fondo de playa de Palomino"
            data-ai-hint="Palomino beach"
            fill
            className="object-cover"
            priority
          />
        )}
        <div className="absolute inset-0 bg-black/50" />
        <div className="relative container h-full flex flex-col justify-center items-start text-left space-y-4 md:space-y-6 px-4">
          <h1 className="font-headline text-4xl md:text-6xl lg:text-7xl font-bold drop-shadow-lg">
            Vive el verano todos los días
          </h1>
          <p className="text-lg md:text-xl max-w-md md:max-w-2xl drop-shadow-md">
            Tienda de moda playera y accesorios artesanales.
          </p>
          <div>
            <Button size="lg" asChild>
              <Link href="/products">
                Explorar Colección <ArrowRight className="ml-2 h-5 w-5" />
              </Link>
            </Button>
          </div>
        </div>
      </section>

      {/* Categories Section */}
      <section className="py-12 md:py-20 bg-card">
        <div className="container">
          <h2 className="text-3xl md:text-4xl font-headline font-bold text-center mb-8 md:mb-12">Nuestras Categorías</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6 md:gap-8">
            {categories.map((category) => (
              <Link key={category.id} href={`/products?category=${category.slug}`} className="group block">
                <div className="overflow-hidden rounded-lg shadow-lg group-hover:shadow-2xl transition-shadow duration-300">
                  <Image
                    src={category.image}
                    alt={`Categoría ${category.name}`}
                    width={400}
                    height={300}
                    className="w-full h-auto object-cover transform group-hover:scale-105 transition-transform duration-300"
                    data-ai-hint={''}
                  />
                  <div className="p-4 md:p-6 bg-card">
                    <h3 className="font-headline text-xl md:text-2xl font-semibold text-center">{category.name}</h3>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Featured Products Section */}
      <section className="py-12 md:py-20">
        <div className="container">
          <h2 className="text-3xl md:text-4xl font-headline font-bold text-center mb-8 md:mb-12">Productos Destacados</h2>
          {isLoadingProducts ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 md:gap-8">
              {[...Array(4)].map((_, i) => (
                <div key={i} className="space-y-2">
                  <Skeleton className="h-64" />
                  <Skeleton className="h-6 w-3/4" />
                  <Skeleton className="h-6 w-1/2" />
                </div>
              ))}
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 md:gap-8">
              {featuredProducts?.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          )}
          <div className="text-center mt-12">
            <Button variant="outline" size="lg" asChild>
              <Link href="/products">Ver todos los productos</Link>
            </Button>
          </div>
        </div>
      </section>
    </div>
  );
}
