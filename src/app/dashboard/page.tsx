"use client";

import { useEffect, useState } from 'react';
import { collection, query, where, onSnapshot } from 'firebase/firestore';
import { db } from '@/lib/firebase';
import { useAuth } from '@/lib/auth-context';
import { formatIDR } from '@/lib/format-currency';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { TrendingUp, TrendingDown, Wallet, ArrowUpRight, ArrowDownLeft, Sparkles } from 'lucide-react';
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
    <div className="space-y-8 animate-in fade-in duration-700">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-headline font-bold text-slate-800">Ringkasan Kamu</h1>
          <p className="text-slate-500 mt-1">Cek kondisi dompetmu hari ini ✨</p>
        </div>
        <div className="bg-accent/50 p-4 rounded-[2rem] border-2 border-white shadow-sm flex items-center gap-3">
          <Sparkles className="w-5 h-5 text-accent-foreground" />
          <span className="text-xs font-bold text-accent-foreground uppercase tracking-wider">MoneyMate Pro</span>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <Card className="bg-primary/20 border-none shadow-none rounded-[2.5rem] p-4 pastel-shadow overflow-hidden relative">
          <div className="absolute top-[-20px] right-[-20px] w-32 h-32 bg-primary/30 rounded-full blur-3xl" />
          <CardHeader className="flex flex-row items-center justify-between pb-2 relative">
            <CardTitle className="text-sm font-bold text-primary-foreground/70 uppercase tracking-widest">Total Saldo</CardTitle>
            <Wallet className="w-6 h-6 text-primary-foreground" />
          </CardHeader>
          <CardContent className="relative">
            <div className="text-3xl font-bold font-headline text-primary-foreground">{formatIDR(stats.balance)}</div>
            <p className="text-xs text-primary-foreground/60 mt-2 font-medium">Yeay! Terus bertumbuh ya!</p>
          </CardContent>
        </Card>

        <Card className="bg-secondary/40 border-none shadow-none rounded-[2.5rem] p-4 pastel-shadow">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-bold text-secondary-foreground/70 uppercase tracking-widest">Pemasukan</CardTitle>
            <div className="p-2 bg-white/50 rounded-full">
              <ArrowDownLeft className="w-5 h-5 text-secondary-foreground" />
            </div>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold font-headline text-secondary-foreground">{formatIDR(stats.income)}</div>
            <p className="text-xs text-secondary-foreground/60 mt-2 font-medium">Bulan ini</p>
          </CardContent>
        </Card>

        <Card className="bg-destructive/60 border-none shadow-none rounded-[2.5rem] p-4 pastel-shadow">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-bold text-destructive-foreground/70 uppercase tracking-widest">Pengeluaran</CardTitle>
            <div className="p-2 bg-white/50 rounded-full">
              <ArrowUpRight className="w-5 h-5 text-destructive-foreground" />
            </div>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold font-headline text-destructive-foreground">{formatIDR(stats.expense)}</div>
            <p className="text-xs text-destructive-foreground/60 mt-2 font-medium">Hemat-hemat ya!</p>
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <Card className="bg-white border-2 border-primary/5 rounded-[2.5rem] p-6 pastel-shadow">
          <CardHeader>
            <CardTitle className="flex items-center gap-3 text-slate-800">
              <div className="p-2 bg-muted rounded-2xl">
                <TrendingDown className="w-5 h-5 text-muted-foreground" />
              </div>
              Top Pengeluaran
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
                    tick={{ fill: 'hsl(var(--muted-foreground))', fontSize: 12, fontWeight: 600 }}
                    width={100}
                  />
                  <ChartTooltip content={<ChartTooltipContent />} />
                  <Bar dataKey="value" fill="var(--color-value)" radius={[0, 10, 10, 0]} />
                </BarChart>
              </ChartContainer>
            ) : (
              <div className="flex flex-col items-center justify-center h-full text-slate-400 gap-2">
                <p className="font-medium italic">Belum ada jajan nih!</p>
              </div>
            )}
          </CardContent>
        </Card>

        <Card className="bg-white border-2 border-primary/5 rounded-[2.5rem] p-6 pastel-shadow">
          <CardHeader>
            <CardTitle className="flex items-center gap-3 text-slate-800">
              <div className="p-2 bg-accent rounded-2xl">
                <TrendingUp className="w-5 h-5 text-accent-foreground" />
              </div>
              Tips Ceria Finansial
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {[
              { title: "Aturan 50/30/20", desc: "50% kebutuhan, 30% keinginan, 20% tabungan. Mudah kan?", color: "bg-primary/10 border-primary/20" },
              { title: "Dana Darurat", desc: "Simpan 3-6 kali pengeluaran bulanan buat jaga-jaga ya!", color: "bg-secondary/20 border-secondary/30" },
              { title: "Cek Harian", desc: "Catat setiap jajan biar dompet nggak kaget di akhir bulan.", color: "bg-accent/30 border-accent/40" }
            ].map((tip, i) => (
              <div key={i} className={`p-5 rounded-[1.5rem] border ${tip.color} transition-transform hover:scale-[1.02]`}>
                <h4 className="font-bold text-slate-800 mb-1">{tip.title}</h4>
                <p className="text-sm text-slate-600 leading-relaxed">{tip.desc}</p>
              </div>
            ))}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}