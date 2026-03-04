
"use client";

import { useEffect, useState } from 'react';
import { collection, query, where, onSnapshot } from 'firebase/firestore';
import { db } from '@/lib/firebase';
import { useAuth } from '@/lib/auth-context';
import { formatIDR } from '@/lib/format-currency';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { TrendingUp, TrendingDown, Wallet, ArrowUpRight, ArrowDownLeft } from 'lucide-react';
import { ChartContainer, ChartTooltip, ChartTooltipContent } from '@/components/ui/chart';
import { Bar, BarChart, XAxis, YAxis, ResponsiveContainer } from 'recharts';

export default function DashboardPage() {
  const { user } = useAuth();
  const [stats, setStats] = useState({ balance: 0, income: 0, expense: 0 });
  const [chartData, setChartData] = useState<any[]>([]);

  useEffect(() => {
    if (!user) return;

    const q = query(collection(db, 'transactions'), where('userId', '==', user.uid));
    
    const unsubscribe = onSnapshot(q, (snapshot) => {
      let income = 0;
      let expense = 0;
      const transactions = snapshot.docs.map(doc => doc.data());

      transactions.forEach((tx: any) => {
        if (tx.type === 'pemasukan') income += tx.nominal;
        else expense += tx.nominal;
      });

      setStats({
        income,
        expense,
        balance: income - expense
      });

      // Simple category chart processing
      const categories: Record<string, number> = {};
      transactions.forEach((tx: any) => {
        if (tx.type === 'pengeluaran') {
          categories[tx.category] = (categories[tx.category] || 0) + tx.nominal;
        }
      });

      const processedData = Object.entries(categories).map(([name, value]) => ({
        name,
        value
      }));
      setChartData(processedData.sort((a, b) => b.value - a.value).slice(0, 5));
    });

    return unsubscribe;
  }, [user]);

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      <div>
        <h1 className="text-3xl font-headline font-bold">Ringkasan Keuangan</h1>
        <p className="text-muted-foreground mt-1">Pantau perkembangan saldo dan pengeluaran Anda.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <Card className="bg-primary/10 border-primary/20">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">Total Saldo</CardTitle>
            <Wallet className="w-5 h-5 text-primary" />
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold font-headline">{formatIDR(stats.balance)}</div>
            <p className="text-xs text-muted-foreground mt-2">Update terakhir hari ini</p>
          </CardContent>
        </Card>

        <Card className="bg-card">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">Total Pemasukan</CardTitle>
            <div className="p-2 bg-emerald-500/10 rounded-full">
              <ArrowDownLeft className="w-4 h-4 text-emerald-500" />
            </div>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold font-headline text-emerald-500">{formatIDR(stats.income)}</div>
            <p className="text-xs text-muted-foreground mt-2">Bulan ini</p>
          </CardContent>
        </Card>

        <Card className="bg-card">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">Total Pengeluaran</CardTitle>
            <div className="p-2 bg-rose-500/10 rounded-full">
              <ArrowUpRight className="w-4 h-4 text-rose-500" />
            </div>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold font-headline text-rose-500">{formatIDR(stats.expense)}</div>
            <p className="text-xs text-muted-foreground mt-2">Bulan ini</p>
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <Card className="bg-card border-white/5">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <TrendingDown className="w-5 h-5 text-primary" />
              Pengeluaran Terbesar per Kategori
            </CardTitle>
          </CardHeader>
          <CardContent className="h-[300px]">
            {chartData.length > 0 ? (
              <ChartContainer config={{ 
                value: { label: "Nominal", color: "hsl(var(--primary))" }
              }}>
                <BarChart data={chartData} layout="vertical" margin={{ left: 20 }}>
                  <XAxis type="number" hide />
                  <YAxis 
                    dataKey="name" 
                    type="category" 
                    tick={{ fill: 'hsl(var(--muted-foreground))', fontSize: 12 }}
                    width={100}
                  />
                  <ChartTooltip content={<ChartTooltipContent />} />
                  <Bar dataKey="value" fill="var(--color-value)" radius={[0, 4, 4, 0]} />
                </BarChart>
              </ChartContainer>
            ) : (
              <div className="flex items-center justify-center h-full text-muted-foreground">
                Belum ada data pengeluaran.
              </div>
            )}
          </CardContent>
        </Card>

        <Card className="bg-card border-white/5">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <TrendingUp className="w-5 h-5 text-accent" />
              Tips Cepat Finansial
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="p-4 bg-background rounded-lg border border-white/5">
              <h4 className="font-bold text-accent mb-1">Aturan 50/30/20</h4>
              <p className="text-sm text-muted-foreground">Alokasikan 50% untuk kebutuhan, 30% keinginan, dan 20% tabungan atau investasi.</p>
            </div>
            <div className="p-4 bg-background rounded-lg border border-white/5">
              <h4 className="font-bold text-accent mb-1">Dana Darurat First</h4>
              <p className="text-sm text-muted-foreground">Pastikan Anda memiliki setidaknya 3-6 kali pengeluaran bulanan sebagai dana darurat.</p>
            </div>
            <div className="p-4 bg-background rounded-lg border border-white/5">
              <h4 className="font-bold text-accent mb-1">Cek Transaksi Harian</h4>
              <p className="text-sm text-muted-foreground">Mencatat segera setelah bertransaksi membantu akurasi pencatatan keuangan Anda.</p>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
