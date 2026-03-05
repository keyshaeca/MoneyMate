"use client";

import { useEffect, useState } from 'react';
import { collection, query, where, onSnapshot } from 'firebase/firestore';
import { db } from '@/lib/firebase';
import { useAuth } from '@/lib/auth-context';
import { formatIDR } from '@/lib/format-currency';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { TrendingUp, TrendingDown, Wallet, ArrowUpRight, ArrowDownLeft } from 'lucide-react';
import { ChartContainer, ChartTooltip, ChartTooltipContent } from '@/components/ui/chart';
import { Bar, BarChart, XAxis, YAxis } from 'recharts';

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
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold tracking-tight">Dashboard Overview</h1>
        <div className="text-sm text-muted-foreground bg-white px-3 py-1 rounded-full border">
          Update Otomatis
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card className="bg-primary/10 border-primary/20">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">Total Saldo</CardTitle>
            <Wallet className="w-4 h-4 text-primary-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{formatIDR(stats.balance)}</div>
            <p className="text-xs text-muted-foreground mt-1">Kondisi keuangan saat ini</p>
          </CardContent>
        </Card>

        <Card className="bg-secondary/10 border-secondary/20">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">Pemasukan</CardTitle>
            <ArrowDownLeft className="w-4 h-4 text-secondary-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-secondary-foreground">{formatIDR(stats.income)}</div>
            <p className="text-xs text-muted-foreground mt-1">Total pemasukan tercatat</p>
          </CardContent>
        </Card>

        <Card className="bg-destructive/10 border-destructive/20">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">Pengeluaran</CardTitle>
            <ArrowUpRight className="w-4 h-4 text-destructive-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-destructive-foreground">{formatIDR(stats.expense)}</div>
            <p className="text-xs text-muted-foreground mt-1">Total pengeluaran tercatat</p>
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card className="bg-white">
          <CardHeader>
            <CardTitle className="text-lg font-semibold flex items-center gap-2">
              <TrendingDown className="w-5 h-5 text-muted-foreground" />
              Distribusi Pengeluaran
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
              <div className="flex flex-col items-center justify-center h-full text-muted-foreground italic">
                Belum ada data pengeluaran.
              </div>
            )}
          </CardContent>
        </Card>

        <Card className="bg-white">
          <CardHeader>
            <CardTitle className="text-lg font-semibold flex items-center gap-2">
              <TrendingUp className="w-5 h-5 text-accent-foreground" />
              Tips Finansial
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {[
              { title: "Metode 50/30/20", desc: "Alokasikan 50% untuk kebutuhan, 30% keinginan, dan 20% tabungan.", color: "border-primary/30 bg-primary/5" },
              { title: "Dana Darurat", desc: "Usahakan memiliki simpanan minimal 3x pengeluaran bulanan.", color: "border-secondary/30 bg-secondary/5" },
              { title: "Evaluasi Mingguan", desc: "Tinjau pengeluaran setiap akhir pekan agar tetap terkendali.", color: "border-accent/30 bg-accent/5" }
            ].map((tip, i) => (
              <div key={i} className={`p-4 rounded-lg border ${tip.color}`}>
                <h4 className="font-bold text-sm mb-1">{tip.title}</h4>
                <p className="text-xs text-slate-600 leading-relaxed">{tip.desc}</p>
              </div>
            ))}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}