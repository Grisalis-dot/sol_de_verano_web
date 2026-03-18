'use client';

import Image from 'next/image';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { categories } from '@/lib/data';
import ProductCard from '@/components/product-card';
import { ArrowRight, Sparkles } from 'lucide-react';
import { useCollection, useFirestore, useMemoFirebase } from '@/firebase';
import { collection, query, limit } from 'firebase/firestore';
import type { Product } from '@/lib/types';
import { Skeleton } from '@/components/ui/skeleton';

export default function Home() {
  const firestore = useFirestore();

  const productsQuery = useMemoFirebase(() => {
    if (!firestore) return null;
    return query(collection(firestore, 'products'), limit(4));
  }, [firestore]);

  const { data: featuredProducts, isLoading: isLoadingProducts } = useCollection<Product>(productsQuery);
  
  const heroImageUrl = '/fondo.jpg';

  return (
    <div className="flex flex-col bg-background">
      {/* Hero Section */}
      <section className="relative w-full h-[70vh] md:h-[90vh] flex items-center overflow-hidden">
        <Image
          src={heroImageUrl}
          alt="Boutique de playa Palomino"
          fill
          className="object-cover"
          priority
        />
        <div className="absolute inset-0 bg-gradient-to-r from-black/60 via-black/30 to-transparent" />
        <div className="relative container px-6 md:px-12">
          <div className="max-w-2xl space-y-6 animate-in fade-in slide-in-from-left-8 duration-1000">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/10 backdrop-blur-md border border-white/20 text-white text-xs uppercase tracking-[0.2em] font-medium">
              <Sparkles className="w-3 h-3 text-secondary" /> Colección Verano 2024
            </div>
            <h1 className="font-headline text-5xl md:text-8xl text-white font-bold leading-[0.9] drop-shadow-2xl">
              Elegancia <br /><span className="text-secondary italic">Tropical</span>
            </h1>
            <p className="text-lg md:text-xl text-white/90 max-w-lg font-light leading-relaxed">
              Descubre piezas artesanales únicas que capturan la esencia mágica de Palomino. Moda con alma y corazón caribeño.
            </p>
            <div className="pt-4 flex flex-col sm:flex-row gap-4">
              <Button size="lg" asChild className="rounded-full px-8 h-14 text-base shadow-xl">
                <Link href="/products">
                  Ver Colección <ArrowRight className="ml-2 h-5 w-5" />
                </Link>
              </Button>
              <Button size="lg" variant="outline" asChild className="rounded-full px-8 h-14 text-base bg-white/5 border-white/30 text-white hover:bg-white hover:text-black transition-all">
                <Link href="/products?category=accesorios">
                  Accesorios
                </Link>
              </Button>
            </div>
          </div>
        </div>
        
        {/* Decorative scroll hint */}
        <div className="absolute bottom-10 left-1/2 -translate-x-1/2 flex flex-col items-center gap-2 text-white/50 animate-bounce">
          <span className="text-[10px] uppercase tracking-widest font-bold">Desliza</span>
          <div className="w-px h-12 bg-gradient-to-b from-white/50 to-transparent" />
        </div>
      </section>

      {/* Categories Section */}
      <section className="py-24 bg-white">
        <div className="container px-6">
          <div className="flex flex-col items-center text-center mb-16 space-y-4">
            <h2 className="text-4xl md:text-6xl font-headline font-bold text-foreground">Selección Curada</h2>
            <div className="w-24 h-1 bg-primary rounded-full" />
            <p className="text-muted-foreground max-w-xl text-lg font-light">
              Desde textiles hechos a mano hasta sombreros de palma, cada pieza cuenta una historia de tradición y estilo.
            </p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-10">
            {categories.map((category) => (
              <Link key={category.id} href={`/products?category=${category.slug}`} className="group block relative overflow-hidden rounded-2xl shadow-lg aspect-[3/4]">
                <Image
                  src={category.image}
                  alt={category.name}
                  fill
                  className="object-cover transform group-hover:scale-110 transition-transform duration-1000"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent opacity-60 group-hover:opacity-80 transition-opacity" />
                <div className="absolute inset-x-0 bottom-0 p-8 transform translate-y-4 group-hover:translate-y-0 transition-transform duration-500">
                  <h3 className="font-headline text-3xl font-bold text-white mb-2">{category.name}</h3>
                  <div className="flex items-center gap-2 text-secondary text-sm font-bold uppercase tracking-widest opacity-0 group-hover:opacity-100 transition-opacity delay-100">
                    Explorar <ArrowRight className="w-4 h-4" />
                  </div>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Featured Products Section */}
      <section className="py-24 bg-background">
        <div className="container px-6">
          <div className="flex flex-col md:flex-row justify-between items-end mb-16 gap-6">
            <div className="space-y-4">
              <h2 className="text-4xl md:text-6xl font-headline font-bold">Favoritos de Temporada</h2>
              <p className="text-muted-foreground text-lg font-light">Los diseños más buscados de nuestra última colección.</p>
            </div>
            <Button variant="ghost" asChild className="text-primary hover:text-primary hover:bg-primary/5 font-bold uppercase tracking-widest text-xs">
              <Link href="/products" className="flex items-center gap-2">Ver todo el catálogo <ArrowRight className="w-4 h-4" /></Link>
            </Button>
          </div>
          
          {isLoadingProducts ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
              {[...Array(4)].map((_, i) => (
                <div key={i} className="space-y-4">
                  <Skeleton className="aspect-[4/5] rounded-2xl" />
                  <Skeleton className="h-6 w-3/4 rounded-full" />
                  <Skeleton className="h-4 w-1/2 rounded-full" />
                </div>
              ))}
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
              {featuredProducts?.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          )}
        </div>
      </section>
      
      {/* Newsletter / Brand Experience */}
      <section className="py-24 bg-accent text-white overflow-hidden relative">
        <div className="absolute top-0 right-0 w-64 h-64 bg-white/5 rounded-full -translate-y-1/2 translate-x-1/2 blur-3xl" />
        <div className="container px-6 text-center relative z-10">
          <div className="max-w-3xl mx-auto space-y-8">
            <h2 className="text-4xl md:text-7xl font-headline font-bold leading-tight">Únete a nuestra <br />comunidad solar</h2>
            <p className="text-xl text-white/80 font-light">Suscríbete para recibir lanzamientos exclusivos, historias de artesanos y un 10% de descuento en tu primera compra.</p>
            <div className="flex flex-col sm:flex-row gap-4 max-w-md mx-auto">
              <input 
                type="email" 
                placeholder="Tu correo electrónico" 
                className="flex-grow px-6 py-4 rounded-full bg-white/10 border border-white/20 text-white placeholder:text-white/50 focus:outline-none focus:ring-2 focus:ring-white/50 transition-all"
              />
              <Button size="lg" className="rounded-full px-8 bg-white text-accent hover:bg-secondary hover:text-white transition-all font-bold">
                Suscribirme
              </Button>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}