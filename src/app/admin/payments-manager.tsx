
'use client';

import { useState } from 'react';
import { useFirestore, useCollection, useMemoFirebase } from '@/firebase';
import { collection, addDoc, deleteDoc, doc } from 'firebase/firestore';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { useToast } from '@/hooks/use-toast';
import { Trash2, Plus } from 'lucide-react';
import type { SupplierPayment } from '@/lib/types';

export default function PaymentsManager() {
  const firestore = useFirestore();
  const { toast } = useToast();
  const [isAdding, setIsAdding] = useState(false);
  const [newPayment, setNewPayment] = useState({ supplierName: '', concept: '', amount: 0, date: new Date().toISOString().split('T')[0] });

  const paymentsQuery = useMemoFirebase(() => {
    if (!firestore) return null;
    return collection(firestore, 'supplier_payments');
  }, [firestore]);

  const { data: payments, isLoading } = useCollection<SupplierPayment>(paymentsQuery);

  const handleAddPayment = async () => {
    if (!firestore || !newPayment.supplierName || newPayment.amount <= 0) return;
    setIsAdding(true);
    try {
      await addDoc(collection(firestore, 'supplier_payments'), newPayment);
      setNewPayment({ supplierName: '', concept: '', amount: 0, date: new Date().toISOString().split('T')[0] });
      toast({ title: 'Pago registrado', description: 'El egreso ha sido guardado correctamente.' });
    } catch (e) {
      toast({ variant: 'destructive', title: 'Error', description: 'No se pudo registrar el pago.' });
    } finally {
      setIsAdding(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (!firestore) return;
    await deleteDoc(doc(firestore, 'supplier_payments', id));
  };

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle>Registrar Pago a Proveedor</CardTitle>
          <CardDescription>Control de egresos para materia prima y servicios.</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4 items-end">
            <div className="space-y-2">
              <Label>Proveedor</Label>
              <Input value={newPayment.supplierName} onChange={e => setNewPayment({...newPayment, supplierName: e.target.value})} placeholder="Ej: Textiles Palomino" />
            </div>
            <div className="space-y-2">
              <Label>Concepto</Label>
              <Input value={newPayment.concept} onChange={e => setNewPayment({...newPayment, concept: e.target.value})} placeholder="Ej: Tela de lino" />
            </div>
            <div className="space-y-2">
              <Label>Monto (COP)</Label>
              <Input type="number" value={newPayment.amount} onChange={e => setNewPayment({...newPayment, amount: Number(e.target.value)})} />
            </div>
            <Button onClick={handleAddPayment} disabled={isAdding}>
              <Plus className="mr-2 h-4 w-4" /> Registrar
            </Button>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Historial de Pagos</CardTitle>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Fecha</TableHead>
                <TableHead>Proveedor</TableHead>
                <TableHead>Concepto</TableHead>
                <TableHead>Monto</TableHead>
                <TableHead className="text-right">Acciones</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {isLoading ? <TableRow><TableCell colSpan={5} className="text-center">Cargando...</TableCell></TableRow> :
                payments?.map(payment => (
                  <TableRow key={payment.id}>
                    <TableCell>{payment.date}</TableCell>
                    <TableCell className="font-medium">{payment.supplierName}</TableCell>
                    <TableCell>{payment.concept}</TableCell>
                    <TableCell>${payment.amount.toLocaleString()}</TableCell>
                    <TableCell className="text-right">
                      <Button variant="ghost" size="icon" onClick={() => handleDelete(payment.id)}>
                        <Trash2 className="h-4 w-4 text-destructive" />
                      </Button>
                    </TableCell>
                  </TableRow>
                ))
              }
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
}
