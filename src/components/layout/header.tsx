'use client';

import Link from 'next/link';
import Image from 'next/image';
import { ShoppingBag, User as UserIcon, Menu, Shield } from 'lucide-react';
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
import { Sheet, SheetContent, SheetTrigger } from '@/components/ui/sheet';
import { categories } from '@/lib/data';
import { useDoc, useFirestore, useMemoFirebase } from '@/firebase';
import { doc } from 'firebase/firestore';
import type { HomePageSettings } from '@/lib/types';
import { Skeleton } from '../ui/skeleton';

export default function Header() {
  const { cart } = useCart();
  const { user, loading, logout } = useAuth();
  const cartItemCount = cart.reduce((sum, item) => sum + item.quantity, 0);
  const isAdmin = user?.email === 'soldeverano@gmail.com';

  const firestore = useFirestore();
  const logoSettingsRef = useMemoFirebase(() => {
    if (!firestore) return null;
    return doc(firestore, 'settings', 'logo');
  }, [firestore]);

  const { data: logoSettings, isLoading: isLoadingLogo } = useDoc<HomePageSettings>(logoSettingsRef);

  const logoUrl = logoSettings?.logoUrl || 'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQ7xQo2niKOX_WzYmq4ofBGz3f9oGYVQYOCRA&s';

  const handleLogout = () => {
    logout();
  };

  return (
    <header className="sticky top-0 z-50 w-full border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
      <div className="container flex h-16 items-center">
        <div className="md:hidden mr-4">
          <Sheet>
            <SheetTrigger asChild>
              <Button variant="ghost" size="icon">
                <Menu />
              </Button>
            </SheetTrigger>
            <SheetContent side="left">
              <nav className="flex flex-col space-y-4 mt-8">
                 <Link href="/" className="font-headline text-2xl font-bold text-primary mb-4">Sol de Verano</Link>
                {categories.map((category) => (
                  <Link
                    key={category.id}
                    href={`/products?category=${category.slug}`}
                    className="text-lg transition-colors hover:text-primary"
                  >
                    {category.name}
                  </Link>
                ))}
              </nav>
            </SheetContent>
          </Sheet>
        </div>

        <Link href="/" className="mr-6 flex items-center space-x-2">
          {isLoadingLogo ? <Skeleton className="h-10 w-10 rounded-full" /> : (
            logoUrl ? (
              <Image src={logoUrl} alt="Sol de Verano Logo" width={40} height={40} className="rounded-full" />
            ) : null
          )}
          <span className="hidden sm:inline font-headline text-2xl font-bold text-primary">Sol de Verano</span>
        </Link>
        <nav className="hidden md:flex items-center space-x-6 text-sm font-medium">
          {categories.map((category) => (
            <Link
              key={category.id}
              href={`/products?category=${category.slug}`}
              className="transition-colors hover:text-primary"
            >
              {category.name}
            </Link>
          ))}
        </nav>
        <div className="flex flex-1 items-center justify-end space-x-2 sm:space-x-4">
          <Link href="/cart" aria-label="Carrito de compras">
            <Button variant="ghost" size="icon" className="relative">
              <ShoppingBag className="h-6 w-6" />
              {cartItemCount > 0 && (
                <span className="absolute top-0 right-0 -mt-1 -mr-1 flex h-5 w-5 items-center justify-center rounded-full bg-primary text-xs text-primary-foreground">
                  {cartItemCount}
                </span>
              )}
            </Button>
          </Link>

          {!loading && (
            user ? (
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="ghost" className="p-1.5 rounded-full h-auto" aria-label="Menú de usuario">
                    <div className="w-8 h-8 rounded-full bg-muted flex items-center justify-center">
                      <UserIcon className="h-5 w-5 text-muted-foreground" />
                    </div>
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" className="w-56">
                  <DropdownMenuLabel>Hola, {user.name.split(' ')[0]}</DropdownMenuLabel>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem asChild>
                    <Link href="/profile">Mi Perfil</Link>
                  </DropdownMenuItem>
                  {isAdmin && (
                    <DropdownMenuItem asChild>
                      <Link href="/admin"><Shield className="mr-2 h-4 w-4" />Administración</Link>
                    </DropdownMenuItem>
                  )}
                  <DropdownMenuSeparator />
                  <DropdownMenuItem onClick={handleLogout}>Cerrar Sesión</DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            ) : (
              <Button asChild size="sm" className="hidden sm:inline-flex">
                <Link href="/login">Iniciar Sesión</Link>
              </Button>
            )
          )}
        </div>
      </div>
    </header>
  );
}
