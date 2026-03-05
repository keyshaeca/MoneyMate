"use client";

import { useEffect, useState } from 'react';
import { collection, getDocs } from 'firebase/firestore';
import { db } from '@/lib/firebase';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Users, CreditCard, Activity, Database, ArrowRight } from 'lucide-react';
import Link from 'next/link';

export default function AdminOverview() {
  const [stats, setStats] = useState({ users: 0, transactions: 0 });

  useEffect(() => {
    const fetchStats = async () => {
      const userSnapshot = await getDocs(collection(db, 'users'));
      const txSnapshot = await getDocs(collection(db, 'transactions'));
      setStats({
        users: userSnapshot.size,
        transactions: txSnapshot.size
      });
    };
    fetchStats();
  }, []);

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      <div>
        <h1 className="text-3xl font-headline font-bold text-slate-800">Admin Overview</h1>
        <p className="text-slate-500 mt-1 font-medium">Status sistem MoneyMate secara keseluruhan.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <Card className="bg-white border-slate-100 shadow-sm">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-bold text-slate-600">Total Terdaftar</CardTitle>
            <Users className="w-5 h-5 text-primary" />
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold font-headline text-slate-800">{stats.users} User</div>
            <p className="text-xs text-slate-400 mt-1 font-medium">Akun unik di database</p>
          </CardContent>
        </Card>

        <Link href="/admin/transactions" className="block transition-transform hover:scale-[1.02]">
          <Card className="bg-white border-secondary/40 hover:border-secondary cursor-pointer h-full shadow-sm">
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-bold text-slate-600">Total Transaksi</CardTitle>
              <CreditCard className="w-5 h-5 text-secondary-foreground" />
            </CardHeader>
            <CardContent>
              <div className="flex items-end justify-between">
                <div>
                  <div className="text-3xl font-bold font-headline text-slate-800">{stats.transactions} Data</div>
                  <p className="text-xs text-slate-400 mt-1 font-medium">Klik untuk detail</p>
                </div>
                <ArrowRight className="w-5 h-5 text-secondary-foreground animate-pulse" />
              </div>
            </CardContent>
          </Card>
        </Link>

        <Card className="bg-white border-slate-100 shadow-sm">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-bold text-slate-600">Server Status</CardTitle>
            <Activity className="w-5 h-5 text-emerald-500" />
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold font-headline text-emerald-500">Online</div>
            <p className="text-xs text-slate-400 mt-1 font-medium">Firebase Real-time</p>
          </CardContent>
        </Card>

        <Card className="bg-white border-slate-100 shadow-sm">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-bold text-slate-600">Region</CardTitle>
            <Database className="w-5 h-5 text-slate-400" />
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold font-headline text-slate-800">SEA</div>
            <p className="text-xs text-slate-400 mt-1 font-medium">Firestore Cluster</p>
          </CardContent>
        </Card>
      </div>

      <Card className="bg-white border-slate-100 shadow-sm">
        <CardHeader>
          <CardTitle className="text-slate-800">Log Aktivitas Sistem</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {[1, 2, 3].map((_, i) => (
              <div key={i} className="flex items-center gap-4 p-4 bg-slate-50/50 rounded-lg border border-slate-100">
                <div className="w-2 h-2 rounded-full bg-primary" />
                <div className="flex-1">
                  <p className="text-sm font-bold text-slate-700">Database Sync Successful</p>
                  <p className="text-xs text-slate-500 font-medium">Otomatisasi pemeliharaan terjadwal selesai.</p>
                </div>
                <span className="text-xs text-slate-400 font-bold">Baru saja</span>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
