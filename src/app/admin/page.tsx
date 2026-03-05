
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
        <h1 className="text-3xl font-headline font-bold">Admin Overview</h1>
        <p className="text-muted-foreground mt-1">Status sistem MoneyMate secara keseluruhan.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <Card className="bg-card">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">Total Terdaftar</CardTitle>
            <Users className="w-5 h-5 text-primary" />
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold font-headline">{stats.users} User</div>
            <p className="text-xs text-muted-foreground mt-1">Akun unik di database</p>
          </CardContent>
        </Card>

        <Link href="/admin/transactions" className="block transition-transform hover:scale-[1.02]">
          <Card className="bg-card border-accent/20 hover:border-accent/50 cursor-pointer h-full">
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium">Total Transaksi</CardTitle>
              <CreditCard className="w-5 h-5 text-accent" />
            </CardHeader>
            <CardContent>
              <div className="flex items-end justify-between">
                <div>
                  <div className="text-3xl font-bold font-headline">{stats.transactions} Data</div>
                  <p className="text-xs text-muted-foreground mt-1">Klik untuk detail</p>
                </div>
                <ArrowRight className="w-5 h-5 text-accent animate-pulse" />
              </div>
            </CardContent>
          </Card>
        </Link>

        <Card className="bg-card">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">Server Status</CardTitle>
            <Activity className="w-5 h-5 text-emerald-500" />
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold font-headline text-emerald-500">Online</div>
            <p className="text-xs text-muted-foreground mt-1">Firebase Real-time</p>
          </CardContent>
        </Card>

        <Card className="bg-card">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">Region</CardTitle>
            <Database className="w-5 h-5 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold font-headline">SEA</div>
            <p className="text-xs text-muted-foreground mt-1">Firestore Cluster</p>
          </CardContent>
        </Card>
      </div>

      <Card className="bg-card border-white/5">
        <CardHeader>
          <CardTitle>Log Aktivitas Sistem</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {[1, 2, 3].map((_, i) => (
              <div key={i} className="flex items-center gap-4 p-4 bg-background rounded-lg border border-white/5">
                <div className="w-2 h-2 rounded-full bg-primary" />
                <div className="flex-1">
                  <p className="text-sm">Database Sync Successful</p>
                  <p className="text-xs text-muted-foreground">Otomatisasi pemeliharaan terjadwal selesai.</p>
                </div>
                <span className="text-xs text-muted-foreground">Baru saja</span>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
