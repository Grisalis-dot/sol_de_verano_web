import type { Product, Category, User, Order } from './types';
import { PlaceHolderImages } from './placeholder-images';

const findImage = (id: string) => PlaceHolderImages.find(img => img.id === id)?.imageUrl || '';

export const categories: Category[] = [
  { id: '1', name: 'Ropa de Playa', slug: 'ropa-playa', image: findImage('category-beachwear') },
  { id: '2', name: 'Sombreros', slug: 'sombreros', image: findImage('category-hats') },
  { id: '3', name: 'Accesorios', slug: 'accesorios', image: findImage('category-accessories') },
];

export const products: Product[] = [
  {
    id: '1',
    name: 'Vestido de Baño Macramé',
    slug: 'vestido-bano-macrame',
    description: 'Elegante vestido de baño de una pieza con detalles en macramé hechos a mano. Perfecto para un look sofisticado en la playa o la piscina.',
    price: 95,
    category: 'ropa-playa',
    images: [findImage('beachwear-1'), findImage('beachwear-2')],
    stock: 15,
  },
  {
    id: '2',
    name: 'Sombrero Aguadeño Clásico',
    slug: 'sombrero-aguadeno-clasico',
    description: 'Un ícono de la artesanía colombiana, el sombrero aguadeño es conocido por su finura y flexibilidad. Hecho de paja de iraca, es ligero y elegante.',
    price: 85,
    category: 'sombreros',
    images: [findImage('hat-1'), findImage('hat-2')],
    stock: 25,
  },
  {
    id: '3',
    name: 'Bolso de Paja Tejido',
    slug: 'bolso-paja-tejido',
    description: 'Bolso de paja tejido a mano, ideal para llevar tus esenciales a la playa. Su diseño espacioso y natural complementa cualquier atuendo veraniego.',
    price: 50,
    category: 'accesorios',
    images: [findImage('accessory-1')],
    stock: 40,
  },
  {
    id: '4',
    name: 'Sombrero de Palma Ancha',
    slug: 'sombrero-palma-ancha',
    description: 'Protégete del sol con estilo. Este sombrero de palma de ala ancha es el accesorio perfecto para un día de playa.',
    price: 75,
    category: 'sombreros',
    images: [findImage('hat-3')],
    stock: 18,
  },
  {
    id: '5',
    name: 'Pareo de Algodón Estampado',
    slug: 'pareo-algodon-estampado',
    description: 'Versátil y ligero pareo de algodón con estampados inspirados en la naturaleza. Úsalo como falda, vestido o chal sobre tu traje de baño.',
    price: 60,
    category: 'ropa-playa',
    images: [findImage('beachwear-2'), findImage('beachwear-1')],
    stock: 22,
  },
  {
    id: '6',
    name: 'Tobillera de Conchas Marinas',
    slug: 'tobillera-conchas-marinas',
    description: 'Dale un toque bohemio a tu look con esta tobillera hecha a mano con conchas marinas naturales y cordón encerado.',
    price: 25,
    category: 'accesorios',
    images: [findImage('accessory-2')],
    stock: 50,
  },
  {
    id: '7',
    name: 'Sombrero Vueltiao Auténtico',
    slug: 'sombrero-vueltiao-autentico',
    description: 'Símbolo nacional de Colombia, el sombrero vueltiao es una obra de arte tejida con caña flecha. Cada diseño cuenta una historia de la cultura Zenú.',
    price: 150,
    category: 'sombreros',
    images: [findImage('hat-2'), findImage('hat-1')],
    stock: 12,
  },
  {
    id: '8',
    name: 'Sandalias de Cuero Artesanales',
    slug: 'sandalias-cuero-artesanales',
    description: 'Sandalias de cuero hechas a mano, cómodas y duraderas. El calzado perfecto para caminar por la playa o el pueblo.',
    price: 70,
    category: 'ropa-playa',
    images: [findImage('beachwear-3')],
    stock: 10,
  },
];

export const mockOrders: Order[] = [
    {
        id: 'RA-001',
        date: '2023-10-15',
        total: 110,
        status: 'Entregado',
        items: [
            { id: '2', name: 'Sombrero Aguadeño Clásico', price: 85, image: findImage('hat-1'), quantity: 1 },
            { id: '6', name: 'Tobillera de Conchas Marinas', price: 25, image: findImage('accessory-2'), quantity: 1 }
        ]
    },
    {
        id: 'RA-002',
        date: '2023-11-01',
        total: 95,
        status: 'Enviado',
        items: [
            { id: '1', name: 'Vestido de Baño Macramé', price: 95, image: findImage('beachwear-1'), quantity: 1 }
        ]
    },
];

export const mockUser: User = {
    id: 'user-123',
    name: 'Juan Pérez',
    email: 'juan.perez@example.com',
    addresses: ['Calle Falsa 123, Palomino, La Guajira'],
    orders: mockOrders,
};
