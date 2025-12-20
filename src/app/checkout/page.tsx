'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useCart } from '@/hooks/use-cart';
import { useAuth } from '@/hooks/use-auth';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Separator } from '@/components/ui/separator';
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/components/ui/accordion';
import { Icons } from '@/components/icons';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Truck, Lock } from 'lucide-react';
import Image from 'next/image';

export default function CheckoutPage() {
  const { cart, cartTotal, clearCart } = useCart();
  const { user, loading } = useAuth();
  const router = useRouter();
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    if (!loading && !user) {
      router.replace('/login?redirect=/checkout');
    }
    if (!loading && user && cart.length === 0) {
      router.replace('/products');
    }
  }, [user, loading, cart, router]);

  const handlePlaceOrder = () => {
    setIsLoading(true);
    // Mock order placement
    setTimeout(() => {
      const orderId = `RA-${Date.now()}`;
      clearCart();
      router.push(`/order-confirmation/${orderId}`);
      setIsLoading(false);
    }, 1500);
  };
  
  const formatPrice = (price: number) => {
    return new Intl.NumberFormat('es-CO', {
      style: 'currency',
      currency: 'COP',
      minimumFractionDigits: 0,
    }).format(price * 4000); // Mock conversion rate
  };
  const shippingCost = 15000 / 4000; // Mock shipping cost in USD

  if (loading || !user || cart.length === 0) {
    return (
        <div className="container flex items-center justify-center min-h-[80vh]">
            <p>Cargando...</p>
        </div>
    );
  }

  return (
    <div className="container py-8 md:py-12">
      <h1 className="text-3xl md:text-4xl font-headline font-bold mb-8">Checkout</h1>
      <div className="grid lg:grid-cols-2 gap-8 lg:gap-12">
        <div>
          <Accordion type="single" collapsible defaultValue="item-1" className="w-full space-y-4">
            <AccordionItem value="item-1">
              <AccordionTrigger className="text-xl md:text-2xl font-headline">1. Dirección de Envío</AccordionTrigger>
              <AccordionContent>
                <form className="space-y-4 pt-4">
                  <div className="space-y-2">
                    <Label htmlFor="name">Nombre Completo</Label>
                    <Input id="name" defaultValue={user.name} />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="address">Dirección</Label>
                    <Input id="address" placeholder="Calle, número, apartamento" />
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="city">Ciudad</Label>
                      <Input id="city" placeholder="Bogotá" />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="zip">Código Postal</Label>
                      <Input id="zip" placeholder="110111" />
                    </div>
                  </div>
                </form>
              </AccordionContent>
            </AccordionItem>
            <AccordionItem value="item-2">
              <AccordionTrigger className="text-xl md:text-2xl font-headline">2. Método de Envío</AccordionTrigger>
              <AccordionContent>
                <div className="flex items-center justify-between p-4 border rounded-md mt-4">
                  <div className="flex items-center gap-4">
                    <Truck className="w-6 h-6" />
                    <p>Envío Estándar</p>
                  </div>
                  <p className="font-semibold">{formatPrice(shippingCost)}</p>
                </div>
              </AccordionContent>
            </AccordionItem>
            <AccordionItem value="item-3">
              <AccordionTrigger className="text-xl md:text-2xl font-headline">3. Pago</AccordionTrigger>
              <AccordionContent>
                <RadioGroup defaultValue="card" className="space-y-4 pt-4">
                  <Label>Selecciona un método de pago:</Label>
                  <div className="flex items-center space-x-2 p-4 border rounded-md">
                    <RadioGroupItem value="card" id="card" />
                    <Label htmlFor="card" className="flex-grow">Tarjeta de Crédito/Débito</Label>
                    <Icons.card className="h-6 w-auto" />
                  </div>
                  <div className="flex items-center space-x-2 p-4 border rounded-md">
                    <RadioGroupItem value="pse" id="pse" />
                    <Label htmlFor="pse" className="flex-grow">PSE</Label>
                    <Icons.pse className="h-6 w-auto" />
                  </div>
                   <div className="flex items-center space-x-2 p-4 border rounded-md">
                    <RadioGroupItem value="nequi" id="nequi" />
                    <Label htmlFor="nequi" className="flex-grow">Nequi</Label>
                    <Icons.nequi className="h-6 w-auto" />
                  </div>
                </RadioGroup>
              </AccordionContent>
            </AccordionItem>
          </Accordion>
        </div>

        <div className="lg:sticky lg:top-24 h-fit">
          <Card>
            <CardHeader>
              <CardTitle>Resumen del Pedido</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {cart.map(item => (
                  <div key={item.id} className="flex justify-between items-center">
                    <div className="flex items-center gap-4">
                      <div className="relative w-16 h-16 rounded-md overflow-hidden flex-shrink-0">
                        <Image src={item.image} alt={item.name} fill className="object-cover" />
                      </div>
                      <div>
                        <p className="font-semibold">{item.name}</p>
                        <p className="text-sm text-muted-foreground">Cantidad: {item.quantity}</p>
                      </div>
                    </div>
                    <p className='text-right'>{formatPrice(item.price * item.quantity)}</p>
                  </div>
                ))}
              </div>
              <Separator className="my-4" />
              <div className="space-y-2">
                <div className="flex justify-between">
                  <p>Subtotal</p>
                  <p>{formatPrice(cartTotal)}</p>
                </div>
                <div className="flex justify-between">
                  <p>Envío</p>
                  <p>{formatPrice(shippingCost)}</p>
                </div>
                <Separator className="my-2" />
                <div className="flex justify-between font-bold text-lg md:text-xl">
                  <p>Total</p>
                  <p>{formatPrice(cartTotal + shippingCost)}</p>
                </div>
              </div>
            </CardContent>
          </Card>
          <Button className="w-full mt-6" size="lg" onClick={handlePlaceOrder} disabled={isLoading}>
            {isLoading ? 'Procesando...' : <> <Lock className="mr-2 h-4 w-4" /> Finalizar Compra </>}
          </Button>
        </div>
      </div>
    </div>
  );
}
