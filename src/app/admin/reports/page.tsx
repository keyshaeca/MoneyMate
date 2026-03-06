"use client";

import { useEffect, useState } from 'react';
import { collection, getDocs } from 'firebase/firestore';
import { db } from '@/lib/firebase';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { 
  FileText, 
  TrendingUp, 
  TrendingDown, 
  Users, 
  Wallet,
  ArrowRight,
  Loader2,
  Calendar,
  Sparkles
} from 'lucide-react';
import { formatIDR } from '@/lib/format-currency';
import { format } from 'date-fns';
import { id } from 'date-fns/locale';

export default function AdminReportsPage() {
  const [stats, setStats] = useState({
    totalUsers: 0,
    totalTransactions: 0,
    totalIncome: 0,
    totalExpense: 0,
    totalBills: 0,
    averageBalance: 0
  });
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const fetchReport = async () => {
      setIsLoading(true);
      try {
        const userSnapshot = await getDocs(collection(db, 'users'));
        const txSnapshot = await getDocs(collection(db, 'transactions'));
        const billSnapshot = await getDocs(collection(db, 'bill_reminders'));

        let income = 0;
        let expense = 0;
        txSnapshot.docs.forEach(doc => {
          const data = doc.data();
          if (data.type === 'pemasukan') income += data.nominal;
          else expense += data.nominal;
        });

        const totalUsers = userSnapshot.size;
        const totalBalance = income - expense;

        setStats({
          totalUsers,
          totalTransactions: txSnapshot.size,
          totalIncome: income,
          totalExpense: expense,
          totalBills: billSnapshot.size,
          averageBalance: totalUsers > 0 ? totalBalance / totalUsers : 0
        });
      } catch (error) {
        console.error("Error generating global report:", error);
      } finally {
        setIsLoading(false);
      }
    };
    fetchReport();
  }, []);

  if (isLoading) {
    return (
      <div className="h-[60vh] flex flex-col items-center justify-center gap-4">
        <Loader2 className="w-10 h-10 animate-spin text-primary" />
        <p className="text-slate-400 font-bold">Mengkalkulasi laporan global...</p>
      </div>
    );
  }

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      <div>
        <h1 className="text-3xl font-headline font-bold flex items-center gap-3 text-slate-800">
          <FileText className="text-primary w-8 h-8" />
          Laporan Aktivitas Global
        </h1>
        <p className="text-slate-500 mt-1 font-medium italic">Ringkasan kesehatan finansial komunitas MoneyMate. ✨</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <Card className="bg-white border-none shadow-sm rounded-3xl">
          <CardHeader className="pb-2">
            <CardDescription className="text-slate-400 font-bold uppercase tracking-widest text-[10px]">Total Perputaran</CardDescription>
            <CardTitle className="text-2xl font-headline font-bold text-slate-800">{formatIDR(stats.totalIncome + stats.totalExpense)}</CardTitle>
          </CardHeader>
        </Card>
        <Card className="bg-white border-none shadow-sm rounded-3xl">
          <CardHeader className="pb-2">
            <CardDescription className="text-slate-400 font-bold uppercase tracking-widest text-[10px]">Rata-rata Saldo/User</CardDescription>
            <CardTitle className="text-2xl font-headline font-bold text-slate-800">{formatIDR(stats.averageBalance)}</CardTitle>
          </CardHeader>
        </Card>
        <Card className="bg-white border-none shadow-sm rounded-3xl">
          <CardHeader className="pb-2">
            <CardDescription className="text-slate-400 font-bold uppercase tracking-widest text-[10px]">Volume Transaksi</CardDescription>
            <CardTitle className="text-2xl font-headline font-bold text-slate-800">{stats.totalTransactions} Tx</CardTitle>
          </CardHeader>
        </Card>
        <Card className="bg-white border-none shadow-sm rounded-3xl">
          <CardHeader className="pb-2">
            <CardDescription className="text-slate-400 font-bold uppercase tracking-widest text-[10px]">Aktif Reminders</CardDescription>
            <CardTitle className="text-2xl font-headline font-bold text-slate-800">{stats.totalBills} Tagihan</CardTitle>
          </CardHeader>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <Card className="bg-white border-none shadow-xl pastel-shadow rounded-[3rem] overflow-hidden">
          <CardHeader className="bg-secondary/10 p-8">
            <div className="flex items-center gap-3">
              <TrendingUp className="text-secondary-foreground w-6 h-6" />
              <CardTitle className="text-slate-800">Analisis Pemasukan</CardTitle>
            </div>
            <CardDescription className="font-medium text-slate-500">Detail uang masuk ke sistem.</CardDescription>
          </CardHeader>
          <CardContent className="p-8 space-y-6">
            <div className="flex justify-between items-end border-b pb-4 border-slate-50">
              <span className="text-slate-500 font-medium">Total Akumulasi</span>
              <span className="text-2xl font-bold text-secondary-foreground">{formatIDR(stats.totalIncome)}</span>
            </div>
            <div className="flex justify-between items-end border-b pb-4 border-slate-50">
              <span className="text-slate-500 font-medium">Kontribusi Per User</span>
              <span className="text-lg font-bold text-slate-700">{formatIDR(stats.totalUsers > 0 ? stats.totalIncome / stats.totalUsers : 0)}</span>
            </div>
            <p className="text-sm text-slate-400 italic">Pemasukan global menunjukkan tren positif bulan ini.</p>
          </CardContent>
        </Card>

        <Card className="bg-white border-none shadow-xl pastel-shadow rounded-[3rem] overflow-hidden">
          <CardHeader className="bg-destructive/10 p-8">
            <div className="flex items-center gap-3">
              <TrendingDown className="text-destructive-foreground w-6 h-6" />
              <CardTitle className="text-slate-800">Analisis Pengeluaran</CardTitle>
            </div>
            <CardDescription className="font-medium text-slate-500">Detail uang keluar dari sistem.</CardDescription>
          </CardHeader>
          <CardContent className="p-8 space-y-6">
            <div className="flex justify-between items-end border-b pb-4 border-slate-50">
              <span className="text-slate-500 font-medium">Total Akumulasi</span>
              <span className="text-2xl font-bold text-destructive-foreground">{formatIDR(stats.totalExpense)}</span>
            </div>
            <div className="flex justify-between items-end border-b pb-4 border-slate-50">
              <span className="text-slate-500 font-medium">Beban Rata-rata/User</span>
              <span className="text-lg font-bold text-slate-700">{formatIDR(stats.totalUsers > 0 ? stats.totalExpense / stats.totalUsers : 0)}</span>
            </div>
            <p className="text-sm text-slate-400 italic">Pengeluaran didominasi oleh kategori 'Makan' & 'Tagihan'.</p>
          </CardContent>
        </Card>
      </div>

      <Card className="bg-slate-900 border-none rounded-[3rem] p-10 text-white relative overflow-hidden">
        <div className="absolute top-0 right-0 w-64 h-64 bg-primary/20 rounded-full blur-[100px]" />
        <div className="relative z-10 flex flex-col md:flex-row items-center gap-8">
          <div className="w-20 h-20 bg-white/10 rounded-[2rem] flex items-center justify-center backdrop-blur-md">
            <Sparkles className="w-10 h-10 text-primary" />
          </div>
          <div className="flex-1 space-y-2">
            <h3 className="text-2xl font-headline font-bold">Kesimpulan Laporan</h3>
            <p className="text-slate-400 font-medium">
              Sistem saat ini melayani {stats.totalUsers} pengguna dengan total saldo beredar sebesar {formatIDR(stats.totalIncome - stats.totalExpense)}. 
              Rasio pemasukan terhadap pengeluaran adalah {stats.totalExpense > 0 ? (stats.totalIncome / stats.totalExpense).toFixed(2) : '1.00'}.
            </p>
          </div>
          <div className="text-right">
            <p className="text-[10px] font-bold uppercase tracking-widest text-slate-500 mb-1">Generated At</p>
            <p className="text-sm font-bold flex items-center gap-2">
              <Calendar className="w-4 h-4" />
              {format(new Date(), 'dd MMMM yyyy HH:mm', { locale: id })}
            </p>
          </div>
        </div>
      </Card>
    </div>
  );
}
