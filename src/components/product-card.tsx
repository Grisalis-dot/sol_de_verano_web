import Link from 'next/link';
import Image from 'next/image';
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import type { Product } from '@/lib/types';

interface ProductCardProps {
  product: Product;
}

export default function ProductCard({ product }: ProductCardProps) {
  const formatPrice = (price: number) => {
    return new Intl.NumberFormat('es-CO', {
      style: 'currency',
      currency: 'COP',
      minimumFractionDigits: 0,
    }).format(price);
  };
  
  // Compatibilidad con el formato de array de imágenes o string único
  const imageUrl = product.images && product.images.length > 0 
    ? product.images[0] 
    : (product as any).imageUrl || 'https://placehold.co/600x600/F5F5F0/2D241E?text=Sol+de+Verano';
  
  const productSlug = product.slug || product.id;

  return (
    <Card className="flex flex-col h-full overflow-hidden transition-all duration-500 hover:shadow-2xl hover:-translate-y-2 group border-none bg-white">
      <CardHeader className="p-0">
        <Link href={`/products/${productSlug}`} className="block">
          <div className="aspect-[4/5] relative w-full overflow-hidden">
            <Image
              src={imageUrl}
              alt={product.name}
              fill
              className="object-cover transition-transform duration-700 group-hover:scale-110"
              sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
            />
            {product.stock <= 5 && product.stock > 0 && (
              <div className="absolute top-3 left-3 bg-primary text-white text-[10px] font-bold px-2 py-1 rounded uppercase tracking-widest shadow-lg">
                Últimas unidades
              </div>
            )}
            {product.stock === 0 && (
              <div className="absolute inset-0 bg-black/20 flex items-center justify-center backdrop-blur-[2px]">
                <div className="bg-white/90 text-foreground text-xs font-bold px-4 py-2 rounded-full uppercase tracking-widest">
                  Agotado
                </div>
              </div>
            )}
          </div>
        </Link>
      </CardHeader>
      <div className="flex flex-col flex-grow p-5">
        <CardContent className="p-0 flex-grow">
          <p className="text-[10px] uppercase tracking-widest text-muted-foreground mb-1">{product.category.replace('-', ' ')}</p>
          <CardTitle className="text-lg font-headline leading-tight mb-2 group-hover:text-primary transition-colors">
            <Link href={`/products/${productSlug}`}>
              {product.name}
            </Link>
          </CardTitle>
        </CardContent>
        <CardFooter className="p-0 pt-4 flex justify-between items-center border-t border-border/50">
          <p className="text-primary font-bold text-lg">{formatPrice(product.price)}</p>
          <Button asChild variant="ghost" size="sm" className="hover:bg-primary hover:text-white transition-all rounded-full px-4">
            <Link href={`/products/${productSlug}`}>Explorar</Link>
          </Button>
        </CardFooter>
      </div>
    </Card>
  );
}
