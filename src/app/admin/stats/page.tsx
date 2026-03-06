"use client";

import { useState, useEffect, useMemo } from 'react';
import { collection, getDocs } from 'firebase/firestore';
import { db } from '@/lib/firebase';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { ChartContainer, ChartTooltip, ChartTooltipContent, ChartLegend, ChartLegendContent } from '@/components/ui/chart';
import { Bar, BarChart, XAxis, YAxis, CartesianGrid, ResponsiveContainer } from 'recharts';
import { BarChart3, TrendingUp, TrendingDown, Loader2, Users } from 'lucide-react';
import { format, startOfYear, endOfYear, eachMonthOfInterval, isSameMonth } from 'date-fns';
import { id } from 'date-fns/locale';
import { formatIDR, formatNumber } from '@/lib/format-currency';

export default function AdminStatsPage() {
  const [transactions, setTransactions] = useState<any[]>([]);
  const [userCount, setUserCount] = useState(0);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      setIsLoading(true);
      try {
        const txSnapshot = await getDocs(collection(db, 'transactions'));
        const txData = txSnapshot.docs.map(doc => doc.data());
        setTransactions(txData);

        const userSnapshot = await getDocs(collection(db, 'users'));
        setUserCount(userSnapshot.size);
      } catch (error) {
        console.error("Failed to fetch admin stats:", error);
      } finally {
        setIsLoading(false);
      }
    };
    fetchData();
  }, []);

  const chartData = useMemo(() => {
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
  }, [transactions]);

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
        <p className="text-slate-400 font-bold">Menyiapkan statistik global...</p>
      </div>
    );
  }

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      <div>
        <h1 className="text-3xl font-headline font-bold flex items-center gap-3 text-slate-800">
          <BarChart3 className="text-primary w-8 h-8" />
          Statistik Global
        </h1>
        <p className="text-slate-500 mt-1 font-medium italic">Performa finansial seluruh pengguna MoneyMate. ✨</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <Card className="bg-primary/10 border-none rounded-[2rem] shadow-sm">
          <CardHeader className="pb-2">
            <CardDescription className="text-primary-foreground font-bold uppercase tracking-widest text-[10px] flex items-center gap-2">
              <Users className="w-3 h-3" /> Total Pengguna
            </CardDescription>
            <CardTitle className="text-3xl font-headline font-bold text-slate-800">
              {userCount} User
            </CardTitle>
          </CardHeader>
        </Card>

        <Card className="bg-secondary/10 border-none rounded-[2rem] shadow-sm">
          <CardHeader className="pb-2">
            <CardDescription className="text-secondary-foreground font-bold uppercase tracking-widest text-[10px] flex items-center gap-2">
              <TrendingUp className="w-3 h-3" /> Akumulasi Pemasukan
            </CardDescription>
            <CardTitle className="text-3xl font-headline font-bold text-slate-800">
              {formatIDR(totals.income)}
            </CardTitle>
          </CardHeader>
        </Card>

        <Card className="bg-destructive/10 border-none rounded-[2rem] shadow-sm">
          <CardHeader className="pb-2">
            <CardDescription className="text-destructive-foreground font-bold uppercase tracking-widest text-[10px] flex items-center gap-2">
              <TrendingDown className="w-3 h-3" /> Akumulasi Pengeluaran
            </CardDescription>
            <CardTitle className="text-3xl font-headline font-bold text-slate-800">
              {formatIDR(totals.expense)}
            </CardTitle>
          </CardHeader>
        </Card>
      </div>

      <Card className="bg-white border-none rounded-[3rem] shadow-xl pastel-shadow overflow-hidden">
        <CardHeader className="border-b border-slate-50 p-8">
          <CardTitle className="text-xl text-slate-800">Aliran Dana Global Tahunan</CardTitle>
          <CardDescription className="font-medium text-slate-400">Total pemasukan vs pengeluaran dari seluruh akun pengguna.</CardDescription>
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
                    tickFormatter={(v) => formatNumber(v)}
                    tick={{ fill: 'hsl(var(--muted-foreground))', fontSize: 12 }}
                  />
                  <ChartTooltip content={<ChartTooltipContent formatter={(v) => formatIDR(Number(v))} />} />
                  <ChartLegend content={<ChartLegendContent />} />
                  <Bar dataKey="income" fill="var(--color-income)" radius={[6, 6, 0, 0]} barSize={30} />
                  <Bar dataKey="expense" fill="var(--color-expense)" radius={[6, 6, 0, 0]} barSize={30} />
                </BarChart>
              </ResponsiveContainer>
            </ChartContainer>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
