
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
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card';
import { Trash2, PlusCircle, ArrowUpCircle, ArrowDownCircle, History, Calendar as CalendarIcon, Loader2, Download } from 'lucide-react';
import { format } from 'date-fns';
import { id } from 'date-fns/locale';
import { cn } from '@/lib/utils';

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
    });

    return () => unsubscribe();
  }, [user]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;
    if (!category) {
      toast({ variant: "destructive", title: "Error", description: "Silakan pilih kategori." });
      return;
    }

    setIsSubmitting(true);
    try {
      await addDoc(collection(db, 'transactions'), {
        userId: user.uid,
        type,
        nominal: parseNumber(nominal),
        category,
        date,
        note,
        createdAt: new Date().toISOString()
      });

      toast({ title: "Berhasil!", description: "Transaksi telah dicatat." });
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

  const handleExportCSV = () => {
    if (transactions.length === 0) {
      toast({ variant: "destructive", title: "Gagal", description: "Tidak ada data untuk diekspor." });
      return;
    }

    const headers = ["Tanggal", "Tipe", "Kategori", "Nominal", "Catatan"];
    const rows = transactions.map(tx => [
      format(new Date(tx.date), 'yyyy-MM-dd'),
      tx.type,
      tx.category,
      tx.nominal,
      tx.note || ""
    ]);

    const csvContent = [
      headers.join(","),
      ...rows.map(row => row.map(cell => `"${String(cell).replace(/"/g, '""')}"`).join(","))
    ].join("\n");

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.setAttribute("href", url);
    link.setAttribute("download", `transaksi-moneymate-${format(new Date(), 'yyyy-MM-dd')}.csv`);
    link.style.visibility = 'hidden';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    
    toast({ title: "Berhasil", description: "Data transaksi telah diekspor ke CSV." });
  };

  const handleNominalChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const formattedValue = formatNumber(e.target.value);
    setNominal(formattedValue);
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
      <div className="lg:col-span-1">
        <Card className="bg-white border sticky top-24">
          <CardHeader>
            <CardTitle className="text-lg font-bold flex items-center gap-2">
              <PlusCircle className="w-5 h-5 text-primary-foreground" />
              Tambah Transaksi
            </CardTitle>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="flex gap-2">
                <Button 
                  type="button" 
                  variant={type === 'pemasukan' ? 'default' : 'outline'} 
                  className={cn("flex-1", type === 'pemasukan' && "bg-secondary text-secondary-foreground")}
                  onClick={() => setType('pemasukan')}
                >
                  Pemasukan
                </Button>
                <Button 
                  type="button" 
                  variant={type === 'pengeluaran' ? 'default' : 'outline'} 
                  className={cn("flex-1", type === 'pengeluaran' && "bg-destructive text-destructive-foreground")}
                  onClick={() => setType('pengeluaran')}
                >
                  Pengeluaran
                </Button>
              </div>

              <div className="space-y-2">
                <Label htmlFor="nominal">Nominal (IDR)</Label>
                <Input 
                  id="nominal" 
                  type="text" 
                  placeholder="0" 
                  value={nominal} 
                  onChange={handleNominalChange}
                  required 
                />
              </div>

              <div className="space-y-2">
                <Label>Kategori</Label>
                <Select onValueChange={setCategory} value={category}>
                  <SelectTrigger>
                    <SelectValue placeholder="Pilih Kategori" />
                  </SelectTrigger>
                  <SelectContent>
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
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="note">Catatan (Opsional)</Label>
                <Input 
                  id="note" 
                  placeholder="Contoh: Makan siang" 
                  value={note} 
                  onChange={(e) => setNote(e.target.value)} 
                />
              </div>

              <Button type="submit" className="w-full bg-primary hover:bg-primary/90 text-primary-foreground" disabled={isSubmitting}>
                {isSubmitting ? <Loader2 className="animate-spin mr-2 h-4 w-4" /> : null}
                Simpan Transaksi
              </Button>
            </form>
          </CardContent>
        </Card>
      </div>

      <div className="lg:col-span-2 space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-xl font-bold flex items-center gap-2">
            <History className="w-5 h-5 text-muted-foreground" />
            Riwayat Transaksi
          </h2>
          <div className="flex items-center gap-2">
            <Button 
              variant="outline" 
              size="sm" 
              onClick={handleExportCSV} 
              disabled={transactions.length === 0}
              className="h-8 gap-2 rounded-full border-primary/20 hover:bg-primary/5 text-primary-foreground font-bold"
            >
              <Download className="w-4 h-4" />
              Ekspor CSV
            </Button>
            <span className="text-xs font-medium px-3 py-1 bg-muted rounded-full border">{transactions.length} Data</span>
          </div>
        </div>

        <div className="space-y-3">
          {isInitialLoading ? (
            <div className="flex flex-col items-center justify-center py-20 gap-2">
              <Loader2 className="w-8 h-8 animate-spin text-primary" />
              <p className="text-sm text-muted-foreground">Memuat data...</p>
            </div>
          ) : transactions.length > 0 ? (
            transactions.map((tx) => (
              <Card key={tx.id} className="bg-white border hover:shadow-sm transition-shadow">
                <CardContent className="p-4 flex items-center justify-between">
                  <div className="flex items-center gap-4">
                    <div className={cn(
                      "p-2 rounded-full",
                      tx.type === 'pemasukan' ? 'bg-secondary/20 text-secondary-foreground' : 'bg-destructive/20 text-destructive-foreground'
                    )}>
                      {tx.type === 'pemasukan' ? <ArrowDownCircle className="w-5 h-5" /> : <ArrowUpCircle className="w-5 h-5" />}
                    </div>
                    <div>
                      <h4 className="font-bold text-sm">{tx.category}</h4>
                      <div className="flex items-center gap-2 text-[10px] text-muted-foreground">
                        <CalendarIcon className="w-3 h-3" />
                        {format(new Date(tx.date), 'dd MMMM yyyy', { locale: id })}
                        {tx.note && <span>•</span>}
                        {tx.note && <span className="italic">{tx.note}</span>}
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center gap-4">
                    <span className={cn(
                      "font-bold text-sm",
                      tx.type === 'pemasukan' ? 'text-secondary-foreground' : 'text-destructive-foreground'
                    )}>
                      {tx.type === 'pemasukan' ? '+' : '-'} {formatIDR(tx.nominal)}
                    </span>
                    <Button 
                      variant="ghost" 
                      size="icon" 
                      className="text-slate-300 hover:text-destructive h-8 w-8"
                      onClick={() => handleDelete(tx.id)}
                    >
                      <Trash2 className="w-4 h-4" />
                    </Button>
                  </div>
                </CardContent>
              </Card>
            ))
          ) : (
            <div className="text-center py-20 bg-white rounded-lg border-2 border-dashed">
              <p className="text-muted-foreground italic text-sm">Belum ada catatan transaksi.</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
