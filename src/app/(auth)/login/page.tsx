"use client";

import { useState } from 'react';
import { signInWithEmailAndPassword, sendPasswordResetEmail } from 'firebase/auth';
import { auth } from '@/lib/firebase';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useToast } from '@/hooks/use-toast';
import { Wallet, Loader2, Eye, EyeOff, Sparkles, KeyRound } from 'lucide-react';
import Link from 'next/link';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

const FinanceIllustration = () => (
  <svg viewBox="0 0 400 400" className="w-full max-w-md drop-shadow-2xl">
    <defs>
      <linearGradient id="grad1" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" style={{ stopColor: '#FFD1DC', stopOpacity: 1 }} />
        <stop offset="100%" style={{ stopColor: '#E6E6FA', stopOpacity: 1 }} />
      </linearGradient>
    </defs>
    <circle cx="100" cy="100" r="50" fill="#F0FFF0" opacity="0.6" className="animate-bounce" style={{ animationDuration: '4s' }} />
    <circle cx="300" cy="300" r="40" fill="#FFFACD" opacity="0.6" className="animate-bounce" style={{ animationDuration: '3s' }} />
    <rect x="100" y="150" width="200" height="130" rx="30" fill="url(#grad1)" />
    <path d="M100 190 Q200 230 300 190" fill="none" stroke="white" strokeWidth="3" opacity="0.4" />
    <rect x="230" y="195" width="40" height="40" rx="12" fill="#FFFFFF" opacity="0.6" />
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
  
  // Reset Password State
  const [isResetModalOpen, setIsResetModalOpen] = useState(false);
  const [resetEmail, setResetEmail] = useState('');
  const [isResetting, setIsResetting] = useState(false);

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

  const handleResetPassword = async () => {
    if (!resetEmail) {
      toast({ variant: "destructive", title: "Email Kosong", description: "Silakan masukkan email Anda." });
      return;
    }

    setIsResetting(true);
    try {
      await sendPasswordResetEmail(auth, resetEmail);
      toast({ 
        title: "Email Terkirim!", 
        description: "Silakan cek kotak masuk email Anda untuk mengatur ulang password." 
      });
      setIsResetModalOpen(false);
      setResetEmail('');
    } catch (error: any) {
      toast({ 
        variant: "destructive", 
        title: "Gagal", 
        description: "Email tidak ditemukan atau terjadi kesalahan." 
      });
    } finally {
      setIsResetting(false);
    }
  };

  return (
    <div className="h-screen w-full flex bg-white font-body overflow-hidden">
      {/* Left Side: Form */}
      <div className="flex-1 flex flex-col items-center justify-center p-4 lg:p-8 relative z-10">
        <div className="w-full max-w-md bg-white p-6 lg:p-10 rounded-[2.5rem] shadow-[0_20px_50px_rgba(0,0,0,0.08)] border border-slate-100 animate-in fade-in slide-in-from-bottom-4 duration-500">
          <div className="space-y-1 text-center mb-6">
            <div className="flex justify-center mb-4">
              <div className="w-12 h-12 bg-primary/10 rounded-2xl flex items-center justify-center">
                <Wallet className="text-primary w-6 h-6" />
              </div>
            </div>
            <h1 className="text-2xl lg:text-3xl font-headline font-bold text-slate-900 tracking-tight">Halo Lagi! 👋</h1>
            <p className="text-sm text-slate-400 font-medium">Kelola keuanganmu dengan lebih ceria.</p>
          </div>

          <form onSubmit={handleLogin} className="space-y-4">
            <div className="space-y-1.5">
              <Label htmlFor="email" className="text-[10px] font-bold uppercase tracking-widest text-slate-400 ml-1">Email Address</Label>
              <Input 
                id="email" 
                type="email" 
                placeholder="nama@email.com" 
                value={email} 
                onChange={(e) => setEmail(e.target.value)} 
                className="h-11 bg-white border-slate-300 rounded-2xl focus:ring-primary/20 focus:border-primary transition-all px-4"
                required 
              />
            </div>
            <div className="space-y-1.5">
              <div className="flex items-center justify-between px-1">
                <Label htmlFor="password" className="text-[10px] font-bold uppercase tracking-widest text-slate-400">Password</Label>
                <button 
                  type="button"
                  onClick={() => setIsResetModalOpen(true)}
                  className="text-[10px] font-bold uppercase tracking-widest text-primary hover:underline transition-all"
                >
                  Lupa Password?
                </button>
              </div>
              <div className="relative">
                <Input 
                  id="password" 
                  type={showPassword ? "text" : "password"} 
                  value={password} 
                  onChange={(e) => setPassword(e.target.value)} 
                  className="h-11 bg-white border-slate-300 rounded-2xl focus:ring-primary/20 focus:border-primary transition-all px-4"
                  required 
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 hover:text-primary transition-colors"
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>
            <Button type="submit" className="w-full h-12 bg-primary hover:bg-primary/90 text-primary-foreground font-bold rounded-2xl shadow-lg shadow-primary/20 transition-all active:scale-95 text-lg mt-2" disabled={isLoading}>
              {isLoading ? <Loader2 className="animate-spin mr-2 h-5 w-5" /> : null}
              Masuk Sekarang
            </Button>
          </form>

          <div className="text-center space-y-3 pt-6">
            <p className="text-sm text-slate-400 font-medium">
              Belum punya akun?{' '}
              <Link href="/register" className="text-primary font-bold hover:underline">
                Daftar Gratis
              </Link>
            </p>
            <Link href="/" className="text-xs text-slate-300 hover:text-slate-500 font-bold flex items-center justify-center gap-1 transition-colors">
              Kembali ke Beranda
            </Link>
          </div>
        </div>
      </div>

      {/* Right Side: Illustration */}
      <div className="hidden lg:flex flex-1 relative items-center justify-center p-16 overflow-hidden">
        {/* Seamless Gradient Background */}
        <div className="absolute inset-0 bg-gradient-to-r from-white via-white to-primary/5" />
        
        {/* Decorative Blobs */}
        <div className="absolute top-[-10%] right-[-10%] w-[70%] h-[70%] bg-primary/10 rounded-full blur-[120px] opacity-60" />
        <div className="absolute bottom-[-10%] right-[10%] w-[60%] h-[60%] bg-secondary/15 rounded-full blur-[120px] opacity-60" />
        
        <div className="relative z-10 w-full flex flex-col items-center text-center space-y-12 animate-in fade-in zoom-in-95 duration-700">
          <FinanceIllustration />
          <div className="max-w-md space-y-4">
            <h2 className="text-3xl font-headline font-bold text-slate-800 leading-tight">
              Tabungan cerdas dimulai dari <br/><span className="text-primary">langkah kecil hari ini.</span>
            </h2>
            <div className="flex items-center justify-center gap-2 text-primary/60 font-bold uppercase tracking-widest text-[10px]">
              <Sparkles className="w-4 h-4" />
              MoneyMate Analyst
            </div>
          </div>
        </div>
      </div>

      {/* Reset Password Modal */}
      <Dialog open={isResetModalOpen} onOpenChange={setIsResetModalOpen}>
        <DialogContent className="sm:max-w-md rounded-[2.5rem] border-none shadow-2xl">
          <DialogHeader className="items-center text-center">
            <div className="w-16 h-16 bg-secondary/30 rounded-3xl flex items-center justify-center mb-4">
              <KeyRound className="w-8 h-8 text-secondary-foreground" />
            </div>
            <DialogTitle className="text-2xl font-headline font-bold text-slate-800">Lupa Password?</DialogTitle>
            <DialogDescription className="font-medium text-slate-500">
              Masukkan email Anda dan kami akan mengirimkan link untuk mengatur ulang password.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label htmlFor="reset-email" className="text-[10px] font-bold uppercase tracking-widest text-slate-400 ml-1">Alamat Email</Label>
              <Input 
                id="reset-email" 
                type="email" 
                placeholder="nama@email.com" 
                value={resetEmail}
                onChange={(e) => setResetEmail(e.target.value)}
                className="h-12 rounded-2xl border-slate-100 focus:ring-secondary/20 focus:border-secondary transition-all"
              />
            </div>
          </div>
          <DialogFooter>
            <Button 
              className="w-full h-12 bg-slate-900 hover:bg-slate-800 text-white font-bold rounded-2xl shadow-lg transition-all active:scale-95"
              onClick={handleResetPassword}
              disabled={isResetting || !resetEmail}
            >
              {isResetting ? <Loader2 className="animate-spin mr-2 h-5 w-5" /> : null}
              Kirim Link Reset
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
