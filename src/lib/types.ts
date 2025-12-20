export type Category = {
  id: string;
  name: string;
  slug: string;
  image: string;
};

export type Product = {
  id: string;
  name: string;
  description: string;
  price: number;
  category: string;
  images: string[];
  videos?: string[];
  stock: number;
  slug: string;
};

export type CartItem = {
  id: string;
  name: string;
  price: number;
  image: string;
  quantity: number;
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
