import Link from 'next/link';
import Image from 'next/image';
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import type { Product } from '@/lib/types';
import { PlaceHolderImages } from '@/lib/placeholder-images';

interface ProductCardProps {
  product: Product;
}

export default function ProductCard({ product }: ProductCardProps) {
  const formatPrice = (price: number) => {
    return new Intl.NumberFormat('es-CO', {
      style: 'currency',
      currency: 'COP',
      minimumFractionDigits: 0,
    }).format(price * 4000); // Mock conversion rate
  };

  return (
    <Card className="flex flex-col h-full overflow-hidden transition-all duration-300 hover:shadow-xl hover:-translate-y-1 group">
      <CardHeader className="p-0">
        <Link href={`/products/${product.slug}`} className="block">
          <div className="aspect-square relative w-full overflow-hidden">
            <Image
              src={product.images[0]}
              alt={product.name}
              fill
              className="object-cover transition-transform duration-300 group-hover:scale-105"
              sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
              data-ai-hint={PlaceHolderImages.find(p => p.imageUrl === product.images[0])?.imageHint || ''}
            />
          </div>
        </Link>
      </CardHeader>
      <div className="flex flex-col flex-grow p-4">
        <CardContent className="p-0 flex-grow">
          <CardTitle className="text-lg font-headline leading-tight mb-2">
            <Link href={`/products/${product.slug}`} className="hover:text-primary transition-colors">
              {product.name}
            </Link>
          </CardTitle>
        </CardContent>
        <CardFooter className="p-0 pt-2 flex justify-between items-center">
          <p className="text-primary font-semibold text-lg">{formatPrice(product.price)}</p>
          <Button asChild variant="secondary" size="sm">
            <Link href={`/products/${product.slug}`}>Ver</Link>
          </Button>
        </CardFooter>
      </div>
    </Card>
  );
}
