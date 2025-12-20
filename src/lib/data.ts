import type { Product, Category, User, Order } from './types';
import { PlaceHolderImages } from './placeholder-images';

const findImage = (id: string) => PlaceHolderImages.find(img => img.id === id)?.imageUrl || '';

export const categories: Category[] = [
  { id: '1', name: 'Romas', slug: 'romas', image: findImage('category-romas') },
  { id: '2', name: 'Sombreros', slug: 'sombreros', image: findImage('category-hats') },
  { id: '3', name: 'Accesorios', slug: 'accesorios', image: findImage('category-accessories') },
];

export const products: Product[] = [
  {
    id: '1',
    name: 'Poncho Andino Tradicional',
    slug: 'poncho-andino-tradicional',
    description: 'Tejido a mano con lana de alpaca, este poncho ofrece calidez y un estilo atemporal. Perfecto para climas fríos, su diseño refleja la rica herencia cultural de los Andes.',
    price: 120,
    category: 'romas',
    images: [findImage('poncho-1'), findImage('poncho-2')],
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
    name: 'Cinturón de Cuero Grabado',
    slug: 'cinturon-cuero-grabado',
    description: 'Cinturón de cuero genuino con grabados hechos a mano. Un accesorio robusto y con carácter que complementa cualquier atuendo.',
    price: 50,
    category: 'accesorios',
    images: [findImage('accessory-1')],
    stock: 40,
  },
  {
    id: '4',
    name: 'Sombrero de Fieltro Elegante',
    slug: 'sombrero-fieltro-elegante',
    description: 'Este sombrero de fieltro negro es el epítome de la elegancia. Su ala ancha y su forma clásica lo convierten en una pieza indispensable.',
    price: 95,
    category: 'sombreros',
    images: [findImage('hat-3')],
    stock: 18,
  },
  {
    id: '5',
    name: 'Ruana de Lana a Rayas',
    slug: 'ruana-lana-rayas',
    description: 'Una ruana colorida y vibrante, perfecta para añadir un toque de alegría a los días grises. Tejida con lana de oveja, es suave y muy abrigadora.',
    price: 110,
    category: 'romas',
    images: [findImage('poncho-2'), findImage('poncho-1')],
    stock: 22,
  },
  {
    id: '6',
    name: 'Bufanda de Tejido Fino',
    slug: 'bufanda-tejido-fino',
    description: 'Bufanda unisex tejida con hilos de algodón de alta calidad. Su diseño versátil la hace ideal para cualquier ocasión.',
    price: 40,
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
    name: 'Poncho de Gaban',
    slug: 'poncho-de-gaban',
    description: 'Este poncho, conocido como gabán, es una prenda tradicional de los llanos colombo-venezolanos. Ofrece protección y un estilo rústico inconfundible.',
    price: 135,
    category: 'romas',
    images: [findImage('poncho-1')],
    stock: 10,
  },
];

export const mockOrders: Order[] = [
    {
        id: 'RA-001',
        date: '2023-10-15',
        total: 135,
        status: 'Entregado',
        items: [
            { id: '2', name: 'Sombrero Aguadeño Clásico', price: 85, image: findImage('hat-1'), quantity: 1 },
            { id: '6', name: 'Bufanda de Tejido Fino', price: 40, image: findImage('accessory-2'), quantity: 1 }
        ]
    },
    {
        id: 'RA-002',
        date: '2023-11-01',
        total: 120,
        status: 'Enviado',
        items: [
            { id: '1', name: 'Poncho Andino Tradicional', price: 120, image: findImage('poncho-1'), quantity: 1 }
        ]
    },
];

export const mockUser: User = {
    id: 'user-123',
    name: 'Juan Pérez',
    email: 'juan.perez@example.com',
    addresses: ['Calle Falsa 123, Bogotá, Colombia'],
    orders: mockOrders,
};
