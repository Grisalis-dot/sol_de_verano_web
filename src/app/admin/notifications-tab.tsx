'use client';

import { useCollection, useFirestore, useMemoFirebase } from '@/firebase';
import { collection, query, where } from 'firebase/firestore';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { AlertCircle, ShoppingBag, MessageSquare } from 'lucide-react';
import type { Product, Order } from '@/lib/types';
import { Badge } from '@/components/ui/badge';

interface NotificationsTabProps {
  onManageProduct: (product: Product) => void;
}

export default function NotificationsTab({ onManageProduct }: NotificationsTabProps) {
  const firestore = useFirestore();

  // Low stock products
  const lowStockQuery = useMemoFirebase(() => {
    if (!firestore) return null;
    return query(collection(firestore, 'products'), where('stock', '<=', 0));
  }, [firestore]);

  const { data: outOfStockProducts } = useCollection<Product>(lowStockQuery);

  // New orders (simulated as orders with status 'Pendiente')
  const newOrdersQuery = useMemoFirebase(() => {
    if (!firestore) return null;
    return query(collection(firestore, 'orders'), where('status', '==', 'Pendiente'));
  }, [firestore]);

  const { data: newOrders } = useCollection<Order>(newOrdersQuery);

  const sendWhatsApp = (order: Order) => {
    const text = encodeURIComponent(`¡Hola Admin! Se ha generado un nuevo pedido #${order.id} por parte de ${order.userName} por un valor de $${order.total.toLocaleString()}.`);
    window.open(`https://wa.me/573000000000?text=${text}`, '_blank');
  };

  return (
    <div className="grid md:grid-cols-2 gap-8">
      <Card className="border-destructive">
        <CardHeader>
          <div className="flex justify-between items-center">
            <CardTitle className="text-destructive flex items-center gap-2">
              <AlertCircle className="h-5 w-5" /> Sin Stock
            </CardTitle>
            <Badge variant="destructive">{outOfStockProducts?.length || 0}</Badge>
          </div>
          <CardDescription>Productos que necesitan reabastecimiento urgente.</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          {outOfStockProducts?.length === 0 ? <p className="text-sm text-muted-foreground">Todo en orden.</p> :
            outOfStockProducts?.map(product => (
              <div key={product.id} className="flex justify-between items-center p-3 border rounded-md bg-white">
                <div>
                  <p className="font-bold">{product.name}</p>
                  <p className="text-xs text-muted-foreground">{product.category}</p>
                </div>
                <Button size="sm" variant="outline" onClick={() => onManageProduct(product)}>Gestionar</Button>
              </div>
            ))
          }
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <div className="flex justify-between items-center">
            <CardTitle className="text-primary flex items-center gap-2">
              <ShoppingBag className="h-5 w-5" /> Nuevos Pedidos
            </CardTitle>
            <Badge>{newOrders?.length || 0}</Badge>
          </div>
          <CardDescription>Pedidos pendientes por procesar.</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          {newOrders?.length === 0 ? <p className="text-sm text-muted-foreground">No hay pedidos nuevos.</p> :
            newOrders?.map(order => (
              <div key={order.id} className="flex flex-col gap-2 p-3 border rounded-md bg-white">
                <div className="flex justify-between items-center">
                  <p className="font-bold">Pedido #{order.id.slice(0, 8)}</p>
                  <p className="font-bold text-primary">${order.total.toLocaleString()}</p>
                </div>
                <p className="text-sm">Cliente: {order.userName}</p>
                <div className="flex gap-2 mt-2">
                  <Button size="sm" onClick={() => sendWhatsApp(order)} className="bg-green-600 hover:bg-green-700">
                    <MessageSquare className="mr-2 h-4 w-4" /> WhatsApp
                  </Button>
                  <Button size="sm" variant="outline">Ver Detalle</Button>
                </div>
              </div>
            ))
          }
        </CardContent>
      </Card>
    </div>
  );
}
