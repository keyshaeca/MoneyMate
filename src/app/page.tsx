
"use client";

import { useAuth } from '@/lib/auth-context';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Wallet, TrendingUp, ShieldCheck, Zap } from 'lucide-react';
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
    <div className="flex flex-col min-h-screen bg-[#101315]">
      <header className="px-6 h-20 flex items-center justify-between border-b border-white/5">
        <div className="flex items-center gap-2">
          <div className="w-10 h-10 bg-primary rounded-xl flex items-center justify-center">
            <Wallet className="text-white w-6 h-6" />
          </div>
          <span className="text-xl font-headline font-bold">MoneyMate</span>
        </div>
        <div className="flex gap-4">
          <Link href="/login">
            <Button variant="ghost">Masuk</Button>
          </Link>
          <Link href="/register">
            <Button className="bg-primary hover:bg-primary/90">Daftar</Button>
          </Link>
        </div>
      </header>
      
      <main className="flex-1 px-6 py-12 flex flex-col items-center justify-center max-w-6xl mx-auto w-full">
        <div className="text-center space-y-6 mb-16">
          <h1 className="text-5xl md:text-7xl font-bold font-headline leading-tight tracking-tight">
            Kelola Keuangan Jadi <br />
            <span className="text-primary">Lebih Cerdas</span>
          </h1>
          <p className="text-muted-foreground text-xl max-w-2xl mx-auto">
            Catat pengeluaran harian, rencanakan anggaran, dan dapatkan wawasan AI untuk masa depan finansial yang lebih baik.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center pt-4">
            <Link href="/register">
              <Button size="lg" className="h-14 px-10 text-lg bg-primary">Mulai Sekarang</Button>
            </Link>
            <Link href="/login">
              <Button size="lg" variant="outline" className="h-14 px-10 text-lg border-white/10 hover:bg-white/5">Pelajari Lebih Lanjut</Button>
            </Link>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 w-full">
          {[
            {
              icon: <TrendingUp className="w-6 h-6" />,
              title: "Lacak Real-time",
              description: "Pantau pemasukan dan pengeluaran Anda setiap detik dengan dashboard interaktif."
            },
            {
              icon: <Zap className="w-6 h-6" />,
              title: "AI Insights",
              description: "Dapatkan saran finansial personal berdasarkan pola belanja Anda menggunakan AI."
            },
            {
              icon: <ShieldCheck className="w-6 h-6" />,
              title: "Aman & Privat",
              description: "Data Anda disimpan dengan enkripsi tingkat tinggi di cloud Firebase yang terpercaya."
            }
          ].map((feature, i) => (
            <div key={i} className="bg-card p-8 rounded-2xl border border-white/5 hover:border-primary/30 transition-all group">
              <div className="w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center text-primary mb-6 group-hover:scale-110 transition-transform">
                {feature.icon}
              </div>
              <h3 className="text-xl font-bold mb-2">{feature.title}</h3>
              <p className="text-muted-foreground">{feature.description}</p>
            </div>
          ))}
        </div>
      </main>

      <footer className="py-8 text-center text-muted-foreground border-t border-white/5">
        <p>© 2024 MoneyMate. Dibuat dengan cinta untuk masa depan Anda.</p>
      </footer>
    </div>
  );
}
