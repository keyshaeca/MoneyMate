"use client";

import { useAuth } from '@/lib/auth-context';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Wallet, TrendingUp, ShieldCheck, Zap, Heart } from 'lucide-react';
import Link from 'next/link';

export default function Home() {
  const { user, profile, loading } = useAuth();
  const router = useRouter();

  if (!loading && user) {
    if (profile?.role === 'admin') {
      router.push('/admin');
    } else {
      router.push('/dashboard');
    }
    return null;
  }

  return (
    <div className="flex flex-col min-h-screen bg-background">
      <header className="px-6 h-16 flex items-center justify-between border-b bg-white">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 bg-primary rounded-lg flex items-center justify-center">
            <Wallet className="text-primary-foreground w-5 h-5" />
          </div>
          <span className="text-lg font-bold tracking-tight">MoneyMate</span>
        </div>
        <div className="flex gap-4">
          <Link href="/login">
            <Button variant="ghost">Masuk</Button>
          </Link>
          <Link href="/register">
            <Button className="bg-primary hover:bg-primary/90 text-primary-foreground">Daftar</Button>
          </Link>
        </div>
      </header>
      
      <main className="flex-1 px-6 py-12 flex flex-col items-center justify-center max-w-6xl mx-auto w-full">
        <div className="text-center space-y-6 mb-16">
          <h1 className="text-4xl md:text-6xl font-extrabold leading-tight tracking-tight text-slate-900">
            Kelola Keuangan Jadi <br />
            <span className="text-primary/80">Lebih Mudah</span>
          </h1>
          <p className="text-slate-500 text-lg max-w-2xl mx-auto">
            Catat pengeluaran harian dengan praktis. Dapatkan wawasan cerdas untuk masa depan finansial yang lebih baik.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center pt-4">
            <Link href="/register">
              <Button size="lg" className="h-12 px-8 bg-primary hover:bg-primary/90 text-primary-foreground">Mulai Sekarang</Button>
            </Link>
            <Link href="/login">
              <Button size="lg" variant="outline" className="h-12 px-8">Pelajari Lebih Lanjut</Button>
            </Link>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 w-full">
          {[
            {
              icon: <TrendingUp className="w-6 h-6" />,
              title: "Lacak Real-time",
              description: "Pantau pemasukan dan pengeluaran Anda setiap saat dengan dashboard yang intuitif.",
              color: "bg-primary/20 text-primary-foreground"
            },
            {
              icon: <Zap className="w-6 h-6" />,
              title: "AI Insights",
              description: "Dapatkan saran finansial personal dari asisten cerdas MoneyMate.",
              color: "bg-secondary text-secondary-foreground"
            },
            {
              icon: <ShieldCheck className="w-6 h-6" />,
              title: "Aman & Privat",
              description: "Data Anda tersimpan dengan standar keamanan tinggi dan sepenuhnya privat.",
              color: "bg-accent text-accent-foreground"
            }
          ].map((feature, i) => (
            <div key={i} className="bg-white p-8 rounded-xl border shadow-sm hover:shadow-md transition-shadow">
              <div className={`w-12 h-12 rounded-lg flex items-center justify-center mb-6 ${feature.color}`}>
                {feature.icon}
              </div>
              <h3 className="text-xl font-bold mb-2">{feature.title}</h3>
              <p className="text-slate-500 leading-relaxed">{feature.description}</p>
            </div>
          ))}
        </div>
      </main>

      <footer className="py-8 text-center text-slate-400 border-t bg-white">
        <p className="flex items-center justify-center gap-2 text-sm">
          © 2024 MoneyMate. Dibuat dengan <Heart className="w-3 h-3 text-primary fill-primary" /> untuk Anda.
        </p>
      </footer>
    </div>
  );
}