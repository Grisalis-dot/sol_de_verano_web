'use client'

import { CheckCircle } from "lucide-react";
import Link from "next/link";
import { useAuth } from "@/hooks/use-auth";
import { Button } from "@/components/ui/button";

export default function OrderConfirmationPage({ params }: { params: { id: string } }) {
  const { user } = useAuth();
  
  return (
    <div className="container flex flex-col items-center justify-center text-center min-h-[80vh] py-12">
      <CheckCircle className="w-24 h-24 text-green-500 mb-6" />
      <h1 className="text-4xl font-headline font-bold mb-4">¡Gracias por tu compra!</h1>
      <p className="text-lg text-muted-foreground max-w-2xl mb-2">
        Tu pedido ha sido recibido y está siendo procesado.
      </p>
      <p className="text-lg text-muted-foreground max-w-2xl mb-8">
        Tu número de pedido es: <span className="font-bold text-primary">{params.id}</span>
      </p>
      {user && (
        <p className="text-muted-foreground mb-8">
            Hemos enviado una confirmación a <span className="font-semibold">{user.email}</span>.
        </p>
      )}
      <div className="flex gap-4">
        <Button asChild>
          <Link href="/products">Seguir Comprando</Link>
        </Button>
        <Button asChild variant="outline">
          <Link href="/profile">Ver Mis Pedidos</Link>
        </Button>
      </div>
    </div>
  );
}
