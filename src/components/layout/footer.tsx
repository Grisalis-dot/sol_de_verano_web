import Link from 'next/link';
import { Facebook, Instagram, Twitter } from 'lucide-react';

export default function Footer() {
  return (
    <footer className="bg-muted/40">
      <div className="container py-12">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
          <div className="col-span-2 md:col-span-1">
            <h3 className="font-headline text-xl font-bold text-primary mb-4">Sol de Verano</h3>
            <p className="text-sm text-muted-foreground">Vive el verano todos los días.</p>
          </div>
          <div>
            <h4 className="font-semibold mb-4">Tienda</h4>
            <ul className="space-y-2 text-sm">
              <li><Link href="/products?category=ropa-playa" className="text-muted-foreground hover:text-primary">Ropa de Playa</Link></li>
              <li><Link href="/products?category=sombreros" className="text-muted-foreground hover:text-primary">Sombreros</Link></li>
              <li><Link href="/products?category=accesorios" className="text-muted-foreground hover:text-primary">Accesorios</Link></li>
            </ul>
          </div>
          <div>
            <h4 className="font-semibold mb-4">Ayuda</h4>
            <ul className="space-y-2 text-sm">
              <li><Link href="#" className="text-muted-foreground hover:text-primary">Envíos y Devoluciones</Link></li>
              <li><Link href="#" className="text-muted-foreground hover:text-primary">Preguntas Frecuentes</Link></li>
              <li><Link href="#" className="text-muted-foreground hover:text-primary">Contacto</Link></li>
            </ul>
          </div>
          <div className="col-span-2 md:col-span-1">
            <h4 className="font-semibold mb-4">Síguenos</h4>
            <div className="flex space-x-4">
              <Link href="#" className="text-muted-foreground hover:text-primary" aria-label="Facebook"><Facebook /></Link>
              <Link href="#" className="text-muted-foreground hover:text-primary" aria-label="Instagram"><Instagram /></Link>
              <Link href="#" className="text-muted-foreground hover:text-primary" aria-label="Twitter"><Twitter /></Link>
            </div>
          </div>
        </div>
        <div className="mt-8 pt-8 border-t text-center text-sm text-muted-foreground">
          <p>&copy; {new Date().getFullYear()} Sol de Verano. Todos los derechos reservados.</p>
        </div>
      </div>
    </footer>
  );
}
