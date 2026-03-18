import Link from 'next/link';
import { Facebook, Instagram, Twitter } from 'lucide-react';

export default function Footer() {
  return (
    <footer className="bg-foreground text-background">
      <div className="container py-16">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-12">
          <div className="col-span-1 md:col-span-1 space-y-4">
            <h3 className="font-headline text-3xl font-bold text-primary">Sol de Verano</h3>
            <p className="text-sm text-background/70 font-light leading-relaxed">
              Inspirados por la magia de Palomino. Creamos piezas únicas para almas libres que aman el sol y la brisa del Caribe.
            </p>
          </div>
          <div>
            <h4 className="font-headline text-xl font-bold mb-6 text-secondary">Colecciones</h4>
            <ul className="space-y-3 text-sm">
              <li><Link href="/products?category=ropa-playa" className="text-background/60 hover:text-primary transition-colors">Ropa de Playa</Link></li>
              <li><Link href="/products?category=sombreros" className="text-background/60 hover:text-primary transition-colors">Sombreros Artesanales</Link></li>
              <li><Link href="/products?category=accesorios" className="text-background/60 hover:text-primary transition-colors">Accesorios Únicos</Link></li>
            </ul>
          </div>
          <div>
            <h4 className="font-headline text-xl font-bold mb-6 text-secondary">Atención</h4>
            <ul className="space-y-3 text-sm">
              <li><Link href="#" className="text-background/60 hover:text-primary transition-colors">Envíos a todo el país</Link></li>
              <li><Link href="#" className="text-background/60 hover:text-primary transition-colors">Preguntas Frecuentes</Link></li>
              <li><Link href="#" className="text-background/60 hover:text-primary transition-colors">Términos y Condiciones</Link></li>
              <li><Link href="#" className="text-background/60 hover:text-primary transition-colors">Contacto</Link></li>
            </ul>
          </div>
          <div className="space-y-6">
            <h4 className="font-headline text-xl font-bold text-secondary">Nuestra Comunidad</h4>
            <p className="text-sm text-background/60 font-light">Síguenos en nuestras redes para ver el estilo de vida Sol de Verano.</p>
            <div className="flex space-x-6">
              <Link href="#" className="text-background/60 hover:text-primary transition-all transform hover:scale-110" aria-label="Facebook"><Facebook className="w-6 h-6" /></Link>
              <Link href="#" className="text-background/60 hover:text-primary transition-all transform hover:scale-110" aria-label="Instagram"><Instagram className="w-6 h-6" /></Link>
              <Link href="#" className="text-background/60 hover:text-primary transition-all transform hover:scale-110" aria-label="Twitter"><Twitter className="w-6 h-6" /></Link>
            </div>
          </div>
        </div>
        <div className="mt-16 pt-8 border-t border-white/10 text-center text-xs text-background/40 tracking-widest uppercase font-medium">
          <p>&copy; {new Date().getFullYear()} Sol de Verano. Hecho con amor en el Caribe Colombiano.</p>
        </div>
      </div>
    </footer>
  );
}
