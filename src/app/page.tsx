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
  
  const heroPlaceholder = PlaceHolderImages.find(p => p.id === 'hero');
  const heroImageUrl = settings?.heroImageUrl || heroPlaceholder?.imageUrl || 'https://images.unsplash.com/photo-1619623523528-6a5d1141975c?w=1080';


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
