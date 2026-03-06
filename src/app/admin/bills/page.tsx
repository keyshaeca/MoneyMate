"use client";

import { useEffect, useState } from 'react';
import { collection, getDocs } from 'firebase/firestore';
import { db } from '@/lib/firebase';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { useToast } from '@/hooks/use-toast';
import { 
  BellRing, 
  User as UserIcon, 
  Calendar, 
  Loader2,
  Clock,
  AlertTriangle,
  Search
} from 'lucide-react';
import { formatIDR } from '@/lib/format-currency';
import { format, parseISO, differenceInDays } from 'date-fns';
import { id } from 'date-fns/locale';
import { Input } from '@/components/ui/input';

interface Bill {
  id: string;
  userId: string;
  userName?: string;
  name: string;
  amount: number;
  dueDate: string;
}

export default function AdminBillsPage() {
  const [bills, setBills] = useState<Bill[]>([]);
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

      const billSnapshot = await getDocs(collection(db, 'bill_reminders'));
      const billData = billSnapshot.docs.map(doc => {
        const data = doc.data();
        return {
          id: doc.id,
          ...data,
          userName: userMap[data.userId] || 'Deleted User'
        } as Bill;
      });

      setBills(billData.sort((a, b) => new Date(a.dueDate).getTime() - new Date(b.dueDate).getTime()));
    } catch (error) {
      toast({ variant: "destructive", title: "Error", description: "Gagal memuat data tagihan global." });
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const getStatusBadge = (date: string) => {
    const daysUntil = differenceInDays(parseISO(date), new Date());
    if (daysUntil < 0) return <Badge variant="destructive" className="bg-destructive/20 text-destructive-foreground">Terlambat</Badge>;
    if (daysUntil <= 3) return <Badge variant="outline" className="bg-amber-100 text-amber-600 border-amber-200">Segera</Badge>;
    return <Badge variant="outline" className="bg-emerald-50 text-emerald-600 border-emerald-100">Aman</Badge>;
  };

  const filteredBills = bills.filter(b => 
    b.userName?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    b.name.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-headline font-bold flex items-center gap-3 text-slate-800">
            <BellRing className="text-primary w-8 h-8" />
            Semua Tagihan
          </h1>
          <p className="text-slate-500 mt-1 font-medium italic">Monitor seluruh kewajiban pembayaran pengguna. ✨</p>
        </div>
        <div className="relative w-full md:w-72">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
          <Input 
            placeholder="Cari user atau tagihan..." 
            className="pl-10 bg-white border-slate-200 focus:ring-primary/20"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
      </div>

      <Card className="bg-white border-slate-100 shadow-sm">
        <CardHeader className="flex flex-row items-center justify-between">
          <CardTitle className="text-slate-800 text-lg">Log Tagihan Seluruh User</CardTitle>
          <Button variant="outline" size="sm" onClick={fetchData} disabled={isLoading} className="border-slate-200">
            {isLoading ? <Loader2 className="animate-spin mr-2 h-4 w-4" /> : null}
            Refresh
          </Button>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <div className="flex flex-col items-center justify-center py-20 gap-4">
              <Loader2 className="w-10 h-10 animate-spin text-primary" />
              <p className="text-slate-400 font-bold">Memuat log tagihan...</p>
            </div>
          ) : (
            <Table>
              <TableHeader>
                <TableRow className="border-slate-100">
                  <TableHead className="font-bold text-slate-600">Pengguna</TableHead>
                  <TableHead className="font-bold text-slate-600">Nama Tagihan</TableHead>
                  <TableHead className="font-bold text-slate-600">Nominal</TableHead>
                  <TableHead className="font-bold text-slate-600">Jatuh Tempo</TableHead>
                  <TableHead className="text-center font-bold text-slate-600">Status</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredBills.map((bill) => (
                  <TableRow key={bill.id} className="border-slate-100 hover:bg-primary/5 transition-colors">
                    <TableCell>
                      <div className="flex items-center gap-2">
                        <UserIcon className="w-3 h-3 text-slate-400" />
                        <span className="font-bold text-slate-700 truncate max-w-[150px]">{bill.userName}</span>
                      </div>
                    </TableCell>
                    <TableCell className="font-bold text-slate-700">{bill.name}</TableCell>
                    <TableCell className="font-mono font-bold text-slate-800">
                      {formatIDR(bill.amount)}
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center gap-2 text-xs text-slate-500 font-bold">
                        <Calendar className="w-3 h-3" />
                        {format(parseISO(bill.dueDate), 'dd MMMM yyyy', { locale: id })}
                      </div>
                    </TableCell>
                    <TableCell className="text-center">
                      {getStatusBadge(bill.dueDate)}
                    </TableCell>
                  </TableRow>
                ))}
                {filteredBills.length === 0 && (
                  <TableRow>
                    <TableCell colSpan={5} className="text-center py-10 text-slate-400 font-medium italic">
                      Tidak ada tagihan ditemukan.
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
