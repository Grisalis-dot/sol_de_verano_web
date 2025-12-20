'use client';

import { createContext, useContext, useState, useEffect, type ReactNode } from 'react';
import type { CartItem, Product, ProductVariant } from '@/lib/types';
import { useToast } from '@/hooks/use-toast';

interface CartContextType {
  cart: CartItem[];
  addToCart: (product: Product, quantity: number, variant?: ProductVariant) => void;
  removeFromCart: (cartItemId: string) => void;
  updateQuantity: (cartItemId: string, quantity: number) => void;
  clearCart: () => void;
  cartTotal: number;
}

const CartContext = createContext<CartContextType | undefined>(undefined);

// A helper to check if window is defined (so we can use localStorage)
const isClient = typeof window !== 'undefined';

export function CartProvider({ children }: { children: ReactNode }) {
  const [cart, setCart] = useState<CartItem[]>(() => {
    if (!isClient) return [];
    try {
      const storedCart = localStorage.getItem('raices-cart');
      return storedCart ? JSON.parse(storedCart) : [];
    } catch (e) {
      console.error("Could not parse cart from localStorage", e);
      return [];
    }
  });
  const { toast } = useToast();

  useEffect(() => {
    if (isClient) {
      try {
        localStorage.setItem('raices-cart', JSON.stringify(cart));
      } catch (e) {
        console.error("Could not save cart to localStorage", e);
      }
    }
  }, [cart]);

  const addToCart = (product: Product, quantity: number, variant?: ProductVariant) => {
    const cartItemId = variant ? `${product.id}-${variant.id}` : product.id;

    setCart((prevCart) => {
      const existingItem = prevCart.find((item) => item.id === cartItemId);
      if (existingItem) {
        return prevCart.map((item) =>
          item.id === cartItemId ? { ...item, quantity: item.quantity + quantity } : item
        );
      } else {
        return [...prevCart, { 
            id: cartItemId, 
            productId: product.id,
            name: product.name, 
            price: product.price, 
            image: product.images[0], 
            quantity,
            size: variant?.size,
            color: variant?.color,
        }];
      }
    });

    let description = `${quantity} x ${product.name}`;
    if (variant) {
        description += ` (${variant.color}, ${variant.size})`;
    }

    toast({
      title: "Añadido al carrito",
      description: description,
    });
  };

  const removeFromCart = (cartItemId: string) => {
    setCart((prevCart) => prevCart.filter((item) => item.id !== cartItemId));
  };

  const updateQuantity = (cartItemId: string, quantity: number) => {
    if (quantity <= 0) {
      removeFromCart(cartItemId);
    } else {
      setCart((prevCart) =>
        prevCart.map((item) => (item.id === cartItemId ? { ...item, quantity } : item))
      );
    }
  };

  const clearCart = () => {
    setCart([]);
  };

  const cartTotal = cart.reduce((total, item) => total + item.price * item.quantity, 0);

  return (
    <CartContext.Provider value={{ cart, addToCart, removeFromCart, updateQuantity, clearCart, cartTotal }}>
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  const context = useContext(CartContext);
  if (context === undefined) {
    throw new Error('useCart must be used within a CartProvider');
  }
  return context;
}
