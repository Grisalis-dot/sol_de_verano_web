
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
  stock: number;
  slug: string;
  variants?: ProductVariant[];
};

export type CartItem = {
  id: string;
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
  userId: string;
  userName: string;
  date: string;
  total: number;
  status: 'Pendiente' | 'Pagado' | 'Enviado' | 'Entregado';
  items: CartItem[];
};

export type User = {
  id: string;
  name: string;
  email: string;
  documentId: string;
  phone: string;
  department: string;
  city: string;
  addressDetail: string;
  addresses: string[];
  orders?: Order[];
};

export type CompanyInfo = {
  name: string;
  nit: string;
  address: string;
  email: string;
  phone: string;
};

export type SupplierPayment = {
  id: string;
  supplierName: string;
  concept: string;
  amount: number;
  date: string;
};

export type Notification = {
  id: string;
  title: string;
  message: string;
  type: 'stock' | 'order';
  read: boolean;
  createdAt: string;
};

export type HomePageSettings = {
  id?: string;
  heroImageUrl?: string;
  logoUrl?: string;
};
