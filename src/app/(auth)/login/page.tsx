"use client";

import { useState } from 'react';
import { signInWithEmailAndPassword } from 'firebase/auth';
import { auth } from '@/lib/firebase';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useToast } from '@/hooks/use-toast';
import { Wallet, Loader2, Eye, EyeOff, Sparkles, Quote } from 'lucide-react';
import Link from 'next/link';
import Image from 'next/image';
import { PlaceHolderImages } from '@/lib/placeholder-images';

export default function LoginPage() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const router = useRouter();
  const { toast } = useToast();

  const loginImage = PlaceHolderImages.find(img => img.id === 'login-illustration');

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
    <div className="min-h-screen flex bg-white font-body">
      {/* Left Side: Form */}
      <div className="flex-1 flex flex-col items-center justify-center p-8 lg:p-16 animate-in fade-in slide-in-from-left-4 duration-700">
        <div className="w-full max-w-sm space-y-8">
          <div className="space-y-2 text-center lg:text-left">
            <div className="flex lg:hidden justify-center mb-6">
               <div className="w-16 h-16 bg-primary/20 rounded-2xl flex items-center justify-center">
                <Wallet className="text-primary-foreground w-8 h-8" />
              </div>
            </div>
            <div className="hidden lg:flex items-center gap-3 mb-8">
              <div className="w-10 h-10 bg-primary rounded-xl flex items-center justify-center">
                <Wallet className="text-primary-foreground w-5 h-5" />
              </div>
              <span className="font-headline font-bold text-2xl tracking-tight text-slate-800">MoneyMate</span>
            </div>
            <h1 className="text-3xl font-headline font-bold text-slate-900">Halo Lagi! 👋</h1>
            <p className="text-slate-500 font-medium">Selamat datang kembali di asisten keuanganmu.</p>
          </div>

          <form onSubmit={handleLogin} className="space-y-5">
            <div className="space-y-2">
              <Label htmlFor="email" className="text-xs font-bold uppercase tracking-wider text-slate-400">Email Address</Label>
              <Input 
                id="email" 
                type="email" 
                placeholder="nama@email.com" 
                value={email} 
                onChange={(e) => setEmail(e.target.value)} 
                className="h-12 bg-slate-50 border-slate-100 rounded-xl focus:ring-primary/20"
                required 
              />
            </div>
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <Label htmlFor="password" className="text-xs font-bold uppercase tracking-wider text-slate-400">Password</Label>
              </div>
              <div className="relative">
                <Input 
                  id="password" 
                  type={showPassword ? "text" : "password"} 
                  value={password} 
                  onChange={(e) => setPassword(e.target.value)} 
                  className="h-12 bg-slate-50 border-slate-100 rounded-xl focus:ring-primary/20"
                  required 
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 transition-colors"
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>
            <Button type="submit" className="w-full h-12 bg-primary hover:bg-primary/90 text-primary-foreground font-bold rounded-xl shadow-lg shadow-primary/20 transition-all active:scale-95" disabled={isLoading}>
              {isLoading ? <Loader2 className="animate-spin mr-2 h-4 w-4" /> : null}
              Masuk Sekarang
            </Button>
          </form>

          <div className="text-center space-y-4">
            <p className="text-sm text-slate-500 font-medium">
              Belum punya akun?{' '}
              <Link href="/register" className="text-primary font-bold hover:underline transition-all">
                Daftar Gratis
              </Link>
            </p>
            <div className="pt-4">
              <Link href="/" className="text-xs text-slate-400 hover:text-slate-600 font-bold flex items-center justify-center gap-1">
                Kembali ke Beranda
              </Link>
            </div>
          </div>
        </div>
      </div>

      {/* Right Side: Illustration */}
      <div className="hidden lg:flex flex-1 bg-[#FFF0F5] relative overflow-hidden items-center justify-center p-16">
        <div className="absolute top-[-10%] right-[-10%] w-[40%] h-[40%] bg-white/40 rounded-full blur-3xl animate-pulse" />
        <div className="absolute bottom-[-10%] left-[-10%] w-[30%] h-[30%] bg-primary/20 rounded-full blur-3xl" />
        
        <div className="relative z-10 w-full max-w-lg space-y-12 animate-in fade-in zoom-in-95 duration-1000">
          <div className="relative aspect-square rounded-[3rem] overflow-hidden shadow-2xl border-8 border-white">
            <Image 
              src={loginImage?.imageUrl || ''} 
              alt="Finance Illustration"
              fill
              className="object-cover"
              data-ai-hint={loginImage?.imageHint}
            />
          </div>
          <div className="space-y-6 text-center">
            <div className="flex justify-center">
              <Quote className="w-12 h-12 text-primary/30" />
            </div>
            <h2 className="text-3xl font-headline font-bold text-slate-800 leading-tight">
              "Cara termudah untuk menabung adalah dengan <span className="text-primary">tidak menghabiskannya</span>."
            </h2>
            <div className="flex items-center justify-center gap-2 text-slate-400 font-bold uppercase tracking-widest text-xs">
              <Sparkles className="w-4 h-4 text-accent-foreground" />
              Pesan Hari Ini
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}