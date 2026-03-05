"use client";

import { useState } from 'react';
import { createUserWithEmailAndPassword, signOut } from 'firebase/auth';
import { setDoc, doc } from 'firebase/firestore';
import { auth, db } from '@/lib/firebase';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useToast } from '@/hooks/use-toast';
import { Wallet, Loader2, Eye, EyeOff, Sparkles, Star } from 'lucide-react';
import Link from 'next/link';

const SavingsIllustration = () => (
  <svg viewBox="0 0 400 400" className="w-full max-w-md drop-shadow-2xl animate-pulse-slow">
    <defs>
      <linearGradient id="grad2" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" style={{ stopColor: '#E0FFF0', stopOpacity: 1 }} />
        <stop offset="100%" style={{ stopColor: '#F0FFF0', stopOpacity: 1 }} />
      </linearGradient>
    </defs>
    {/* Floating Elements */}
    <circle cx="80" cy="300" r="30" fill="#FFD1DC" opacity="0.4" className="animate-bounce" style={{ animationDuration: '5s' }} />
    <circle cx="320" cy="80" r="45" fill="#E6E6FA" opacity="0.4" className="animate-bounce" style={{ animationDuration: '6s' }} />
    
    {/* Piggy Bank Body */}
    <ellipse cx="200" cy="220" rx="100" ry="80" fill="url(#grad2)" />
    <circle cx="260" cy="200" r="8" fill="#556B2F" opacity="0.6" /> {/* Eye */}
    <rect x="180" y="140" width="40" height="10" rx="5" fill="#FFFFFF" opacity="0.6" /> {/* Coin Slot */}
    
    {/* Ears */}
    <path d="M130 170 L110 130 L160 160 Z" fill="#E0FFF0" />
    <path d="M270 170 L290 130 L240 160 Z" fill="#E0FFF0" />
    
    {/* Legs */}
    <rect x="140" y="280" width="30" height="30" rx="10" fill="#E0FFF0" />
    <rect x="230" y="280" width="30" height="30" rx="10" fill="#E0FFF0" />
    
    {/* Snout */}
    <ellipse cx="300" cy="230" rx="20" ry="25" fill="#F5FFFA" stroke="#E0FFF0" strokeWidth="2" />
    <circle cx="295" cy="225" r="4" fill="#556B2F" opacity="0.2" />
    <circle cx="305" cy="225" r="4" fill="#556B2F" opacity="0.2" />
  </svg>
);

