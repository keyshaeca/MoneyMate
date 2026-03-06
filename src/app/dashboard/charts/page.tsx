"use client";

import { useState, useEffect, useMemo } from 'react';
import { collection, query, where, onSnapshot } from 'firebase/firestore';
import { db } from '@/lib/firebase';
import { useAuth } from '@/lib/auth-context';
import { formatIDR } from '@/lib/format-currency';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { ChartContainer, ChartTooltip, ChartTooltipContent, ChartLegend, ChartLegendContent } from '@/components/ui/chart';
import { Bar, BarChart, XAxis, YAxis, CartesianGrid, ResponsiveContainer } from 'recharts';
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { BarChart3, TrendingUp, TrendingDown, Loader2, Calendar } from 'lucide-react';
import { format, startOfWeek, endOfWeek, eachDayOfInterval, isSameDay, startOfYear, endOfYear, eachMonthOfInterval, isSameMonth } from 'date-fns';
import { id } from 'date-fns/locale';

export default function ChartsPage() {
  const { user } = useAuth();
  const [transactions, setTransactions] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [view, setView] = useState<'weekly' | 'monthly'>('monthly');

  useEffect(() => {
    if (!user) return;

    const q = query(collection(db, 'transactions'), where('userId', '==', user.uid));
    
    const unsubscribe = onSnapshot(q, (snapshot) => {
      const data = snapshot.docs.map(doc => doc.data());
      setTransactions(data);
      setIsInitialLoading(false);
      setIsLoading(false);
    });

    return () => unsubscribe();
  }, [user]);

  const [isInitialLoading, setIsInitialLoading] = useState(true);

  const chartData = useMemo(() => {
    if (view === 'weekly') {
      const start = startOfWeek(new Date(), { weekStartsOn: 1 });
      const end = endOfWeek(new Date(), { weekStartsOn: 1 });
      const days = eachDayOfInterval({ start, end });

      return days.map(day => {
        let income = 0;
        let expense = 0;

        transactions.forEach(tx => {
          const txDate = new Date(tx.date);
          if (isSameDay(txDate, day)) {
            if (tx.type === 'pemasukan') income += tx.nominal;
            else expense += tx.nominal;
          }
        });

        return {
          label: format(day, 'EEE', { locale: id }),
          income,
          expense
        };
      });
    } else {
      const start = startOfYear(new Date());
      const end = endOfYear(new Date());
      const months = eachMonthOfInterval({ start, end });

      return months.map(month => {
        let income = 0;
        let expense = 0;

        transactions.forEach(tx => {
          const txDate = new Date(tx.date);
          if (isSameMonth(txDate, month)) {
            if (tx.type === 'pemasukan') income += tx.nominal;
            else expense += tx.nominal;
          }
        });

        return {
          label: format(month, 'MMM', { locale: id }),
          income,
          expense
        };
      });
    }
  }, [transactions, view]);

  const totals = useMemo(() => {
    return chartData.reduce((acc, curr) => ({
      income: acc.income + curr.income,
      expense: acc.expense + curr.expense
    }), { income: 0, expense: 0 });
  }, [chartData]);

  if (isLoading) {
    return (
      <div className="h-[60vh] flex flex-col items-center justify-center gap-4">
        <Loader2 className="w-10 h-10 animate-spin text-primary" />
        <p className="text-slate-400 font-bold">Menyiapkan grafik...</p>
      </div>
    );
  }

  return (
    <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div>
          <h1 className="text-3xl font-headline font-bold flex items-center gap-3 text-slate-800">
            <BarChart3 className="text-primary w-8 h-8" />
            Grafik Keuangan
          </h1>
          <p className="text-slate-500 mt-1 font-medium italic">Pantau pertumbuhan cuanmu di sini! ✨</p>
        </div>

        <Tabs value={view} onValueChange={(v) => setView(v as any)} className="w-fit">
          <TabsList className="bg-white border p-1 rounded-full shadow-sm">
            <TabsTrigger value="weekly" className="rounded-full px-6 data-[state=active]:bg-primary data-[state=active]:text-primary-foreground font-bold">
              Mingguan
            </TabsTrigger>
            <TabsTrigger value="monthly" className="rounded-full px-6 data-[state=active]:bg-primary data-[state=active]:text-primary-foreground font-bold">
              Bulanan
            </TabsTrigger>
          </TabsList>
        </Tabs>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <Card className="bg-secondary/10 border-none rounded-[2rem] shadow-sm">
          <CardHeader className="pb-2">
            <CardDescription className="text-secondary-foreground font-bold uppercase tracking-widest text-[10px] flex items-center gap-2">
              <TrendingUp className="w-3 h-3" /> Total Pemasukan
            </CardDescription>
            <CardTitle className="text-3xl font-headline font-bold text-slate-800">
              {formatIDR(totals.income)}
            </CardTitle>
          </CardHeader>
        </Card>

        <Card className="bg-destructive/10 border-none rounded-[2rem] shadow-sm">
          <CardHeader className="pb-2">
            <CardDescription className="text-destructive-foreground font-bold uppercase tracking-widest text-[10px] flex items-center gap-2">
              <TrendingDown className="w-3 h-3" /> Total Pengeluaran
            </CardDescription>
            <CardTitle className="text-3xl font-headline font-bold text-slate-800">
              {formatIDR(totals.expense)}
            </CardTitle>
          </CardHeader>
        </Card>
      </div>

      <Card className="bg-white border-none rounded-[3rem] shadow-xl pastel-shadow overflow-hidden">
        <CardHeader className="border-b border-slate-50 p-8">
          <div className="flex items-center gap-3 mb-2">
            <Calendar className="text-primary w-5 h-5" />
            <CardTitle className="text-xl text-slate-800">Laporan Visual {view === 'weekly' ? 'Mingguan' : 'Bulanan'}</CardTitle>
          </div>
          <CardDescription className="font-medium text-slate-400">Perbandingan antara uang masuk dan uang keluar.</CardDescription>
        </CardHeader>
        <CardContent className="p-8">
          <div className="h-[400px] w-full">
            <ChartContainer config={{
              income: { label: "Pemasukan", color: "hsl(var(--secondary))" },
              expense: { label: "Pengeluaran", color: "hsl(var(--destructive))" }
            }}>
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={chartData} margin={{ top: 20, right: 30, left: 20, bottom: 5 }}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="hsl(var(--muted))" />
                  <XAxis 
                    dataKey="label" 
                    axisLine={false} 
                    tickLine={false} 
                    tick={{ fill: 'hsl(var(--muted-foreground))', fontSize: 12, fontWeight: 600 }}
                  />
                  <YAxis 
                    axisLine={false} 
                    tickLine={false} 
                    tickFormatter={(v) => `Rp${v/1000}k`}
                    tick={{ fill: 'hsl(var(--muted-foreground))', fontSize: 12 }}
                  />
                  <ChartTooltip content={<ChartTooltipContent />} />
                  <ChartLegend content={<ChartLegendContent />} />
                  <Bar 
                    dataKey="income" 
                    fill="var(--color-income)" 
                    radius={[6, 6, 0, 0]} 
                    barSize={30}
                  />
                  <Bar 
                    dataKey="expense" 
                    fill="var(--color-expense)" 
                    radius={[6, 6, 0, 0]} 
                    barSize={30}
                  />
                </BarChart>
              </ResponsiveContainer>
            </ChartContainer>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
