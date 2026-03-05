
"use client";

import { useEffect, useState } from 'react';
import { collection, getDocs, query, orderBy, deleteDoc, doc } from 'firebase/firestore';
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
      // Fetch users to map IDs to names
      const userSnapshot = await getDocs(collection(db, 'users'));
      const userMap: Record<string, string> = {};
      userSnapshot.docs.forEach(doc => {
        const data = doc.data();
        userMap[doc.id] = data.name || 'Unknown User';
      });

      // Fetch all transactions
      const txSnapshot = await getDocs(collection(db, 'transactions'));
      const txData = txSnapshot.docs.map(doc => {
        const data = doc.data();
        return {
          id: doc.id,
          ...data,
          userName: userMap[data.userId] || 'Deleted User'
        } as Transaction;
      });

      // Sort by date descending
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
          <h1 className="text-3xl font-headline font-bold flex items-center gap-3">
            <ArrowLeftRight className="text-primary w-8 h-8" />
            Semua Transaksi
          </h1>
          <p className="text-muted-foreground mt-1">Daftar seluruh riwayat keuangan user MoneyMate.</p>
        </div>
        <div className="relative w-full md:w-72">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <Input 
            placeholder="Cari user, kategori, catatan..." 
            className="pl-10 bg-card border-white/5"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
      </div>

      <Card className="bg-card border-white/5">
        <CardHeader className="flex flex-row items-center justify-between">
          <CardTitle>Log Transaksi Global</CardTitle>
          <Button variant="outline" size="sm" onClick={fetchData} disabled={isLoading}>
            {isLoading ? <Loader2 className="animate-spin mr-2" /> : null}
            Refresh
          </Button>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <div className="flex flex-col items-center justify-center py-20 gap-4">
              <Loader2 className="w-10 h-10 animate-spin text-primary" />
              <p className="text-muted-foreground">Memuat data transaksi...</p>
            </div>
          ) : (
            <Table>
              <TableHeader>
                <TableRow className="border-white/5">
                  <TableHead>User</TableHead>
                  <TableHead>Kategori</TableHead>
                  <TableHead>Tipe</TableHead>
                  <TableHead>Nominal</TableHead>
                  <TableHead>Tanggal</TableHead>
                  <TableHead className="text-right">Aksi</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredTransactions.map((tx) => (
                  <TableRow key={tx.id} className="border-white/5 hover:bg-white/5 transition-colors">
                    <TableCell>
                      <div className="flex items-center gap-2">
                        <UserIcon className="w-3 h-3 text-muted-foreground" />
                        <span className="font-medium truncate max-w-[150px]">{tx.userName}</span>
                      </div>
                    </TableCell>
                    <TableCell>
                      <div>
                        <p className="font-medium">{tx.category}</p>
                        {tx.note && <p className="text-[10px] text-muted-foreground truncate max-w-[120px]">{tx.note}</p>}
                      </div>
                    </TableCell>
                    <TableCell>
                      <Badge variant={tx.type === 'pemasukan' ? 'default' : 'destructive'} className={tx.type === 'pemasukan' ? 'bg-emerald-500/10 text-emerald-500 hover:bg-emerald-500/20' : 'bg-rose-500/10 text-rose-500 hover:bg-rose-500/20'}>
                        {tx.type === 'pemasukan' ? (
                          <ArrowDownCircle className="w-3 h-3 mr-1" />
                        ) : (
                          <ArrowUpCircle className="w-3 h-3 mr-1" />
                        )}
                        {tx.type}
                      </Badge>
                    </TableCell>
                    <TableCell className="font-mono font-bold">
                      <span className={tx.type === 'pemasukan' ? 'text-emerald-500' : 'text-rose-500'}>
                        {tx.type === 'pemasukan' ? '+' : '-'} {formatIDR(tx.nominal)}
                      </span>
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center gap-2 text-xs text-muted-foreground">
                        <Calendar className="w-3 h-3" />
                        {format(new Date(tx.date), 'dd/MM/yy', { locale: id })}
                      </div>
                    </TableCell>
                    <TableCell className="text-right">
                      <Button 
                        variant="ghost" 
                        size="icon" 
                        className="text-muted-foreground hover:text-rose-500"
                        onClick={() => handleDelete(tx.id)}
                      >
                        <Trash2 className="w-4 h-4" />
                      </Button>
                    </TableCell>
                  </TableRow>
                ))}
                {filteredTransactions.length === 0 && (
                  <TableRow>
                    <TableCell colSpan={6} className="text-center py-10 text-muted-foreground">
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
