
"use client";

import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Calculator, Landmark, PiggyBank, Percent, ArrowRight } from 'lucide-react';
import { formatIDR, formatNumber, parseNumber } from '@/lib/format-currency';

export default function CalculatorPage() {
  // Loan Calculator State
  const [loanAmount, setLoanAmount] = useState('');
  const [interestRate, setInterestRate] = useState('');
  const [tenure, setTenure] = useState('');
  
  // Savings Goal State
  const [targetAmount, setTargetAmount] = useState('');
  const [currentSavings, setCurrentSavings] = useState('');
  const [savingsRate, setSavingsRate] = useState('');
  const [monthsToGoal, setMonthsToGoal] = useState('');

  // Simple Interest State
  const [principal, setPrincipal] = useState('');
  const [rate, setRate] = useState('');
  const [time, setTime] = useState('');

  // Loan Calculation
  const calculateLoan = () => {
    const P = parseNumber(loanAmount);
    const R = (Number(interestRate) / 100) / 12;
    const N = Number(tenure);
    if (!P || !R || !N) return 0;
    const emi = (P * R * Math.pow(1 + R, N)) / (Math.pow(1 + R, N) - 1);
    return emi;
  };

  // Savings Calculation
  const calculateSavingsContribution = () => {
    const FV = parseNumber(targetAmount);
    const PV = parseNumber(currentSavings);
    const R = (Number(savingsRate) / 100) / 12;
    const N = Number(monthsToGoal);
    if (!FV || !N) return 0;
    if (R === 0) return (FV - PV) / N;
    
    const futureValueOfPV = PV * Math.pow(1 + R, N);
    const amountNeeded = FV - futureValueOfPV;
    const monthlyContribution = amountNeeded / ((Math.pow(1 + R, N) - 1) / R);
    return Math.max(0, monthlyContribution);
  };

  // Simple Interest Calculation
  const calculateSimpleInterest = () => {
    const P = parseNumber(principal);
    const R = Number(rate);
    const T = Number(time);
    const interest = (P * R * T) / 100;
    return { interest, total: P + interest };
  };

  return (
    <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
      <div className="flex flex-col gap-2">
        <h1 className="text-3xl font-headline font-bold flex items-center gap-3 text-slate-800">
          <Calculator className="text-primary w-8 h-8" />
          Kalkulator Finansial
        </h1>
        <p className="text-slate-500 font-medium italic">Rencanakan keuanganmu dengan data yang akurat. ✨</p>
      </div>

      <Tabs defaultValue="loan" className="w-full">
        <TabsList className="bg-white border p-1 rounded-full shadow-sm mb-8 w-full md:w-fit overflow-x-auto h-auto">
          <TabsTrigger value="loan" className="rounded-full px-6 py-2 data-[state=active]:bg-primary data-[state=active]:text-primary-foreground font-bold">
            Cicilan Pinjaman
          </TabsTrigger>
          <TabsTrigger value="savings" className="rounded-full px-6 py-2 data-[state=active]:bg-secondary data-[state=active]:text-secondary-foreground font-bold">
            Target Tabungan
          </TabsTrigger>
          <TabsTrigger value="interest" className="rounded-full px-6 py-2 data-[state=active]:bg-accent data-[state=active]:text-accent-foreground font-bold">
            Bunga Sederhana
          </TabsTrigger>
        </TabsList>

        <TabsContent value="loan">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            <Card className="bg-white border-none shadow-sm rounded-[2rem]">
              <CardHeader>
                <div className="w-12 h-12 bg-primary/20 rounded-2xl flex items-center justify-center mb-2">
                  <Landmark className="text-primary-foreground w-6 h-6" />
                </div>
                <CardTitle>Hitung Cicilan</CardTitle>
                <CardDescription>Berapa angsuran bulanan untuk pinjamanmu?</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <Label>Jumlah Pinjaman (IDR)</Label>
                  <Input type="text" placeholder="10.000.000" value={loanAmount} onChange={(e) => setLoanAmount(formatNumber(e.target.value))} />
                </div>
                <div className="space-y-2">
                  <Label>Suku Bunga Tahunan (%)</Label>
                  <Input type="number" placeholder="12" value={interestRate} onChange={(e) => setInterestRate(e.target.value)} />
                </div>
                <div className="space-y-2">
                  <Label>Tenor (Bulan)</Label>
                  <Input type="number" placeholder="12" value={tenure} onChange={(e) => setTenure(e.target.value)} />
                </div>
              </CardContent>
            </Card>

            <Card className="bg-primary/5 border-none shadow-sm rounded-[2rem] flex flex-col justify-center items-center p-12 text-center">
              <p className="text-[10px] font-bold uppercase tracking-widest text-primary-foreground mb-4">Estimasi Cicilan Bulanan</p>
              <h2 className="text-4xl md:text-5xl font-headline font-bold text-slate-800">
                {formatIDR(calculateLoan())}
              </h2>
              <p className="text-slate-400 mt-4 text-sm font-medium">Total bunga dibayar selama tenor: <br/>
                <span className="text-primary-foreground font-bold">
                  {formatIDR((calculateLoan() * Number(tenure)) - parseNumber(loanAmount))}
                </span>
              </p>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="savings">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            <Card className="bg-white border-none shadow-sm rounded-[2rem]">
              <CardHeader>
                <div className="w-12 h-12 bg-secondary/20 rounded-2xl flex items-center justify-center mb-2">
                  <PiggyBank className="text-secondary-foreground w-6 h-6" />
                </div>
                <CardTitle>Rencana Menabung</CardTitle>
                <CardDescription>Berapa yang harus ditabung tiap bulan?</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <Label>Target Capaian (IDR)</Label>
                  <Input type="text" placeholder="50.000.000" value={targetAmount} onChange={(e) => setTargetAmount(formatNumber(e.target.value))} />
                </div>
                <div className="space-y-2">
                  <Label>Tabungan Saat Ini (IDR)</Label>
                  <Input type="text" placeholder="0" value={currentSavings} onChange={(e) => setCurrentSavings(formatNumber(e.target.value))} />
                </div>
                <div className="space-y-2">
                  <Label>Estimasi Bunga Tabungan /th (%)</Label>
                  <Input type="number" placeholder="4" value={savingsRate} onChange={(e) => setSavingsRate(e.target.value)} />
                </div>
                <div className="space-y-2">
                  <Label>Jangka Waktu (Bulan)</Label>
                  <Input type="number" placeholder="24" value={monthsToGoal} onChange={(e) => setMonthsToGoal(e.target.value)} />
                </div>
              </CardContent>
            </Card>

            <Card className="bg-secondary/10 border-none shadow-sm rounded-[2rem] flex flex-col justify-center items-center p-12 text-center">
              <p className="text-[10px] font-bold uppercase tracking-widest text-secondary-foreground mb-4">Tabungan Per Bulan</p>
              <h2 className="text-4xl md:text-5xl font-headline font-bold text-slate-800">
                {formatIDR(calculateSavingsContribution())}
              </h2>
              <p className="text-slate-400 mt-4 text-sm font-medium italic">Ayo semangat! Sedikit demi sedikit lama-lama jadi bukit. 🚀</p>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="interest">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            <Card className="bg-white border-none shadow-sm rounded-[2rem]">
              <CardHeader>
                <div className="w-12 h-12 bg-accent/20 rounded-2xl flex items-center justify-center mb-2">
                  <Percent className="text-accent-foreground w-6 h-6" />
                </div>
                <CardTitle>Bunga Sederhana</CardTitle>
                <CardDescription>Hitung keuntungan bunga secara cepat.</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <Label>Pokok (IDR)</Label>
                  <Input type="text" placeholder="1.000.000" value={principal} onChange={(e) => setPrincipal(formatNumber(e.target.value))} />
                </div>
                <div className="space-y-2">
                  <Label>Suku Bunga /th (%)</Label>
                  <Input type="number" placeholder="5" value={rate} onChange={(e) => setRate(e.target.value)} />
                </div>
                <div className="space-y-2">
                  <Label>Waktu (Tahun)</Label>
                  <Input type="number" placeholder="1" value={time} onChange={(e) => setTime(e.target.value)} />
                </div>
              </CardContent>
            </Card>

            <Card className="bg-accent/10 border-none shadow-sm rounded-[2rem] flex flex-col justify-center items-center p-12 text-center">
              <div className="space-y-8">
                <div>
                  <p className="text-[10px] font-bold uppercase tracking-widest text-accent-foreground mb-1">Total Bunga</p>
                  <h3 className="text-3xl font-headline font-bold text-slate-800">
                    {formatIDR(calculateSimpleInterest().interest)}
                  </h3>
                </div>
                <div className="w-full h-px bg-accent/20" />
                <div>
                  <p className="text-[10px] font-bold uppercase tracking-widest text-accent-foreground mb-1">Total Akhir</p>
                  <h2 className="text-4xl md:text-5xl font-headline font-bold text-slate-800">
                    {formatIDR(calculateSimpleInterest().total)}
                  </h2>
                </div>
              </div>
            </Card>
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}
