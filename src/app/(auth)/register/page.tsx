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
import { Wallet, Loader2, Eye, EyeOff, Star, Sparkles } from 'lucide-react';
import Link from 'next/link';
import Image from 'next/image';
import { PlaceHolderImages } from '@/lib/placeholder-images';

export default function RegisterPage() {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const router = useRouter();
  const { toast } = useToast();

  const registerImage = PlaceHolderImages.find(img => img.id === 'register-illustration');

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
    <div className="min-h-screen flex bg-white font-body">
      {/* Left Side: Illustration */}
      <div className="hidden lg:flex flex-1 bg-[#F0FFF0] relative overflow-hidden items-center justify-center p-16 order-last lg:order-first">
        <div className="absolute top-[-5%] left-[-5%] w-[35%] h-[35%] bg-white/60 rounded-full blur-3xl animate-pulse" />
        <div className="absolute bottom-[-10%] right-[-10%] w-[45%] h-[45%] bg-secondary/20 rounded-full blur-3xl" />
        
        <div className="relative z-10 w-full max-w-lg space-y-12 animate-in fade-in zoom-in-95 duration-1000">
          <div className="relative aspect-square rounded-[4rem] overflow-hidden shadow-2xl border-8 border-white transform rotate-2">
            <Image 
              src={registerImage?.imageUrl || ''} 
              alt="Savings Illustration"
              fill
              className="object-cover"
              data-ai-hint={registerImage?.imageHint}
            />
          </div>
          <div className="space-y-6 text-center">
            <div className="flex justify-center gap-2">
              {[1, 2, 3].map(i => <Star key={i} className="w-6 h-6 text-secondary-foreground fill-secondary-foreground" />)}
            </div>
            <h2 className="text-4xl font-headline font-bold text-slate-800 leading-tight">
              Mulai Langkah <span className="text-secondary-foreground">Cerdasmu</span> Hari Ini.
            </h2>
            <p className="text-slate-500 font-medium text-lg">
              Bergabung dengan ribuan orang yang sudah mulai mengelola keuangan dengan MoneyMate.
            </p>
          </div>
        </div>
      </div>

      {/* Right Side: Form */}
      <div className="flex-1 flex flex-col items-center justify-center p-8 lg:p-16 animate-in fade-in slide-in-from-right-4 duration-700">
        <div className="w-full max-w-sm space-y-8">
          <div className="space-y-2 text-center lg:text-left">
             <div className="flex lg:hidden justify-center mb-6">
               <div className="w-16 h-16 bg-secondary rounded-2xl flex items-center justify-center">
                <Wallet className="text-secondary-foreground w-8 h-8" />
              </div>
            </div>
            <div className="hidden lg:flex items-center gap-3 mb-8">
              <div className="w-10 h-10 bg-secondary rounded-xl flex items-center justify-center">
                <Wallet className="text-secondary-foreground w-5 h-5" />
              </div>
              <span className="font-headline font-bold text-2xl tracking-tight text-slate-800">MoneyMate</span>
            </div>
            <h1 className="text-3xl font-headline font-bold text-slate-900">Buat Akun Baru ✨</h1>
            <p className="text-slate-500 font-medium">Lengkapi data diri untuk memulai perjalanan finansialmu.</p>
          </div>

          <form onSubmit={handleRegister} className="space-y-5">
            <div className="space-y-2">
              <Label htmlFor="name" className="text-xs font-bold uppercase tracking-wider text-slate-400">Nama Lengkap</Label>
              <Input 
                id="name" 
                placeholder="Nama Anda" 
                value={name} 
                onChange={(e) => setName(e.target.value)} 
                className="h-12 bg-slate-50 border-slate-100 rounded-xl focus:ring-secondary/20"
                required 
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="email" className="text-xs font-bold uppercase tracking-wider text-slate-400">Email Address</Label>
              <Input 
                id="email" 
                type="email" 
                placeholder="nama@email.com" 
                value={email} 
                onChange={(e) => setEmail(e.target.value)} 
                className="h-12 bg-slate-50 border-slate-100 rounded-xl focus:ring-secondary/20"
                required 
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="password" className="text-xs font-bold uppercase tracking-wider text-slate-400">Password</Label>
              <div className="relative">
                <Input 
                  id="password" 
                  type={showPassword ? "text" : "password"} 
                  placeholder="Min. 6 karakter"
                  value={password} 
                  onChange={(e) => setPassword(e.target.value)} 
                  className="h-12 bg-slate-50 border-slate-100 rounded-xl focus:ring-secondary/20"
                  required 
                  minLength={6}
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
              Daftar Sekarang
            </Button>
          </form>

          <div className="text-center space-y-4">
            <p className="text-sm text-slate-500 font-medium">
              Sudah punya akun?{' '}
              <Link href="/login" className="text-primary font-bold hover:underline transition-all">
                Masuk di sini
              </Link>
            </p>
            <div className="pt-4 flex items-center justify-center gap-2 text-xs text-slate-400 font-bold uppercase tracking-widest">
              <Sparkles className="w-4 h-4 text-secondary-foreground" />
              100% Aman & Terpercaya
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}