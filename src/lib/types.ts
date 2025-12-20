export type Category = {
  id: string;
  name: string;
  slug: string;
  image: string;
};

export type ProductVariant = {
  id: string;
  color: string;
  size: string;
  stock: number;
};

export type Product = {
  id: string;
  name: string;
  description: string;
  price: number;
  category: string;
  images: string[];
  videos?: string[];
  stock: number; // Stock total, o stock para productos sin variantes
  slug: string;
  variants?: ProductVariant[];
};

export type CartItem = {
  id: string; // Combination of product.id and variant.id
  productId: string;
  name: string;
  price: number;
  image: string;
  quantity: number;
  color?: string;
  size?: string;
};

export type Order = {
  id: string;
  date: string;
  total: number;
  status: 'Pendiente' | 'Pagado' | 'Enviado' | 'Entregado';
  items: CartItem[];
};

export type User = {
  id: string;
  name: string;
  email: string;
  addresses: string[];
  orders: Order[];
};

export type HomePageSettings = {
  id?: string;
  heroImageUrl?: string;
  logoUrl?: string;
};
