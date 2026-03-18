
'use client';

import Link from 'next/link';
import Image from 'next/image';
import { ShoppingBag, User as UserIcon, Menu, Shield, Bell } from 'lucide-react';
import { useCart } from '@/hooks/use-cart';
import { useAuth } from '@/hooks/use-auth';
import { Button } from '@/components/ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from '@/components/ui/sheet';
import { categories } from '@/lib/data';
import { useCollection, useFirestore, useMemoFirebase } from '@/firebase';
import { collection, query, where } from 'firebase/firestore';
import { Skeleton } from '../ui/skeleton';
import type { Product, Order } from '@/lib/types';

export default function Header() {
  const { cart } = useCart();
  const { user, loading, logout } = useAuth();
  const firestore = useFirestore();
  const cartItemCount = cart.reduce((sum, item) => sum + item.quantity, 0);
  const isAdmin = user?.email === 'soldeverano@gmail.com';

  const logoUrl = '/soldeverano.jpg';

  // Admin Notification Logic
  const lowStockQuery = useMemoFirebase(() => {
    if (!firestore || !isAdmin) return null;
    return query(collection(firestore, 'products'), where('stock', '<=', 0));
  }, [firestore, isAdmin]);

  const newOrdersQuery = useMemoFirebase(() => {
    if (!firestore || !isAdmin) return null;
    return query(collection(firestore, 'orders'), where('status', '==', 'Pendiente'));
  }, [firestore, isAdmin]);

  const { data: outOfStock } = useCollection<Product>(lowStockQuery);
  const { data: pendingOrders } = useCollection<Order>(newOrdersQuery);

  const totalNotifications = (outOfStock?.length || 0) + (pendingOrders?.length || 0);

  return (
    <header className="sticky top-0 z-50 w-full border-b border-primary/10 bg-secondary/10 backdrop-blur-md">
      <div className="container flex h-20 items-center">
        <div className="md:hidden mr-4">
          <Sheet>
            <SheetTrigger asChild><Button variant="ghost" size="icon"><Menu className="w-6 h-6" /></Button></SheetTrigger>
            <SheetContent side="left" className="bg-background">
              <SheetHeader>
                <SheetTitle className="sr-only">Menú de Navegación</SheetTitle>
              </SheetHeader>
              <nav className="flex flex-col space-y-6 mt-12">
                <Link href="/" className="font-headline text-3xl font-bold text-primary mb-6">Sol de Verano</Link>
                {categories.map((cat) => (
                  <Link key={cat.id} href={`/products?category=${cat.slug}`} className="text-xl font-headline hover:text-primary">{cat.name}</Link>
                ))}
              </nav>
            </SheetContent>
          </Sheet>
        </div>

        <Link href="/" className="mr-8 flex items-center space-x-3 group">
          <div className="relative h-12 w-12 rounded-full overflow-hidden border-2 border-primary/20 group-hover:border-primary transition-colors">
            <Image src={logoUrl} alt="Sol de Verano Logo" fill className="object-cover" />
          </div>
          <span className="hidden sm:inline font-headline text-2xl font-bold text-primary tracking-tight">Sol de Verano</span>
        </Link>

        <nav className="hidden md:flex items-center space-x-8 text-sm font-medium uppercase tracking-widest">
          {categories.map((cat) => (
            <Link key={cat.id} href={`/products?category=${cat.slug}`} className="transition-colors hover:text-primary relative group py-2">
              {cat.name}
              <span className="absolute bottom-0 left-0 w-0 h-0.5 bg-primary transition-all group-hover:w-full" />
            </Link>
          ))}
        </nav>

        <div className="flex flex-1 items-center justify-end space-x-2 sm:space-x-4">
          {isAdmin && (
            <Link href="/admin?tab=notifications">
              <Button variant="ghost" size="icon" className="relative">
                <Bell className="h-6 w-6" />
                {totalNotifications > 0 && (
                  <span className="absolute top-0 right-0 -mt-1 -mr-1 flex h-5 w-5 items-center justify-center rounded-full bg-destructive text-[10px] font-bold text-white shadow-lg animate-pulse">
                    {totalNotifications}
                  </span>
                )}
              </Button>
            </Link>
          )}

          <Link href="/cart">
            <Button variant="ghost" size="icon" className="relative hover:bg-primary/10 transition-colors">
              <ShoppingBag className="h-6 w-6 text-foreground" />
              {cartItemCount > 0 && (
                <span className="absolute top-0 right-0 -mt-1 -mr-1 flex h-5 w-5 items-center justify-center rounded-full bg-primary text-[10px] font-bold text-primary-foreground shadow-lg">
                  {cartItemCount}
                </span>
              )}
            </Button>
          </Link>

          {!loading && (
            user ? (
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="ghost" className="p-1.5 rounded-full h-auto hover:bg-primary/10 transition-colors">
                    <div className="w-9 h-9 rounded-full bg-primary/10 flex items-center justify-center border border-primary/20">
                      <UserIcon className="h-5 w-5 text-primary" />
                    </div>
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" className="w-56 mt-2">
                  <DropdownMenuLabel className="font-headline text-lg">Hola, {user.name.split(' ')[0]}</DropdownMenuLabel>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem asChild><Link href="/profile">Mi Perfil</Link></DropdownMenuItem>
                  {isAdmin && (
                    <DropdownMenuItem asChild>
                      <Link href="/admin" className="text-accent font-bold"><Shield className="mr-2 h-4 w-4" /> Administración</Link>
                    </DropdownMenuItem>
                  )}
                  <DropdownMenuSeparator />
                  <DropdownMenuItem onClick={() => logout()} className="text-destructive">Cerrar Sesión</DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            ) : (
              <Button asChild size="sm" className="hidden sm:inline-flex rounded-full px-6"><Link href="/login">Ingresar</Link></Button>
            )
          )}
        </div>
      </div>
    </header>
  );
}
