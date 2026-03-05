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
import { formatIDR } from '@/lib/format-currency';
import { useToast } from '@/hooks/use-toast';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card';
import { Trash2, PlusCircle, ArrowUpCircle, ArrowDownCircle, History, Calendar as CalendarIcon, Loader2, Heart } from 'lucide-react';
import { format } from 'date-fns';
import { id } from 'date-fns/locale';

const CATEGORIES = [
  'Makan', 'Transport', 'Belanja', 'Tagihan', 
  'Kesehatan', 'Gaji', 'Freelance', 'Investasi', 'Lainnya'
];

export default function TransactionsPage() {
  const { user } = useAuth();
  const { toast } = useToast();
  const [transactions, setTransactions] = useState<any[]>([]);
  const [isInitialLoading, setIsInitialLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const [type, setType] = useState<'pemasukan' | 'pengeluaran'>('pengeluaran');
  const [nominal, setNominal] = useState('');
  const [category, setCategory] = useState('');
  const [date, setDate] = useState(format(new Date(), 'yyyy-MM-dd'));
  const [note, setNote] = useState('');

  useEffect(() => {
    if (!user) return;

    const q = query(
      collection(db, 'transactions'), 
      where('userId', '==', user.uid)
    );

    const unsubscribe = onSnapshot(q, (snapshot) => {
      const data = snapshot.docs.map(doc => ({ 
        id: doc.id, 
        ...doc.data() 
      })) as any[];
      
      const sortedData = data.sort((a, b) => {
        return new Date(b.date).getTime() - new Date(a.date).getTime();
      });
      
      setTransactions(sortedData);
      setIsInitialLoading(false);
    }, (error) => {
      toast({ 
        variant: "destructive", 
        title: "Error Koneksi", 
        description: "Gagal memuat data secara real-time." 
      });
      setIsInitialLoading(false);
    });

    return () => unsubscribe();
  }, [user, toast]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;
    if (!category) {
      toast({ variant: "destructive", title: "Ops!", description: "Pilih kategori dulu ya." });
      return;
    }

    setIsSubmitting(true);
    try {
      await addDoc(collection(db, 'transactions'), {
        userId: user.uid,
        type,
        nominal: Number(nominal),
        category,
        date,
        note,
        createdAt: new Date().toISOString()
      });

      toast({ title: "Berhasil! ✨", description: "Transaksi kamu sudah dicatat." });
      setNominal('');
      setCategory('');
      setNote('');
    } catch (error) {
      toast({ variant: "destructive", title: "Yah, Gagal", description: "Coba simpan lagi ya nanti." });
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDelete = async (id: string) => {
    try {
      await deleteDoc(doc(db, 'transactions', id));
      toast({ title: "Dihapus", description: "Transaksi berhasil dihapus." });
    } catch (error) {
      toast({ variant: "destructive", title: "Gagal", description: "Gagal menghapus transaksi." });
    }
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
      <div className="lg:col-span-1 space-y-6">
        <Card className="bg-white border-none rounded-[2.5rem] sticky top-28 pastel-shadow p-4">
          <CardHeader>
            <CardTitle className="flex items-center gap-3 text-slate-800">
              <div className="p-2 bg-primary/20 rounded-2xl">
                <PlusCircle className="w-5 h-5 text-primary-foreground" />
              </div>
              Tambah Baru
            </CardTitle>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-5">
              <div className="space-y-3">
                <Label className="ml-2 font-bold text-slate-500 uppercase text-[10px] tracking-widest">Tipe Transaksi</Label>
                <div className="grid grid-cols-2 gap-3">
                  <Button 
                    type="button" 
                    variant={type === 'pemasukan' ? 'default' : 'outline'} 
                    className={cn(
                      "rounded-full h-11 transition-all border-none",
                      type === 'pemasukan' ? "bg-secondary text-secondary-foreground shadow-md shadow-secondary/20" : "bg-background text-slate-400"
                    )}
                    onClick={() => setType('pemasukan')}
                  >
                    Pemasukan
                  </Button>
                  <Button 
                    type="button" 
                    variant={type === 'pengeluaran' ? 'default' : 'outline'} 
                    className={cn(
                      "rounded-full h-11 transition-all border-none",
                      type === 'pengeluaran' ? "bg-destructive text-destructive-foreground shadow-md shadow-destructive/20" : "bg-background text-slate-400"
                    )}
                    onClick={() => setType('pengeluaran')}
                  >
                    Pengeluaran
                  </Button>
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="nominal" className="ml-2 font-bold text-slate-500 uppercase text-[10px] tracking-widest">Nominal (IDR)</Label>
                <Input 
                  id="nominal" 
                  type="number" 
                  placeholder="0" 
                  value={nominal} 
                  onChange={(e) => setNominal(e.target.value)} 
                  required 
                  className="bg-background border-none h-12 rounded-full px-5 focus:ring-primary/30 text-lg font-bold"
                />
              </div>

              <div className="space-y-2">
                <Label className="ml-2 font-bold text-slate-500 uppercase text-[10px] tracking-widest">Kategori</Label>
                <Select onValueChange={setCategory} value={category}>
                  <SelectTrigger className="bg-background border-none h-12 rounded-full px-5 focus:ring-primary/30">
                    <SelectValue placeholder="Pilih Kategori" />
                  </SelectTrigger>
                  <SelectContent className="bg-white border-primary/5 rounded-2xl">
                    {CATEGORIES.map(cat => (
                      <SelectItem key={cat} value={cat} className="rounded-xl mx-1">{cat}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label htmlFor="date" className="ml-2 font-bold text-slate-500 uppercase text-[10px] tracking-widest">Tanggal</Label>
                <Input 
                  id="date" 
                  type="date" 
                  value={date} 
                  onChange={(e) => setDate(e.target.value)} 
                  required 
                  className="bg-background border-none h-12 rounded-full px-5 focus:ring-primary/30"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="note" className="ml-2 font-bold text-slate-500 uppercase text-[10px] tracking-widest">Catatan</Label>
                <Input 
                  id="note" 
                  placeholder="Beli kopi, Gaji, dll" 
                  value={note} 
                  onChange={(e) => setNote(e.target.value)} 
                  className="bg-background border-none h-12 rounded-full px-5 focus:ring-primary/30"
                />
              </div>

              <Button type="submit" className="w-full bg-primary text-primary-foreground h-12 rounded-full shadow-lg shadow-primary/20 hover:bg-primary/90 font-bold" disabled={isSubmitting}>
                {isSubmitting ? <Loader2 className="animate-spin" /> : "Simpan Sekarang ✨"}
              </Button>
            </form>
          </CardContent>
        </Card>
      </div>

      <div className="lg:col-span-2 space-y-6">
        <div className="flex items-center justify-between px-4">
          <h2 className="text-2xl font-headline font-bold flex items-center gap-3 text-slate-800">
            <div className="p-2 bg-accent/50 rounded-2xl">
              <History className="w-6 h-6 text-accent-foreground" />
            </div>
            Riwayat Kamu
          </h2>
          <span className="text-sm font-bold text-primary px-4 py-1 bg-primary/10 rounded-full">{transactions.length} Data</span>
        </div>

        <div className="space-y-4">
          {isInitialLoading ? (
            <div className="flex flex-col items-center justify-center py-20 gap-4">
              <Loader2 className="w-10 h-10 animate-spin text-primary" />
              <p className="text-slate-400 font-medium italic">Sedang mengambil catatanmu...</p>
            </div>
          ) : transactions.length > 0 ? (
            transactions.map((tx) => (
              <Card key={tx.id} className="bg-white border-none hover:shadow-lg transition-all animate-in fade-in slide-in-from-right-4 duration-500 rounded-[2rem] pastel-shadow p-2">
                <CardContent className="p-4 flex items-center justify-between">
                  <div className="flex items-center gap-5">
                    <div className={`p-4 rounded-[1.25rem] ${tx.type === 'pemasukan' ? 'bg-secondary/40 text-secondary-foreground' : 'bg-destructive/40 text-destructive-foreground'}`}>
                      {tx.type === 'pemasukan' ? <ArrowDownCircle className="w-7 h-7" /> : <ArrowUpCircle className="w-7 h-7" />}
                    </div>
                    <div>
                      <h4 className="font-bold text-slate-800 text-lg">{tx.category}</h4>
                      <div className="flex items-center gap-3 text-xs text-slate-400 font-medium">
                        <div className="flex items-center gap-1">
                          <CalendarIcon className="w-3 h-3" />
                          {format(new Date(tx.date), 'dd MMM yyyy', { locale: id })}
                        </div>
                        {tx.note && <span className="text-primary">•</span>}
                        {tx.note && <span className="italic text-slate-500 font-bold">{tx.note}</span>}
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center gap-4">
                    <span className={`font-bold font-headline text-lg ${tx.type === 'pemasukan' ? 'text-secondary-foreground' : 'text-destructive-foreground'}`}>
                      {tx.type === 'pemasukan' ? '+' : '-'} {formatIDR(tx.nominal)}
                    </span>
                    <Button 
                      variant="ghost" 
                      size="icon" 
                      className="text-slate-300 hover:text-destructive hover:bg-destructive/10 rounded-full"
                      onClick={() => handleDelete(tx.id)}
                    >
                      <Trash2 className="w-5 h-5" />
                    </Button>
                  </div>
                </CardContent>
              </Card>
            ))
          ) : (
            <div className="text-center py-20 bg-white rounded-[3rem] border-2 border-dashed border-primary/10">
              <div className="w-20 h-20 bg-background rounded-full flex items-center justify-center mx-auto mb-6">
                <Heart className="w-10 h-10 text-primary/30" />
              </div>
              <p className="text-slate-400 font-medium italic">Belum ada catatan nih. Yuk mulai mencatat!</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}