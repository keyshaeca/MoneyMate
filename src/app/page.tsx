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
      <header className="px-6 h-20 flex items-center justify-between border-b border-primary/10">
        <div className="flex items-center gap-2">
          <div className="w-10 h-10 bg-primary rounded-2xl flex items-center justify-center shadow-sm">
            <Wallet className="text-primary-foreground w-6 h-6" />
          </div>
          <span className="text-xl font-headline font-bold text-primary-foreground">MoneyMate</span>
        </div>
        <div className="flex gap-4">
          <Link href="/login">
            <Button variant="ghost" className="hover:bg-primary/10">Masuk</Button>
          </Link>
          <Link href="/register">
            <Button className="bg-primary hover:bg-primary/90 text-primary-foreground rounded-full px-6">Daftar</Button>
          </Link>
        </div>
      </header>
      
      <main className="flex-1 px-6 py-12 flex flex-col items-center justify-center max-w-6xl mx-auto w-full">
        <div className="text-center space-y-6 mb-16 relative">
          <div className="absolute -top-10 -left-10 w-24 h-24 bg-accent/30 rounded-full blur-3xl" />
          <div className="absolute -bottom-10 -right-10 w-32 h-32 bg-secondary/30 rounded-full blur-3xl" />
          
          <h1 className="text-5xl md:text-7xl font-bold font-headline leading-tight tracking-tight text-slate-800">
            Kelola Keuangan Jadi <br />
            <span className="text-primary">Lebih Happy ✨</span>
          </h1>
          <p className="text-slate-500 text-xl max-w-2xl mx-auto">
            Catat pengeluaran harian dengan cara yang menyenangkan. Temukan wawasan cerdas untuk masa depan finansialmu!
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center pt-4">
            <Link href="/register">
              <Button size="lg" className="h-14 px-10 text-lg bg-primary hover:bg-primary/80 text-primary-foreground rounded-full shadow-lg shadow-primary/20">Mulai Sekarang</Button>
            </Link>
            <Link href="/login">
              <Button size="lg" variant="outline" className="h-14 px-10 text-lg border-primary/20 hover:bg-primary/5 rounded-full">Pelajari Lebih Lanjut</Button>
            </Link>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 w-full">
          {[
            {
              icon: <TrendingUp className="w-6 h-6" />,
              title: "Lacak Real-time",
              description: "Pantau pemasukan dan pengeluaran Anda setiap detik dengan dashboard yang ceria.",
              color: "bg-primary/20 text-primary"
            },
            {
              icon: <Zap className="w-6 h-6" />,
              title: "AI Insights",
              description: "Dapatkan saran finansial personal yang ramah dari asisten AI MoneyMate.",
              color: "bg-secondary text-secondary-foreground"
            },
            {
              icon: <ShieldCheck className="w-6 h-6" />,
              title: "Aman & Privat",
              description: "Data Anda tersimpan aman dan privat. Keamananmu adalah prioritas kami.",
              color: "bg-accent text-accent-foreground"
            }
          ].map((feature, i) => (
            <div key={i} className="bg-card p-8 rounded-[2.5rem] border border-primary/5 shadow-sm hover:shadow-md transition-all group pastel-shadow">
              <div className={`w-12 h-12 rounded-2xl flex items-center justify-center mb-6 group-hover:scale-110 transition-transform ${feature.color}`}>
                {feature.icon}
              </div>
              <h3 className="text-xl font-bold mb-2 text-slate-800">{feature.title}</h3>
              <p className="text-slate-500">{feature.description}</p>
            </div>
          ))}
        </div>
      </main>

      <footer className="py-8 text-center text-slate-400 border-t border-primary/5">
        <p className="flex items-center justify-center gap-2">
          © 2024 MoneyMate. Dibuat dengan <Heart className="w-4 h-4 text-primary fill-primary" /> untuk masa depanmu.
        </p>
      </footer>
    </div>
  );
}