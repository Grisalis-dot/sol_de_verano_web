'use client';

import { useEffect, useState } from 'react';
import Image from 'next/image';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/hooks/use-auth';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Separator } from '@/components/ui/separator';
import { User, Package, MapPin, Edit, Lock, Eye, EyeOff } from 'lucide-react';
import type { Order } from '@/lib/types';
import { updatePassword } from 'firebase/auth';
import { useToast } from '@/hooks/use-toast';

export default function ProfilePage() {
  const { user, firebaseUser, loading } = useAuth();
  const router = useRouter();
  const { toast } = useToast();

  const [isUpdatingPassword, setIsUpdatingPassword] = useState(false);
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);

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

  const validatePassword = (pass: string) => {
    const minLength = pass.length >= 8;
    const hasUpper = /[A-Z]/.test(pass);
    const hasLower = /[a-z]/.test(pass);
    const hasNumber = /[0-9]/.test(pass);
    const hasSpecial = /[^A-Za-z0-9]/.test(pass);
    return minLength && hasUpper && hasLower && hasNumber && hasSpecial;
  };

  const handlePasswordUpdate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!firebaseUser) return;

    if (!validatePassword(newPassword)) {
      toast({
        variant: 'destructive',
        title: 'Contraseña no válida',
        description: 'Debe tener 8+ caracteres, incluyendo mayúscula, minúscula, número y carácter especial.',
      });
      return;
    }

    if (newPassword !== confirmPassword) {
      toast({
        variant: 'destructive',
        title: 'Error de coincidencia',
        description: 'Las contraseñas no coinciden.',
      });
      return;
    }

    setIsUpdatingPassword(true);
    try {
      await updatePassword(firebaseUser, newPassword);
      toast({
        title: 'Contraseña actualizada',
        description: 'Tu contraseña ha sido cambiada con éxito.',
      });
      setNewPassword('');
      setConfirmPassword('');
    } catch (error: any) {
      console.error(error);
      if (error.code === 'auth/requires-recent-login') {
        toast({
          variant: 'destructive',
          title: 'Sesión expirada',
          description: 'Por seguridad, debes volver a iniciar sesión para cambiar tu contraseña.',
        });
      } else {
        toast({
          variant: 'destructive',
          title: 'Error',
          description: 'No se pudo actualizar la contraseña. Inténtalo de nuevo más tarde.',
        });
      }
    } finally {
      setIsUpdatingPassword(false);
    }
  };

  const formatPrice = (price: number) => {
    return new Intl.NumberFormat('es-CO', {
      style: 'currency',
      currency: 'COP',
      minimumFractionDigits: 0,
    }).format(price);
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
        <div className="w-16 h-16 rounded-full bg-muted flex items-center justify-center flex-shrink-0 border-2 border-primary/20">
            <User className="w-8 h-8 text-primary" />
        </div>
        <div className="text-center sm:text-left">
            <h1 className="text-2xl md:text-3xl font-headline font-bold">{user.name}</h1>
            <p className="text-muted-foreground truncate">{user.email}</p>
        </div>
      </div>
      <Tabs defaultValue="orders" className="w-full">
        <TabsList className="grid w-full grid-cols-2 md:grid-cols-4 h-auto">
          <TabsTrigger value="orders" className="py-2"><Package className="mr-2 h-4 w-4" />Pedidos</TabsTrigger>
          <TabsTrigger value="profile" className="py-2"><User className="mr-2 h-4 w-4" />Perfil</TabsTrigger>
          <TabsTrigger value="addresses" className="py-2"><MapPin className="mr-2 h-4 w-4" />Direcciones</TabsTrigger>
          <TabsTrigger value="security" className="py-2"><Lock className="mr-2 h-4 w-4" />Seguridad</TabsTrigger>
        </TabsList>

        <TabsContent value="orders">
          <Card>
            <CardHeader>
              <CardTitle>Historial de Pedidos</CardTitle>
              <CardDescription>Aquí puedes ver todos los pedidos que has realizado.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              {user.orders && user.orders.length > 0 ? user.orders.map(order => (
                <div key={order.id} className="border p-4 rounded-lg bg-white shadow-sm">
                    <div className="flex flex-col sm:flex-row justify-between items-start mb-4 gap-4">
                        <div>
                            <p className="font-bold text-lg text-primary">Pedido #{order.id}</p>
                            <p className="text-sm text-muted-foreground">Realizado el {formatDate(order.date)}</p>
                        </div>
                        <div className="text-left sm:text-right">
                           <div className="flex items-center gap-2 justify-start sm:justify-end">
                             <span className={`w-3 h-3 rounded-full ${getStatusColor(order.status)}`}></span>
                             <p className="font-semibold">{order.status}</p>
                           </div>
                           <p className="font-bold text-lg">{formatPrice(order.total)}</p>
                        </div>
                    </div>
                    <Separator/>
                    <div className="mt-4 space-y-4">
                        {order.items.map(item => (
                            <div key={item.id} className="flex items-center gap-4">
                                <div className="relative w-16 h-16 rounded-md overflow-hidden flex-shrink-0">
                                  <Image src={item.image} alt={item.name} fill className="object-cover" />
                                </div>
                                <div className="flex-grow">
                                    <p className="font-medium">{item.name}</p>
                                    <p className="text-xs text-muted-foreground">
                                      {item.color && item.size ? `${item.color} / ${item.size} | ` : ''}
                                      Cantidad: {item.quantity}
                                    </p>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
              )) : (
                <p className="text-center py-8 text-muted-foreground">Aún no has realizado ningún pedido.</p>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="profile">
          <Card>
            <CardHeader>
              <CardTitle>Información del Perfil</CardTitle>
              <CardDescription>Edita tu información personal de contacto.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
                <div className="grid gap-4 sm:grid-cols-2">
                  <div className="space-y-2">
                      <Label htmlFor="name">Nombre Completo</Label>
                      <Input id="name" defaultValue={user.name} />
                  </div>
                  <div className="space-y-2">
                      <Label htmlFor="email">Correo Electrónico</Label>
                      <Input id="email" type="email" defaultValue={user.email} disabled className="bg-muted" />
                  </div>
                </div>
                <Button className="mt-2"><Edit className="mr-2 h-4 w-4" /> Guardar Cambios</Button>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="addresses">
           <Card>
            <CardHeader>
              <CardTitle>Direcciones Guardadas</CardTitle>
              <CardDescription>Gestiona tus ubicaciones para envíos rápidos.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
               {user.addresses && user.addresses.length > 0 ? user.addresses.map((address, index) => (
                   <div key={index} className="border p-4 rounded-lg flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 bg-white">
                       <div className="flex items-start gap-3">
                         <MapPin className="h-5 w-5 text-primary shrink-0 mt-0.5" />
                         <p className="text-sm">{address}</p>
                       </div>
                       <div className="flex gap-2 w-full sm:w-auto">
                         <Button variant="outline" size="sm" className="flex-1 sm:flex-none">Editar</Button>
                       </div>
                   </div>
               )) : (
                 <p className="text-sm text-muted-foreground">No tienes direcciones guardadas.</p>
               )}
               <Button variant="secondary" className="w-full sm:w-auto">Añadir Nueva Dirección</Button>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="security">
          <Card>
            <CardHeader>
              <CardTitle>Seguridad de la Cuenta</CardTitle>
              <CardDescription>Actualiza tu contraseña. Debe tener 8+ caracteres, mayúscula, minúscula, número y símbolo.</CardDescription>
            </CardHeader>
            <CardContent>
              <form onSubmit={handlePasswordUpdate} className="max-w-md space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="new-password">Nueva Contraseña</Label>
                  <div className="relative">
                    <Input 
                      id="new-password" 
                      type={showPassword ? "text" : "password"}
                      value={newPassword}
                      onChange={(e) => setNewPassword(e.target.value)}
                      placeholder="Ej: Verano2024!"
                      required
                    />
                    <Button 
                      type="button" 
                      variant="ghost" 
                      size="icon" 
                      className="absolute right-0 top-0 h-full px-3 py-2 hover:bg-transparent"
                      onClick={() => setShowPassword(!showPassword)}
                    >
                      {showPassword ? <EyeOff className="h-4 w-4 text-muted-foreground" /> : <Eye className="h-4 w-4 text-muted-foreground" />}
                    </Button>
                  </div>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="confirm-password">Confirmar Nueva Contraseña</Label>
                  <Input 
                    id="confirm-password" 
                    type={showPassword ? "text" : "password"}
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    placeholder="Repite tu nueva contraseña"
                    required
                  />
                </div>
                <Button type="submit" disabled={isUpdatingPassword} className="w-full sm:w-auto">
                  {isUpdatingPassword ? 'Actualizando...' : 'Actualizar Contraseña'}
                </Button>
              </form>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
