'use client';

import { useCollection, useFirestore, useMemoFirebase } from '@/firebase';
import { collection, doc, deleteDoc } from 'firebase/firestore';
import type { Product, Order, User } from '@/lib/types';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { PlusCircle, Edit, Trash2, Package, Users, ShoppingCart, Settings, Bell, Wallet } from 'lucide-react';
import { useState, useEffect } from 'react';
import ProductForm from './product-form';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from '@/components/ui/alert-dialog';
import { useAuth } from '@/hooks/use-auth';
import { useRouter } from 'next/navigation';
import HeroImageForm from './hero-image-form';
import LogoForm from './logo-form';
import CompanySettingsForm from './company-settings-form';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import NotificationsTab from './notifications-tab';
import PaymentsManager from './payments-manager';
import { Badge } from '@/components/ui/badge';

export default function AdminPage() {
  const { user, loading: authLoading } = useAuth();
  const router = useRouter();
  const firestore = useFirestore();
  
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  
  const isAdmin = user?.email === 'soldeverano@gmail.com';

  // Products
  const productsQuery = useMemoFirebase(() => {
    if (!firestore) return null;
    return collection(firestore, 'products');
  }, [firestore]);
  const { data: products, isLoading: productsLoading } = useCollection<Product>(productsQuery);

  // Orders
  const ordersQuery = useMemoFirebase(() => {
    if (!firestore) return null;
    return collection(firestore, 'orders');
  }, [firestore]);
  const { data: orders, isLoading: ordersLoading } = useCollection<Order>(ordersQuery);

  // Users
  const usersQuery = useMemoFirebase(() => {
    if (!firestore) return null;
    return collection(firestore, 'users');
  }, [firestore]);
  const { data: users, isLoading: usersLoading } = useCollection<User>(usersQuery);

  useEffect(() => {
    if (!authLoading && !isAdmin) router.replace('/');
  }, [user, authLoading, isAdmin, router]);

  const handleEdit = (product: Product) => {
    setSelectedProduct(product);
    setIsFormOpen(true);
  };

  const handleDelete = async (productId: string) => {
    if (!firestore) return;
    await deleteDoc(doc(firestore, 'products', productId));
  };

  if (authLoading || !isAdmin) return <div className="container flex items-center justify-center min-h-[80vh]"><p>Cargando...</p></div>;

  return (
    <div className="container py-8 md:py-12 space-y-8">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h1 className="text-4xl font-headline font-bold">Panel Administrativo</h1>
          <p className="text-muted-foreground">Gestiona tu tienda Sol de Verano.</p>
        </div>
        <Button onClick={() => { setSelectedProduct(null); setIsFormOpen(true); }}>
          <PlusCircle className="mr-2 h-4 w-4" /> Añadir Producto
        </Button>
      </div>

      <Tabs defaultValue="inventory" className="space-y-6">
        <TabsList className="grid w-full grid-cols-2 md:grid-cols-6 h-auto">
          <TabsTrigger value="inventory"><Package className="mr-2 h-4 w-4" /> Inventario</TabsTrigger>
          <TabsTrigger value="orders"><ShoppingCart className="mr-2 h-4 w-4" /> Pedidos</TabsTrigger>
          <TabsTrigger value="users"><Users className="mr-2 h-4 w-4" /> Clientes</TabsTrigger>
          <TabsTrigger value="settings"><Settings className="mr-2 h-4 w-4" /> Configuración</TabsTrigger>
          <TabsTrigger value="notifications"><Bell className="mr-2 h-4 w-4" /> Notificaciones</TabsTrigger>
          <TabsTrigger value="payments"><Wallet className="mr-2 h-4 w-4" /> Pagos</TabsTrigger>
        </TabsList>

        <TabsContent value="inventory">
          <Card>
            <CardHeader><CardTitle>Inventario de Productos</CardTitle></CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Nombre</TableHead>
                    <TableHead>Categoría</TableHead>
                    <TableHead>Precio</TableHead>
                    <TableHead>Stock</TableHead>
                    <TableHead className="text-right">Acciones</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {productsLoading ? <TableRow><TableCell colSpan={5} className="text-center">Cargando...</TableCell></TableRow> :
                    products?.map(p => (
                      <TableRow key={p.id}>
                        <TableCell className="font-medium">{p.name}</TableCell>
                        <TableCell className="capitalize">{p.category}</TableCell>
                        <TableCell>${p.price.toLocaleString()}</TableCell>
                        <TableCell className={p.stock <= 0 ? 'text-destructive font-bold' : ''}>{p.stock}</TableCell>
                        <TableCell className="text-right">
                          <Button variant="ghost" size="icon" onClick={() => handleEdit(p)}><Edit className="h-4 w-4" /></Button>
                          <AlertDialog>
                            <AlertDialogTrigger asChild><Button variant="ghost" size="icon"><Trash2 className="h-4 w-4 text-destructive" /></Button></AlertDialogTrigger>
                            <AlertDialogContent>
                              <AlertDialogHeader><AlertDialogTitle>¿Eliminar producto?</AlertDialogTitle></AlertDialogHeader>
                              <AlertDialogFooter>
                                <AlertDialogCancel>Cancelar</AlertDialogCancel>
                                <AlertDialogAction onClick={() => handleDelete(p.id)} className="bg-destructive">Eliminar</AlertDialogAction>
                              </AlertDialogFooter>
                            </AlertDialogContent>
                          </AlertDialog>
                        </TableCell>
                      </TableRow>
                    ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="orders">
          <Card>
            <CardHeader><CardTitle>Gestión de Pedidos</CardTitle></CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Pedido ID</TableHead>
                    <TableHead>Cliente</TableHead>
                    <TableHead>Fecha</TableHead>
                    <TableHead>Total</TableHead>
                    <TableHead>Estado</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {ordersLoading ? <TableRow><TableCell colSpan={5} className="text-center">Cargando...</TableCell></TableRow> :
                    orders?.map(o => (
                      <TableRow key={o.id}>
                        <TableCell className="font-bold">#{o.id.slice(0, 8)}</TableCell>
                        <TableCell>{o.userName}</TableCell>
                        <TableCell>{new Date(o.date).toLocaleDateString()}</TableCell>
                        <TableCell>${o.total.toLocaleString()}</TableCell>
                        <TableCell><Badge>{o.status}</Badge></TableCell>
                      </TableRow>
                    ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="users">
          <Card>
            <CardHeader><CardTitle>Lista de Clientes</CardTitle></CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Nombre</TableHead>
                    <TableHead>Email</TableHead>
                    <TableHead>UID</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {usersLoading ? <TableRow><TableCell colSpan={3} className="text-center">Cargando...</TableCell></TableRow> :
                    users?.map(u => (
                      <TableRow key={u.id}>
                        <TableCell className="font-medium">{u.name}</TableCell>
                        <TableCell>{u.email}</TableCell>
                        <TableCell className="text-xs text-muted-foreground">{u.id}</TableCell>
                      </TableRow>
                    ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="settings" className="space-y-8">
          <div className="grid md:grid-cols-2 gap-8">
            <HeroImageForm />
            <LogoForm />
          </div>
          <CompanySettingsForm />
        </TabsContent>

        <TabsContent value="notifications">
          <NotificationsTab onManageProduct={handleEdit} />
        </TabsContent>

        <TabsContent value="payments">
          <PaymentsManager />
        </TabsContent>
      </Tabs>

      <ProductForm isOpen={isFormOpen} setIsOpen={setIsFormOpen} product={selectedProduct} />
    </div>
  );
}
