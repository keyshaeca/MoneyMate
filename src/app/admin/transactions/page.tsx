"use client";

import { useEffect, useState } from 'react';
import { collection, getDocs, deleteDoc, doc } from 'firebase/firestore';
import { db } from '@/lib/firebase';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { useToast } from '@/hooks/use-toast';
import { 
  ArrowUpCircle, 
  ArrowDownCircle, 
  Trash2, 
  User as UserIcon, 
  Calendar, 
  Loader2,
  Search,
  ArrowLeftRight
} from 'lucide-react';
import { formatIDR } from '@/lib/format-currency';
import { format } from 'date-fns';
import { id } from 'date-fns/locale';
import { Input } from '@/components/ui/input';

interface Transaction {
  id: string;
  userId: string;
  userName?: string;
  type: 'pemasukan' | 'pengeluaran';
  nominal: number;
  category: string;
  date: string;
  note?: string;
}

export default function AdminTransactions() {
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const { toast } = useToast();

  const fetchData = async () => {
    setIsLoading(true);
    try {
      const userSnapshot = await getDocs(collection(db, 'users'));
      const userMap: Record<string, string> = {};
      userSnapshot.docs.forEach(doc => {
        const data = doc.data();
        userMap[doc.id] = data.name || 'Unknown User';
      });

      const txSnapshot = await getDocs(collection(db, 'transactions'));
      const txData = txSnapshot.docs.map(doc => {
        const data = doc.data();
        return {
          id: doc.id,
          ...data,
          userName: userMap[data.userId] || 'Deleted User'
        } as Transaction;
      });

      setTransactions(txData.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()));
    } catch (error) {
      toast({ variant: "destructive", title: "Error", description: "Gagal memuat data transaksi global." });
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleDelete = async (id: string) => {
    if (confirm("Hapus transaksi ini secara permanen?")) {
      try {
        await deleteDoc(doc(db, 'transactions', id));
        setTransactions(prev => prev.filter(t => t.id !== id));
        toast({ title: "Berhasil", description: "Transaksi telah dihapus." });
      } catch (error) {
        toast({ variant: "destructive", title: "Error", description: "Gagal menghapus transaksi." });
      }
    }
  };

  const filteredTransactions = transactions.filter(t => 
    t.userName?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    t.category.toLowerCase().includes(searchTerm.toLowerCase()) ||
    t.note?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-headline font-bold flex items-center gap-3 text-slate-800">
            <ArrowLeftRight className="text-primary w-8 h-8" />
            Semua Transaksi
          </h1>
          <p className="text-slate-500 mt-1 font-medium">Daftar seluruh riwayat keuangan user MoneyMate.</p>
        </div>
        <div className="relative w-full md:w-72">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
          <Input 
            placeholder="Cari user, kategori..." 
            className="pl-10 bg-white border-slate-200 focus:ring-primary/20"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
      </div>

      <Card className="bg-white border-slate-100 shadow-sm">
        <CardHeader className="flex flex-row items-center justify-between">
          <CardTitle className="text-slate-800">Log Transaksi Global</CardTitle>
          <Button variant="outline" size="sm" onClick={fetchData} disabled={isLoading} className="border-slate-200">
            {isLoading ? <Loader2 className="animate-spin mr-2 h-4 w-4" /> : null}
            Refresh
          </Button>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <div className="flex flex-col items-center justify-center py-20 gap-4">
              <Loader2 className="w-10 h-10 animate-spin text-primary" />
              <p className="text-slate-400 font-bold">Memuat data transaksi...</p>
            </div>
          ) : (
            <Table>
              <TableHeader>
                <TableRow className="border-slate-100">
                  <TableHead className="font-bold text-slate-600">User</TableHead>
                  <TableHead className="font-bold text-slate-600">Kategori</TableHead>
                  <TableHead className="font-bold text-slate-600">Tipe</TableHead>
                  <TableHead className="font-bold text-slate-600">Nominal</TableHead>
                  <TableHead className="font-bold text-slate-600">Tanggal</TableHead>
                  <TableHead className="text-right font-bold text-slate-600">Aksi</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredTransactions.map((tx) => (
                  <TableRow key={tx.id} className="border-slate-100 hover:bg-primary/5 transition-colors">
                    <TableCell>
                      <div className="flex items-center gap-2">
                        <UserIcon className="w-3 h-3 text-slate-400" />
                        <span className="font-bold text-slate-700 truncate max-w-[150px]">{tx.userName}</span>
                      </div>
                    </TableCell>
                    <TableCell>
                      <div>
                        <p className="font-bold text-slate-700">{tx.category}</p>
                        {tx.note && <p className="text-[10px] text-slate-400 font-medium truncate max-w-[120px]">{tx.note}</p>}
                      </div>
                    </TableCell>
                    <TableCell>
                      <Badge variant={tx.type === 'pemasukan' ? 'default' : 'destructive'} className={tx.type === 'pemasukan' ? 'bg-secondary/20 text-secondary-foreground hover:bg-secondary/30' : 'bg-destructive/20 text-destructive-foreground hover:bg-destructive/30'}>
                        {tx.type === 'pemasukan' ? (
                          <ArrowDownCircle className="w-3 h-3 mr-1" />
                        ) : (
                          <ArrowUpCircle className="w-3 h-3 mr-1" />
                        )}
                        <span className="capitalize">{tx.type}</span>
                      </Badge>
                    </TableCell>
                    <TableCell className="font-mono font-bold">
                      <span className={tx.type === 'pemasukan' ? 'text-secondary-foreground' : 'text-destructive-foreground'}>
                        {tx.type === 'pemasukan' ? '+' : '-'} {formatIDR(tx.nominal)}
                      </span>
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center gap-2 text-xs text-slate-500 font-bold">
                        <Calendar className="w-3 h-3" />
                        {format(new Date(tx.date), 'dd/MM/yy', { locale: id })}
                      </div>
                    </TableCell>
                    <TableCell className="text-right">
                      <Button 
                        variant="ghost" 
                        size="icon" 
                        className="text-slate-400 hover:text-destructive hover:bg-destructive/10"
                        onClick={() => handleDelete(tx.id)}
                      >
                        <Trash2 className="w-4 h-4" />
                      </Button>
                    </TableCell>
                  </TableRow>
                ))}
                {filteredTransactions.length === 0 && (
                  <TableRow>
                    <TableCell colSpan={6} className="text-center py-10 text-slate-400 font-medium italic">
                      Tidak ada transaksi ditemukan.
                    </TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
