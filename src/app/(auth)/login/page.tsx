"use client";

import { useState } from 'react';
import { signInWithEmailAndPassword } from 'firebase/auth';
import { auth } from '@/lib/firebase';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useToast } from '@/hooks/use-toast';
import { Wallet, Loader2, Eye, EyeOff, Sparkles } from 'lucide-react';
import Link from 'next/link';

const FinanceIllustration = () => (
  <svg viewBox="0 0 400 400" className="w-full max-w-md drop-shadow-2xl animate-pulse-slow">
    <defs>
      <linearGradient id="grad1" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" style={{ stopColor: '#FFD1DC', stopOpacity: 1 }} />
        <stop offset="100%" style={{ stopColor: '#E6E6FA', stopOpacity: 1 }} />
      </linearGradient>
    </defs>
    {/* Floating Blobs */}
    <circle cx="100" cy="100" r="50" fill="#F0FFF0" opacity="0.6" className="animate-bounce" style={{ animationDuration: '4s' }} />
    <circle cx="300" cy="300" r="40" fill="#FFFACD" opacity="0.6" className="animate-bounce" style={{ animationDuration: '3s' }} />
    
    {/* Wallet Body */}
    <rect x="100" y="150" width="200" height="130" rx="20" fill="url(#grad1)" />
    <path d="M100 190 Q200 230 300 190" fill="none" stroke="white" strokeWidth="2" opacity="0.3" />
    <rect x="230" y="195" width="40" height="40" rx="10" fill="#FFFFFF" opacity="0.5" />
    
    {/* Coins */}
    <circle cx="180" cy="130" r="25" fill="#FFFACD" stroke="#F0E68C" strokeWidth="2" />
    <text x="172" y="138" fill="#BDB76B" fontSize="20" fontWeight="bold">$</text>
    
    <circle cx="230" cy="110" r="20" fill="#FFFACD" stroke="#F0E68C" strokeWidth="2" />
    <text x="224" y="117" fill="#BDB76B" fontSize="16" fontWeight="bold">$</text>
  </svg>
);

export default function LoginPage() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const router = useRouter();
  const { toast } = useToast();

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    try {
      await signInWithEmailAndPassword(auth, email, password);
      toast({ title: "Selamat datang kembali!", description: "Anda berhasil masuk." });
      router.push('/dashboard');
    } catch (error: any) {
      toast({ 
        variant: "destructive", 
        title: "Gagal masuk", 
        description: "Email atau password salah." 
      });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="h-screen w-full flex bg-white font-body overflow-hidden">
      {/* Left Side: Form */}
      <div className="flex-1 flex flex-col items-center justify-center p-8 lg:p-16">
        <div className="w-full max-w-sm space-y-8 animate-in fade-in slide-in-from-left-4 duration-500">
          <div className="space-y-2 text-center lg:text-left">
            <div className="flex lg:hidden justify-center mb-6">
               <div className="w-16 h-16 bg-primary/20 rounded-3xl flex items-center justify-center">
                <Wallet className="text-primary-foreground w-8 h-8" />
              </div>
            </div>
            <div className="hidden lg:flex items-center gap-3 mb-8">
              <div className="w-10 h-10 bg-primary rounded-2xl flex items-center justify-center">
                <Wallet className="text-primary-foreground w-5 h-5" />
              </div>
              <span className="font-headline font-bold text-2xl tracking-tight text-slate-800">MoneyMate</span>
            </div>
            <h1 className="text-4xl font-headline font-bold text-slate-900 tracking-tight">Halo Lagi! 👋</h1>
            <p className="text-slate-500 font-medium text-lg">Kelola keuanganmu dengan lebih ceria.</p>
          </div>

          <form onSubmit={handleLogin} className="space-y-5">
            <div className="space-y-2">
              <Label htmlFor="email" className="text-[10px] font-bold uppercase tracking-widest text-slate-400">Email Address</Label>
              <Input 
                id="email" 
                type="email" 
                placeholder="nama@email.com" 
                value={email} 
                onChange={(e) => setEmail(e.target.value)} 
                className="h-12 bg-slate-50 border-none rounded-2xl focus:ring-primary/20 transition-all px-4"
                required 
              />
            </div>
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <Label htmlFor="password" className="text-[10px] font-bold uppercase tracking-widest text-slate-400">Password</Label>
              </div>
              <div className="relative">
                <Input 
                  id="password" 
                  type={showPassword ? "text" : "password"} 
                  value={password} 
                  onChange={(e) => setPassword(e.target.value)} 
                  className="h-12 bg-slate-50 border-none rounded-2xl focus:ring-primary/20 transition-all px-4"
                  required 
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 hover:text-primary transition-colors"
                >
                  {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                </button>
              </div>
            </div>
            <Button type="submit" className="w-full h-14 bg-primary hover:bg-primary/90 text-primary-foreground font-bold rounded-2xl shadow-xl shadow-primary/20 transition-all active:scale-95 text-lg" disabled={isLoading}>
              {isLoading ? <Loader2 className="animate-spin mr-2 h-5 w-5" /> : null}
              Masuk Sekarang
            </Button>
          </form>

          <div className="text-center space-y-4 pt-4">
            <p className="text-sm text-slate-500 font-medium">
              Belum punya akun?{' '}
              <Link href="/register" className="text-primary font-bold hover:underline">
                Daftar Gratis
              </Link>
            </p>
            <Link href="/" className="text-xs text-slate-400 hover:text-slate-600 font-bold flex items-center justify-center gap-1 transition-colors">
              Kembali ke Beranda
            </Link>
          </div>
        </div>
      </div>

      {/* Right Side: Illustration */}
      <div className="hidden lg:flex flex-1 bg-[#FFF0F5] relative items-center justify-center p-16">
        <div className="absolute top-[-10%] right-[-10%] w-[50%] h-[50%] bg-white/40 rounded-full blur-[100px]" />
        <div className="absolute bottom-[-10%] left-[-10%] w-[40%] h-[40%] bg-primary/10 rounded-full blur-[100px]" />
        
        <div className="relative z-10 w-full flex flex-col items-center text-center space-y-10 animate-in fade-in zoom-in-95 duration-700">
          <FinanceIllustration />
          <div className="max-w-md space-y-4">
            <h2 className="text-3xl font-headline font-bold text-slate-800 leading-tight">
              Tabungan cerdas dimulai dari <br/><span className="text-primary">langkah kecil hari ini.</span>
            </h2>
            <div className="flex items-center justify-center gap-2 text-primary font-bold uppercase tracking-widest text-[10px]">
              <Sparkles className="w-4 h-4" />
              MoneyMate Analyst
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