export default function RegisterPage() {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const router = useRouter();
  const { toast } = useToast();

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    try {
      const userCredential = await createUserWithEmailAndPassword(auth, email, password);
      const user = userCredential.user;
      
      await setDoc(doc(db, 'users', user.uid), {
        uid: user.uid,
        name,
        email,
        role: 'user',
        createdAt: new Date().toISOString()
      });

      await signOut(auth);

      toast({ 
        title: "Registrasi Berhasil!", 
        description: "Akun Anda telah dibuat. Silakan masuk untuk melanjutkan." 
      });
      router.push('/login');
    } catch (error: any) {
      toast({ 
        variant: "destructive", 
        title: "Gagal mendaftar", 
        description: error.message || "Pastikan data yang diisi benar." 
      });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="h-screen w-full flex bg-white font-body overflow-hidden">
      {/* Left Side: Illustration (Desktop Only) */}
      <div className="hidden lg:flex flex-1 bg-[#F0FFF0] relative items-center justify-center p-16">
        <div className="absolute top-[-5%] left-[-5%] w-[45%] h-[45%] bg-white/60 rounded-full blur-[120px]" />
        <div className="absolute bottom-[-10%] right-[-10%] w-[50%] h-[50%] bg-secondary/20 rounded-full blur-[120px]" />
        
        <div className="relative z-10 w-full flex flex-col items-center text-center space-y-10 animate-in fade-in zoom-in-95 duration-700">
          <SavingsIllustration />
          <div className="max-w-md space-y-4">
            <div className="flex justify-center gap-1">
              {[1, 2, 3].map(i => <Star key={i} className="w-5 h-5 text-secondary-foreground fill-secondary-foreground" />)}
            </div>
            <h2 className="text-4xl font-headline font-bold text-slate-800 leading-tight">
              Mulai Langkah <span className="text-secondary-foreground">Cerdasmu</span> Hari Ini.
            </h2>
            <p className="text-slate-500 font-medium text-lg">
              Bangun masa depan finansial yang lebih cerah bersama MoneyMate.
            </p>
          </div>
        </div>
      </div>

      {/* Right Side: Form */}
      <div className="flex-1 flex flex-col items-center justify-center p-8 lg:p-16">
        <div className="w-full max-w-sm space-y-8 animate-in fade-in slide-in-from-right-4 duration-500">
          <div className="space-y-2 text-center lg:text-left">
             <div className="flex lg:hidden justify-center mb-6">
               <div className="w-16 h-16 bg-secondary/40 rounded-3xl flex items-center justify-center">
                <Wallet className="text-secondary-foreground w-8 h-8" />
              </div>
            </div>
            <div className="hidden lg:flex items-center gap-3 mb-8">
              <div className="w-10 h-10 bg-secondary rounded-2xl flex items-center justify-center">
                <Wallet className="text-secondary-foreground w-5 h-5" />
              </div>
              <span className="font-headline font-bold text-2xl tracking-tight text-slate-800">MoneyMate</span>
            </div>
            <h1 className="text-4xl font-headline font-bold text-slate-900 tracking-tight">Buat Akun ✨</h1>
            <p className="text-slate-500 font-medium text-lg">Lengkapi data untuk mulai mencatat.</p>
          </div>

          <form onSubmit={handleRegister} className="space-y-4">
            <div className="space-y-1">
              <Label htmlFor="name" className="text-[10px] font-bold uppercase tracking-widest text-slate-400">Nama Lengkap</Label>
              <Input 
                id="name" 
                placeholder="Nama Anda" 
                value={name} 
                onChange={(e) => setName(e.target.value)} 
                className="h-12 bg-slate-50 border-none rounded-2xl focus:ring-secondary/20 transition-all px-4"
                required 
              />
            </div>
            <div className="space-y-1">
              <Label htmlFor="email" className="text-[10px] font-bold uppercase tracking-widest text-slate-400">Email Address</Label>
              <Input 
                id="email" 
                type="email" 
                placeholder="nama@email.com" 
                value={email} 
                onChange={(e) => setEmail(e.target.value)} 
                className="h-12 bg-slate-50 border-none rounded-2xl focus:ring-secondary/20 transition-all px-4"
                required 
              />
            </div>
            <div className="space-y-1">
              <Label htmlFor="password" className="text-[10px] font-bold uppercase tracking-widest text-slate-400">Password</Label>
              <div className="relative">
                <Input 
                  id="password" 
                  type={showPassword ? "text" : "password"} 
                  placeholder="Min. 6 karakter"
                  value={password} 
                  onChange={(e) => setPassword(e.target.value)} 
                  className="h-12 bg-slate-50 border-none rounded-2xl focus:ring-secondary/20 transition-all px-4"
                  required 
                  minLength={6}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 hover:text-secondary-foreground transition-colors"
                >
                  {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                </button>
              </div>
            </div>
            <Button type="submit" className="w-full h-14 bg-primary hover:bg-primary/90 text-primary-foreground font-bold rounded-2xl shadow-xl shadow-primary/20 transition-all active:scale-95 text-lg mt-4" disabled={isLoading}>
              {isLoading ? <Loader2 className="animate-spin mr-2 h-5 w-5" /> : null}
              Daftar Sekarang
            </Button>
          </form>

          <div className="text-center space-y-4 pt-2">
            <p className="text-sm text-slate-500 font-medium">
              Sudah punya akun?{' '}
              <Link href="/login" className="text-primary font-bold hover:underline">
                Masuk di sini
              </Link>
            </p>
            <div className="flex items-center justify-center gap-2 text-[10px] text-slate-300 font-bold uppercase tracking-widest">
              <Sparkles className="w-3 h-3 text-secondary-foreground" />
              100% Aman & Terpercaya
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
