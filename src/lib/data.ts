import type { Category, User, Order } from './types';
import { PlaceHolderImages } from './placeholder-images';

const findImage = (id: string) => PlaceHolderImages.find(img => img.id === id)?.imageUrl || '';

export const categories: Category[] = [
  { id: '1', name: 'Ropa de Playa', slug: 'ropa-playa', image: findImage('category-beachwear') },
  { id: '2', name: 'Sombreros', slug: 'sombreros', image: findImage('category-hats') },
  { id: '3', name: 'Accesorios', slug: 'accesorios', image: findImage('category-accessories') },
];

export const mockOrders: Order[] = [
    {
        id: 'RA-001',
        userId: 'user-123',
        userName: 'Juan Pérez',
        date: '2023-10-15',
        total: 110,
        status: 'Entregado',
        items: [
            { id: '2', productId: '2', name: 'Sombrero Aguadeño Clásico', price: 85, image: findImage('hat-1'), quantity: 1 },
            { id: '6', productId: '6', name: 'Tobillera de Conchas Marinas', price: 25, image: findImage('accessory-2'), quantity: 1 }
        ]
    },
    {
        id: 'RA-002',
        userId: 'user-123',
        userName: 'Juan Pérez',
        date: '2023-11-01',
        total: 95,
        status: 'Enviado',
        items: [
            { id: '1', productId: '1', name: 'Vestido de Baño Macramé', price: 95, image: findImage('beachwear-1'), quantity: 1 }
        ]
    },
];

export const mockUser: User = {
    id: 'user-123',
    name: 'Juan Pérez',
    email: 'juan.perez@example.com',
    documentId: '1098765432',
    phone: '300 123 4567',
    department: 'La Guajira',
    city: 'Palomino',
    addressDetail: 'Calle Principal #10-20',
    addresses: ['Calle Falsa 123, Palomino, La Guajira'],
    orders: mockOrders,
};
