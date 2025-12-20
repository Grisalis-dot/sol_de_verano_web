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
    }).format(price);
  };
  
  const imageUrl = product.images && product.images.length > 0 
    ? product.images[0]
    : 'https://placehold.co/400x400/E9D8C8/4B3F3A?text=Sol+de+Verano';
  
  const imageHint = PlaceHolderImages.find(p => p.imageUrl === imageUrl)?.imageHint || product.category || 'product';
  
  const productSlug = product.slug || product.name.toLowerCase().replace(/ /g, '-').replace(/[^\w-]+/g, '');

  return (
    <Card className="flex flex-col h-full overflow-hidden transition-all duration-300 hover:shadow-xl hover:-translate-y-1 group">
      <CardHeader className="p-0">
        <Link href={`/products/${productSlug}`} className="block">
          <div className="aspect-square relative w-full overflow-hidden">
            <Image
              src={imageUrl}
              alt={product.name}
              fill
              className="object-cover transition-transform duration-300 group-hover:scale-105"
              sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
              data-ai-hint={imageHint}
            />
          </div>
        </Link>
      </CardHeader>
      <div className="flex flex-col flex-grow p-4">
        <CardContent className="p-0 flex-grow">
          <CardTitle className="text-lg font-headline leading-tight mb-2">
            <Link href={`/products/${productSlug}`} className="hover:text-primary transition-colors">
              {product.name}
            </Link>
          </CardTitle>
        </CardContent>
        <CardFooter className="p-0 pt-2 flex justify-between items-center">
          <p className="text-primary font-semibold text-lg">{formatPrice(product.price)}</p>
          <Button asChild variant="secondary" size="sm">
            <Link href={`/products/${productSlug}`}>Ver</Link>
          </Button>
        </CardFooter>
      </div>
    </Card>
  );
}
