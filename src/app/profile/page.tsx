'use client';

import { useEffect } from 'react';
import Image from 'next/image';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/hooks/use-auth';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Separator } from '@/components/ui/separator';
import { User, Package, MapPin, Edit } from 'lucide-react';
import type { Order } from '@/lib/types';

export default function ProfilePage() {
  const { user, loading } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (!loading && !user) {
      router.replace('/login?redirect=/profile');
    }
  }, [user, loading, router]);

  if (loading || !user) {
    return (
        <div className="container flex items-center justify-center min-h-[80vh]">
            <p>Cargando...</p>
        </div>
    );
  }

  const formatPrice = (price: number) => {
    return new Intl.NumberFormat('es-CO', {
      style: 'currency',
      currency: 'COP',
      minimumFractionDigits: 0,
    }).format(price * 4000);
  };
  
  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('es-CO', {
        year: 'numeric',
        month: 'long',
        day: 'numeric',
    });
  }

  const getStatusColor = (status: Order['status']) => {
    switch (status) {
        case 'Entregado': return 'bg-green-500';
        case 'Enviado': return 'bg-blue-500';
        case 'Pagado': return 'bg-yellow-500';
        case 'Pendiente': return 'bg-gray-500';
        default: return 'bg-gray-500';
    }
  };

  return (
    <div className="container py-8 md:py-12">
      <div className="flex flex-col sm:flex-row items-center gap-4 mb-8">
        <div className="w-16 h-16 rounded-full bg-muted flex items-center justify-center flex-shrink-0">
            <User className="w-8 h-8 text-muted-foreground" />
        </div>
        <div className="text-center sm:text-left">
            <h1 className="text-2xl md:text-3xl font-headline font-bold">{user.name}</h1>
            <p className="text-muted-foreground truncate">{user.email}</p>
        </div>
      </div>
      <Tabs defaultValue="orders" className="w-full">
        <TabsList className="grid w-full grid-cols-1 sm:grid-cols-3 h-auto sm:h-10">
          <TabsTrigger value="orders" className="py-2 sm:py-1.5"><Package className="mr-2 h-4 w-4" />Mis Pedidos</TabsTrigger>
          <TabsTrigger value="profile" className="py-2 sm:py-1.5"><User className="mr-2 h-4 w-4" />Mi Perfil</TabsTrigger>
          <TabsTrigger value="addresses" className="py-2 sm:py-1.5"><MapPin className="mr-2 h-4 w-4" />Direcciones</TabsTrigger>
        </TabsList>
        <TabsContent value="orders">
          <Card>
            <CardHeader>
              <CardTitle>Historial de Pedidos</CardTitle>
              <CardDescription>Aquí puedes ver todos los pedidos que has realizado.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              {user.orders && user.orders.length > 0 ? user.orders.map(order => (
                <div key={order.id} className="border p-4 rounded-lg">
                    <div className="flex flex-col sm:flex-row justify-between items-start mb-4 gap-4">
                        <div>
                            <p className="font-bold text-lg">Pedido #{order.id}</p>
                            <p className="text-sm text-muted-foreground">Realizado el {formatDate(order.date)}</p>
                        </div>
                        <div className="text-left sm:text-right">
                           <div className="flex items-center gap-2 justify-start sm:justify-end">
                             <span className={`w-3 h-3 rounded-full ${getStatusColor(order.status)}`}></span>
                             <p className="font-semibold">{order.status}</p>
                           </div>
                           <p className="font-bold">{formatPrice(order.total)}</p>
                        </div>
                    </div>
                    <Separator/>
                    <div className="mt-4 space-y-4">
                        {order.items.map(item => (
                            <div key={item.id} className="flex items-center gap-4">
                                <Image src={item.image} alt={item.name} width={64} height={64} className="rounded-md object-cover" />
                                <div>
                                    <p>{item.name}</p>
                                    <p className="text-sm text-muted-foreground">Cantidad: {item.quantity}</p>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
              )) : (
                <p>Aún no has realizado ningún pedido.</p>
              )}
            </CardContent>
          </Card>
        </TabsContent>
        <TabsContent value="profile">
          <Card>
            <CardHeader>
              <CardTitle>Información del Perfil</CardTitle>
              <CardDescription>Edita tu información personal.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
                <div className="space-y-2">
                    <Label htmlFor="name">Nombre Completo</Label>
                    <Input id="name" defaultValue={user.name} />
                </div>
                <div className="space-y-2">
                    <Label htmlFor="email">Correo Electrónico</Label>
                    <Input id="email" type="email" defaultValue={user.email} disabled />
                </div>
                <Button className="mt-2"><Edit className="mr-2 h-4 w-4" /> Guardar Cambios</Button>
            </CardContent>
          </Card>
        </TabsContent>
        <TabsContent value="addresses">
           <Card>
            <CardHeader>
              <CardTitle>Direcciones Guardadas</CardTitle>
              <CardDescription>Gestiona tus direcciones de envío.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
               {user.addresses && user.addresses.map((address, index) => (
                   <div key={index} className="border p-4 rounded-lg flex flex-col sm:flex-row justify-between items-start sm:items-center gap-2">
                       <p className="flex-grow">{address}</p>
                       <Button variant="outline" size="sm">Editar</Button>
                   </div>
               ))}
               <Button variant="secondary">Añadir Nueva Dirección</Button>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
