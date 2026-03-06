
"use client";

import { useState, useEffect } from 'react';
import { 
  collection, 
  addDoc, 
  query, 
  where, 
  onSnapshot,
  deleteDoc,
  doc
} from 'firebase/firestore';
import { db } from '@/lib/firebase';
import { useAuth } from '@/lib/auth-context';
import { formatIDR, formatNumber, parseNumber } from '@/lib/format-currency';
import { useToast } from '@/hooks/use-toast';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardHeader, CardTitle, CardContent, CardDescription } from '@/components/ui/card';
import { 
  BellRing, 
  PlusCircle, 
  Trash2, 
  Calendar as CalendarIcon, 
  Loader2, 
  AlertTriangle,
  CheckCircle2,
  Clock
} from 'lucide-react';
import { format, differenceInDays, parseISO } from 'date-fns';
import { id } from 'date-fns/locale';
import { cn } from '@/lib/utils';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';

interface Bill {
  id: string;
  name: string;
  amount: number;
  dueDate: string;
  userId: string;
}

export default function BillRemindersPage() {
  const { user } = useAuth();
  const { toast } = useToast();
  const [bills, setBills] = useState<Bill[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const [name, setName] = useState('');
  const [amount, setAmount] = useState('');
  const [dueDate, setDueDate] = useState(format(new Date(), 'yyyy-MM-dd'));

  useEffect(() => {
    if (!user) return;

    const q = query(
      collection(db, 'bill_reminders'), 
      where('userId', '==', user.uid)
    );

    const unsubscribe = onSnapshot(q, (snapshot) => {
      const data = snapshot.docs.map(doc => ({ 
        id: doc.id, 
        ...doc.data() 
      })) as Bill[];
      
      const sortedData = data.sort((a, b) => {
        return new Date(a.dueDate).getTime() - new Date(b.dueDate).getTime();
      });
      
      setBills(sortedData);
      setIsLoading(false);
    });

    return () => unsubscribe();
  }, [user]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;

    setIsSubmitting(true);
    try {
      await addDoc(collection(db, 'bill_reminders'), {
        userId: user.uid,
        name,
        amount: parseNumber(amount),
        dueDate,
        createdAt: new Date().toISOString()
      });

      toast({ title: "Berhasil!", description: "Pengingat tagihan telah ditambahkan." });
      setName('');
      setAmount('');
      setDueDate(format(new Date(), 'yyyy-MM-dd'));
    } catch (error) {
      toast({ variant: "destructive", title: "Gagal", description: "Gagal menyimpan pengingat." });
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDelete = async (id: string) => {
    try {
      await deleteDoc(doc(db, 'bill_reminders', id));
      toast({ title: "Dihapus", description: "Pengingat tagihan berhasil dihapus." });
    } catch (error) {
      toast({ variant: "destructive", title: "Gagal", description: "Gagal menghapus pengingat." });
    }
  };

  const getStatusInfo = (date: string) => {
    const daysUntil = differenceInDays(parseISO(date), new Date());
    if (daysUntil < 0) return { label: 'Terlambat', color: 'text-destructive', bg: 'bg-destructive/10', icon: AlertTriangle };
    if (daysUntil <= 3) return { label: `Segera (${daysUntil} hari lagi)`, color: 'text-amber-600', bg: 'bg-amber-100', icon: Clock };
    return { label: `${daysUntil} hari lagi`, color: 'text-emerald-600', bg: 'bg-emerald-50', icon: CheckCircle2 };
  };

  const handleAmountChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const formattedValue = formatNumber(e.target.value);
    setAmount(formattedValue);
  };

  const upcomingNearBills = bills.filter(bill => {
    const days = differenceInDays(parseISO(bill.dueDate), new Date());
    return days >= 0 && days <= 3;
  });

  return (
    <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
      <div>
        <h1 className="text-3xl font-headline font-bold flex items-center gap-3 text-slate-800">
          <BellRing className="text-primary w-8 h-8" />
          Pengingat Tagihan
        </h1>
        <p className="text-slate-500 mt-1 font-medium italic">Jangan biarkan denda mengganggu tabunganmu! ✨</p>
      </div>

      {upcomingNearBills.length > 0 && (
        <Alert variant="destructive" className="bg-destructive/10 border-destructive/20 text-destructive-foreground">
          <AlertTriangle className="h-4 w-4" />
          <AlertTitle className="font-bold">Perhatian!</AlertTitle>
          <AlertDescription className="font-medium">
            Ada {upcomingNearBills.length} tagihan yang harus dibayar dalam 3 hari ke depan.
          </AlertDescription>
        </Alert>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-1">
          <Card className="bg-white border shadow-sm sticky top-24">
            <CardHeader>
              <CardTitle className="text-lg font-bold flex items-center gap-2">
                <PlusCircle className="w-5 h-5 text-primary" />
                Tambah Tagihan
              </CardTitle>
              <CardDescription>Catat tagihan rutin bulananmu.</CardDescription>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleSubmit} className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="name">Nama Tagihan</Label>
                  <Input 
                    id="name" 
                    placeholder="Contoh: Listrik, Netflix, WiFi" 
                    value={name} 
                    onChange={(e) => setName(e.target.value)} 
                    required 
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="amount">Nominal (IDR)</Label>
                  <Input 
                    id="amount" 
                    type="text" 
                    placeholder="0" 
                    value={amount} 
                    onChange={handleAmountChange}
                    required 
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="dueDate">Tanggal Jatuh Tempo</Label>
                  <Input 
                    id="dueDate" 
                    type="date" 
                    value={dueDate} 
                    onChange={(e) => setDueDate(e.target.value)} 
                    required 
                  />
                </div>

                <Button type="submit" className="w-full bg-primary hover:bg-primary/90 text-primary-foreground font-bold" disabled={isSubmitting}>
                  {isSubmitting ? <Loader2 className="animate-spin mr-2 h-4 w-4" /> : null}
                  Pasang Pengingat
                </Button>
              </form>
            </CardContent>
          </Card>
        </div>

        <div className="lg:col-span-2 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-xl font-bold flex items-center gap-2">
              <CalendarIcon className="w-5 h-5 text-muted-foreground" />
              Daftar Tagihan
            </h2>
            <span className="text-xs font-bold px-3 py-1 bg-white border rounded-full shadow-sm">{bills.length} Terdaftar</span>
          </div>

          <div className="space-y-3">
            {isLoading ? (
              <div className="flex flex-col items-center justify-center py-20 gap-2">
                <Loader2 className="w-8 h-8 animate-spin text-primary" />
                <p className="text-sm text-slate-400 font-bold">Memuat tagihan...</p>
              </div>
            ) : bills.length > 0 ? (
              bills.map((bill) => {
                const status = getStatusInfo(bill.dueDate);
                const StatusIcon = status.icon;
                return (
                  <Card key={bill.id} className="bg-white border-none shadow-sm hover:shadow-md transition-all rounded-2xl overflow-hidden group">
                    <CardContent className="p-5 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                      <div className="flex items-center gap-4">
                        <div className={cn("p-3 rounded-2xl", status.bg, status.color)}>
                          <StatusIcon className="w-6 h-6" />
                        </div>
                        <div>
                          <h4 className="font-bold text-slate-800">{bill.name}</h4>
                          <div className="flex items-center gap-2 text-xs font-bold text-slate-400 mt-1">
                            <CalendarIcon className="w-3 h-3" />
                            Tempo: {format(parseISO(bill.dueDate), 'dd MMMM yyyy', { locale: id })}
                          </div>
                        </div>
                      </div>

                      <div className="flex items-center justify-between w-full sm:w-auto gap-6 border-t sm:border-none pt-4 sm:pt-0">
                        <div className="text-right">
                          <p className="font-bold text-slate-900">{formatIDR(bill.amount)}</p>
                          <span className={cn("text-[10px] font-bold uppercase tracking-wider", status.color)}>
                            {status.label}
                          </span>
                        </div>
                        <Button 
                          variant="ghost" 
                          size="icon" 
                          className="text-slate-300 hover:text-destructive hover:bg-destructive/10 transition-colors"
                          onClick={() => handleDelete(bill.id)}
                        >
                          <Trash2 className="w-4 h-4" />
                        </Button>
                      </div>
                    </CardContent>
                  </Card>
                );
              })
            ) : (
              <div className="text-center py-24 bg-white rounded-[2.5rem] border-2 border-dashed border-slate-100">
                <div className="w-16 h-16 bg-slate-50 rounded-full flex items-center justify-center mx-auto mb-4">
                  <BellRing className="w-8 h-8 text-slate-200" />
                </div>
                <p className="text-slate-400 font-medium italic">Belum ada catatan tagihan. Mulai disiplin sekarang! 🚀</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
