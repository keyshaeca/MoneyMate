"use client";

import { useAuth } from '@/lib/auth-context';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Wallet, TrendingUp, ShieldCheck, Zap, Heart, Sparkles, Star, ArrowRight } from 'lucide-react';
import Link from 'next/link';

const FloatingCoin = ({ className }: { className?: string }) => (
  <svg viewBox="0 0 100 100" className={className}>
    <circle cx="50" cy="50" r="40" fill="#FFFACD" stroke="#F0E68C" strokeWidth="4" />
    <text x="50" y="65" textAnchor="middle" fill="#BDB76B" fontSize="40" fontWeight="bold" fontFamily="Space Grotesk">$</text>
    <circle cx="50" cy="50" r="32" fill="none" stroke="#F0E68C" strokeWidth="1" strokeDasharray="4 4" />
  </svg>
);

const FloatingPiggy = ({ className }: { className?: string }) => (
  <svg viewBox="0 0 200 200" className={className}>
    <ellipse cx="100" cy="110" rx="70" ry="55" fill="#FFD1DC" />
    <circle cx="155" cy="100" r="6" fill="#556B2F" opacity="0.6" />
    <path d="M40 85 L25 60 L60 80 Z" fill="#FFD1DC" />
    <path d="M140 85 L155 60 L120 80 Z" fill="#FFD1DC" />
    <rect x="70" y="150" width="20" height="25" rx="8" fill="#FFD1DC" />
    <rect x="110" y="150" width="20" height="25" rx="8" fill="#FFD1DC" />
    <rect x="85" y="65" width="30" height="8" rx="4" fill="#FFFFFF" opacity="0.5" />
  </svg>
);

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
    <div className="flex flex-col min-h-screen bg-white font-body overflow-x-hidden">
      {/* Decorative Background Elements */}
      <div className="fixed inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-[-10%] left-[-10%] w-[50%] h-[50%] bg-primary/20 rounded-full blur-[120px] animate-blob" />
        <div className="absolute bottom-[-10%] right-[-10%] w-[50%] h-[50%] bg-secondary/20 rounded-full blur-[120px] animate-blob" style={{ animationDelay: '2s' }} />
        <div className="absolute top-[20%] right-[10%] w-[30%] h-[30%] bg-accent/20 rounded-full blur-[100px] animate-blob" style={{ animationDelay: '4s' }} />
      </div>

      <header className="px-6 md:px-12 h-20 flex items-center justify-between sticky top-0 bg-white/70 backdrop-blur-xl z-50">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-primary rounded-[1rem] flex items-center justify-center shadow-lg shadow-primary/30">
            <Wallet className="text-primary-foreground w-6 h-6" />
          </div>
          <span className="text-xl font-headline font-bold tracking-tight text-slate-800">MoneyMate</span>
        </div>
        <div className="flex items-center gap-3 md:gap-6">
          <Link href="/login">
            <Button variant="ghost" className="font-bold text-slate-600 hover:text-primary hover:bg-primary/5">Masuk</Button>
          </Link>
          <Link href="/register">
            <Button className="bg-slate-900 hover:bg-slate-800 text-white font-bold rounded-2xl px-6">Daftar</Button>
          </Link>
        </div>
      </header>
      
      <main className="flex-1 relative z-10">
        {/* Hero Section */}
        <section className="px-6 pt-20 pb-16 md:pt-32 md:pb-32 flex flex-col items-center text-center max-w-6xl mx-auto relative">
          {/* Animated 3D Elements around Hero */}
          <FloatingCoin className="absolute left-[-5%] top-[10%] w-24 h-24 hidden lg:block animate-float opacity-80" />
          <FloatingPiggy className="absolute right-[-5%] bottom-[10%] w-40 h-40 hidden lg:block animate-float-delayed opacity-80" />
          
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-primary/10 text-primary-foreground text-xs font-bold uppercase tracking-widest mb-8 animate-in fade-in slide-in-from-top-4 duration-500">
            <Sparkles className="w-4 h-4" />
            Keuangan Lebih Ceria Bareng AI
          </div>

          <h1 className="text-5xl md:text-8xl font-headline font-bold leading-[1.1] tracking-tight text-slate-900 mb-8 max-w-4xl animate-in fade-in slide-in-from-bottom-6 duration-700">
            Atur Cuanmu <br />
            <span className="bg-gradient-to-r from-primary-foreground via-primary-foreground to-secondary-foreground bg-clip-text text-transparent">Lebih Gampang!</span>
          </h1>

          <p className="text-slate-500 text-lg md:text-xl max-w-2xl mx-auto font-medium leading-relaxed mb-12 animate-in fade-in slide-in-from-bottom-8 duration-800">
            Udah nggak jaman pusing catat pengeluaran. Pakai MoneyMate, asisten keuangan paling santai yang bantu kamu nabung tanpa ribet.
          </p>

          <div className="flex flex-col sm:row gap-4 justify-center w-full sm:w-auto animate-in fade-in slide-in-from-bottom-10 duration-1000">
            <Link href="/register">
              <Button size="lg" className="h-16 px-10 bg-primary text-primary-foreground hover:bg-primary/90 rounded-[2rem] text-xl font-bold shadow-2xl shadow-primary/30 group">
                Mulai Gratis Sekarang
                <ArrowRight className="w-5 h-5 ml-2 transition-transform group-hover:translate-x-1" />
              </Button>
            </Link>
            <div className="flex items-center justify-center gap-4 mt-6">
              <div className="flex -space-x-2">
                {[1, 2, 3].map(i => (
                  <div key={i} className="w-8 h-8 rounded-full border-2 border-white bg-slate-100 flex items-center justify-center overflow-hidden">
                    <img src={`https://picsum.photos/seed/${i + 10}/100/100`} alt="User" />
                  </div>
                ))}
              </div>
              <p className="text-sm text-slate-400 font-bold">Gabung 10k+ Pengguna Cerdas</p>
            </div>
          </div>
        </section>

        {/* Features Section */}
        <section className="px-6 py-24 bg-white/50 backdrop-blur-sm relative overflow-hidden">
          <div className="max-w-6xl mx-auto grid grid-cols-1 md:grid-cols-3 gap-8">
            {[
              {
                icon: <TrendingUp className="w-8 h-8" />,
                title: "Pantau Real-time",
                description: "Nggak perlu nunggu akhir bulan. Liat cuan masuk dan keluar kapan aja di dashboard cakep.",
                color: "bg-primary/20 text-primary-foreground"
              },
              {
                icon: <Zap className="w-8 h-8" />,
                title: "MoneyMate Analyst",
                description: "Asisten AI yang kasih saran finansial personal. Tanya apa aja, dijawab langsung!",
                color: "bg-secondary text-secondary-foreground"
              },
              {
                icon: <ShieldCheck className="w-8 h-8" />,
                title: "Privasi Level Dewa",
                description: "Data kamu aman banget. Kita pakai enkripsi standar tinggi biar kamu tidur nyenyak.",
                color: "bg-accent text-accent-foreground"
              }
            ].map((feature, i) => (
              <div 
                key={i} 
                className="group bg-white p-10 rounded-[2.5rem] border border-slate-100 shadow-[0_20px_50px_rgba(0,0,0,0.03)] hover:shadow-[0_40px_80px_rgba(0,0,0,0.08)] transition-all duration-500 hover:-translate-y-2 flex flex-col items-center text-center"
              >
                <div className={`w-16 h-16 rounded-2xl flex items-center justify-center mb-8 transition-transform group-hover:scale-110 group-hover:rotate-6 ${feature.color}`}>
                  {feature.icon}
                </div>
                <h3 className="text-2xl font-headline font-bold text-slate-800 mb-4">{feature.title}</h3>
                <p className="text-slate-500 leading-relaxed font-medium">{feature.description}</p>
              </div>
            ))}
          </div>
        </section>

        {/* CTA Section */}
        <section className="px-6 py-24 max-w-6xl mx-auto">
          <div className="bg-slate-900 rounded-[3rem] p-8 md:p-20 text-center relative overflow-hidden">
            <div className="absolute top-0 left-0 w-full h-full bg-gradient-to-br from-primary/20 via-transparent to-secondary/20" />
            <div className="relative z-10 flex flex-col items-center">
              <Star className="w-12 h-12 text-primary animate-pulse mb-8" fill="currentColor" />
              <h2 className="text-3xl md:text-5xl font-headline font-bold text-white mb-6">Siap Jadi Bos Keuanganmu?</h2>
              <p className="text-slate-400 text-lg mb-10 max-w-xl">
                Cuma butuh 1 menit buat daftar. Cobain sensasi kelola uang yang nggak ngebosenin sama sekali.
              </p>
              <Link href="/register">
                <Button size="lg" className="h-14 px-12 bg-white text-slate-900 hover:bg-slate-100 rounded-full text-lg font-bold shadow-xl">
                  Daftar Sekarang ✨
                </Button>
              </Link>
            </div>
          </div>
        </section>
      </main>

      <footer className="py-12 px-6 border-t border-slate-100 bg-white">
        <div className="max-w-6xl mx-auto flex flex-col md:flex-row items-center justify-between gap-8">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 bg-primary/20 rounded-lg flex items-center justify-center">
              <Wallet className="text-primary-foreground w-4 h-4" />
            </div>
            <span className="font-headline font-bold text-slate-800">MoneyMate</span>
          </div>
          <p className="flex items-center justify-center gap-2 text-sm text-slate-400 font-bold">
            © 2024 MoneyMate. Dibuat dengan <Heart className="w-4 h-4 text-primary fill-primary" /> untuk generasi cerdas.
          </p>
          <div className="flex gap-6 text-xs font-bold text-slate-400 uppercase tracking-widest">
            <Link href="#" className="hover:text-primary transition-colors">Privacy</Link>
            <Link href="#" className="hover:text-primary transition-colors">Terms</Link>
            <Link href="#" className="hover:text-primary transition-colors">Help</Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
