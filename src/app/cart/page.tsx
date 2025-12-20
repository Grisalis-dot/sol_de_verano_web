'use client';

import Image from 'next/image';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useCart } from '@/hooks/use-cart';
import { useAuth } from '@/hooks/use-auth';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Separator } from '@/components/ui/separator';
import { Trash2, ShoppingBag } from 'lucide-react';

export default function CartPage() {
  const { cart, updateQuantity, removeFromCart, cartTotal } = useCart();
  const { user } = useAuth();
  const router = useRouter();

  const handleCheckout = () => {
    if (user) {
      router.push('/checkout');
    } else {
      router.push('/login?redirect=/checkout');
    }
  };

  const formatPrice = (price: number) => {
    return new Intl.NumberFormat('es-CO', {
      style: 'currency',
      currency: 'COP',
      minimumFractionDigits: 0,
    }).format(price);
  };

  if (cart.length === 0) {
    return (
      <div className="container py-16 md:py-24 text-center">
        <ShoppingBag className="mx-auto h-20 w-20 md:h-24 md:w-24 text-muted-foreground" />
        <h1 className="mt-4 text-2xl md:text-3xl font-headline font-bold">Tu carrito está vacío</h1>
        <p className="mt-2 text-muted-foreground">Parece que aún no has añadido nada. ¡Explora nuestros productos!</p>
        <Button asChild className="mt-6">
          <Link href="/products">Ir a la tienda</Link>
        </Button>
      </div>
    );
  }

  return (
    <div className="container py-8 md:py-12">
      <h1 className="text-3xl md:text-4xl font-headline font-bold mb-8">Tu Carrito</h1>
      <div className="grid lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 space-y-4">
          {cart.map((item) => (
            <Card key={item.id} className="flex flex-col sm:flex-row items-center p-4">
              <div className="relative w-24 h-24 sm:w-20 sm:h-20 rounded-md overflow-hidden flex-shrink-0">
                <Image src={item.image} alt={item.name} fill className="object-cover" />
              </div>
              <div className="ml-0 sm:ml-4 mt-4 sm:mt-0 flex-grow text-center sm:text-left">
                <h2 className="font-semibold">{item.name}</h2>
                {item.size && item.color && (
                  <p className="text-sm text-muted-foreground">{item.color} / {item.size}</p>
                )}
                <p className="text-sm text-muted-foreground">{formatPrice(item.price)}</p>
              </div>
              <div className="flex items-center gap-2 sm:gap-4 mt-4 sm:mt-0">
                <Input
                  type="number"
                  min="1"
                  value={item.quantity}
                  onChange={(e) => updateQuantity(item.id, parseInt(e.target.value, 10))}
                  className="w-20 text-center"
                  aria-label={`Cantidad para ${item.name}`}
                />
                <Button variant="ghost" size="icon" onClick={() => removeFromCart(item.id)} aria-label={`Eliminar ${item.name}`}>
                  <Trash2 className="h-5 w-5 text-destructive" />
                </Button>
              </div>
            </Card>
          ))}
        </div>
        
        <div className="lg:col-span-1">
          <Card className="sticky top-24">
            <CardHeader>
              <CardTitle>Resumen del Pedido</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex justify-between">
                <span>Subtotal</span>
                <span>{formatPrice(cartTotal)}</span>
              </div>
              <div className="flex justify-between">
                <span>Envío</span>
                <span>Calculado en el siguiente paso</span>
              </div>
              <Separator />
              <div className="flex justify-between font-bold text-lg">
                <span>Total</span>
                <span>{formatPrice(cartTotal)}</span>
              </div>
            </CardContent>
            <CardFooter>
              <Button className="w-full" size="lg" onClick={handleCheckout}>
                {user ? 'Proceder al Pago' : 'Iniciar Sesión para Comprar'}
              </Button>
            </CardFooter>
          </Card>
        </div>
      </div>
    </div>
  );
}
