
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
import { Trash2, PlusCircle, ArrowUpCircle, ArrowDownCircle, History, Calendar as CalendarIcon, Loader2 } from 'lucide-react';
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

  // Form State
  const [type, setType] = useState<'pemasukan' | 'pengeluaran'>('pengeluaran');
  const [nominal, setNominal] = useState('');
  const [category, setCategory] = useState('');
  const [date, setDate] = useState(format(new Date(), 'yyyy-MM-dd'));
  const [note, setNote] = useState('');

  useEffect(() => {
    if (!user) return;

    // Use a simpler query without orderBy to avoid composite index requirements
    // sorting will be handled client-side for immediate real-time updates
    const q = query(
      collection(db, 'transactions'), 
      where('userId', '==', user.uid)
    );

    const unsubscribe = onSnapshot(q, (snapshot) => {
      const data = snapshot.docs.map(doc => ({ 
        id: doc.id, 
        ...doc.data() 
      })) as any[];
      
      // Sort manually by date descending
      const sortedData = data.sort((a, b) => {
        return new Date(b.date).getTime() - new Date(a.date).getTime();
      });
      
      setTransactions(sortedData);
      setIsInitialLoading(false);
    }, (error) => {
      console.error("Firestore Error:", error);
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
      toast({ variant: "destructive", title: "Gagal", description: "Pilih kategori terlebih dahulu." });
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

      toast({ title: "Berhasil", description: "Transaksi telah ditambahkan." });
      setNominal('');
      setCategory('');
      setNote('');
    } catch (error) {
      toast({ variant: "destructive", title: "Gagal", description: "Gagal menyimpan transaksi." });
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
        <Card className="bg-card border-white/5 sticky top-24">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <PlusCircle className="w-5 h-5 text-primary" />
              Tambah Transaksi
            </CardTitle>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="space-y-2">
                <Label>Tipe Transaksi</Label>
                <div className="grid grid-cols-2 gap-2">
                  <Button 
                    type="button" 
                    variant={type === 'pemasukan' ? 'default' : 'outline'} 
                    className={type === 'pemasukan' ? 'bg-emerald-600 hover:bg-emerald-700' : 'border-white/5'}
                    onClick={() => setType('pemasukan')}
                  >
                    Pemasukan
                  </Button>
                  <Button 
                    type="button" 
                    variant={type === 'pengeluaran' ? 'default' : 'outline'} 
                    className={type === 'pengeluaran' ? 'bg-rose-600 hover:bg-rose-700' : 'border-white/5'}
                    onClick={() => setType('pengeluaran')}
                  >
                    Pengeluaran
                  </Button>
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="nominal">Nominal (IDR)</Label>
                <Input 
                  id="nominal" 
                  type="number" 
                  placeholder="0" 
                  value={nominal} 
                  onChange={(e) => setNominal(e.target.value)} 
                  required 
                  className="bg-background border-white/10"
                />
              </div>

              <div className="space-y-2">
                <Label>Kategori</Label>
                <Select onValueChange={setCategory} value={category}>
                  <SelectTrigger className="bg-background border-white/10">
                    <SelectValue placeholder="Pilih Kategori" />
                  </SelectTrigger>
                  <SelectContent className="bg-card border-white/10 text-white">
                    {CATEGORIES.map(cat => (
                      <SelectItem key={cat} value={cat}>{cat}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label htmlFor="date">Tanggal</Label>
                <Input 
                  id="date" 
                  type="date" 
                  value={date} 
                  onChange={(e) => setDate(e.target.value)} 
                  required 
                  className="bg-background border-white/10"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="note">Catatan (Opsional)</Label>
                <Input 
                  id="note" 
                  placeholder="Beli kopi, Gaji bulanan, dll" 
                  value={note} 
                  onChange={(e) => setNote(e.target.value)} 
                  className="bg-background border-white/10"
                />
              </div>

              <Button type="submit" className="w-full bg-primary" disabled={isSubmitting}>
                {isSubmitting ? <Loader2 className="animate-spin" /> : "Simpan Transaksi"}
              </Button>
            </form>
          </CardContent>
        </Card>
      </div>

      <div className="lg:col-span-2 space-y-6">
        <div className="flex items-center justify-between">
          <h2 className="text-2xl font-headline font-bold flex items-center gap-2">
            <History className="w-6 h-6 text-accent" />
            Riwayat Transaksi
          </h2>
          <span className="text-sm text-muted-foreground">{transactions.length} Transaksi</span>
        </div>

        <div className="space-y-3">
          {isInitialLoading ? (
            <div className="flex flex-col items-center justify-center py-20 gap-4">
              <Loader2 className="w-10 h-10 animate-spin text-primary" />
              <p className="text-muted-foreground">Menghubungkan ke database...</p>
            </div>
          ) : transactions.length > 0 ? (
            transactions.map((tx) => (
              <Card key={tx.id} className="bg-card border-white/5 hover:border-white/10 transition-colors animate-in fade-in slide-in-from-right-2 duration-300">
                <CardContent className="p-4 flex items-center justify-between">
                  <div className="flex items-center gap-4">
                    <div className={`p-3 rounded-xl ${tx.type === 'pemasukan' ? 'bg-emerald-500/10 text-emerald-500' : 'bg-rose-500/10 text-rose-500'}`}>
                      {tx.type === 'pemasukan' ? <ArrowDownCircle className="w-6 h-6" /> : <ArrowUpCircle className="w-6 h-6" />}
                    </div>
                    <div>
                      <h4 className="font-bold">{tx.category}</h4>
                      <div className="flex items-center gap-2 text-xs text-muted-foreground">
                        <CalendarIcon className="w-3 h-3" />
                        {format(new Date(tx.date), 'dd MMMM yyyy', { locale: id })}
                        {tx.note && <span className="text-white/30">•</span>}
                        {tx.note && <span className="italic">{tx.note}</span>}
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center gap-4">
                    <span className={`font-bold font-headline ${tx.type === 'pemasukan' ? 'text-emerald-500' : 'text-rose-500'}`}>
                      {tx.type === 'pemasukan' ? '+' : '-'} {formatIDR(tx.nominal)}
                    </span>
                    <Button 
                      variant="ghost" 
                      size="icon" 
                      className="text-muted-foreground hover:text-rose-500 hover:bg-rose-500/10"
                      onClick={() => handleDelete(tx.id)}
                    >
                      <Trash2 className="w-4 h-4" />
                    </Button>
                  </div>
                </CardContent>
              </Card>
            ))
          ) : (
            <div className="text-center py-20 bg-card rounded-2xl border border-dashed border-white/10">
              <History className="w-12 h-12 text-muted-foreground mx-auto mb-4 opacity-20" />
              <p className="text-muted-foreground">Belum ada riwayat transaksi.</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
