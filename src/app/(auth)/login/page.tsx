"use client";

import { useState } from 'react';
import { signInWithEmailAndPassword } from 'firebase/auth';
import { auth } from '@/lib/firebase';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardHeader, CardTitle, CardDescription, CardContent, CardFooter } from '@/components/ui/card';
import { useToast } from '@/hooks/use-toast';
import { Wallet, Loader2, Eye, EyeOff } from 'lucide-react';
import Link from 'next/link';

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
      toast({ title: "Selamat datang!", description: "Anda berhasil masuk." });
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
    <div className="min-h-screen flex items-center justify-center p-6 bg-background">
      <Card className="w-full max-w-md border-primary/10 shadow-2xl bg-card rounded-[2.5rem] p-4 pastel-shadow">
        <CardHeader className="space-y-4 text-center">
          <div className="mx-auto w-14 h-14 bg-primary rounded-2xl flex items-center justify-center shadow-lg shadow-primary/20">
            <Wallet className="text-primary-foreground w-8 h-8" />
          </div>
          <div className="space-y-2">
            <CardTitle className="text-3xl font-headline font-bold text-slate-800">Hi, Apa Kabar?</CardTitle>
            <CardDescription className="text-slate-500">
              Masuk ke akun MoneyMate kamu yuk!
            </CardDescription>
          </div>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleLogin} className="space-y-5">
            <div className="space-y-2">
              <Label htmlFor="email" className="text-slate-600 ml-2">Email</Label>
              <Input 
                id="email" 
                type="email" 
                placeholder="nama@email.com" 
                value={email} 
                onChange={(e) => setEmail(e.target.value)} 
                required 
                className="bg-white border-primary/10 h-12 rounded-full px-5 focus:ring-primary/30"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="password" className="text-slate-600 ml-2">Password</Label>
              <div className="relative">
                <Input 
                  id="password" 
                  type={showPassword ? "text" : "password"} 
                  value={password} 
                  onChange={(e) => setPassword(e.target.value)} 
                  required 
                  className="bg-white border-primary/10 h-12 rounded-full px-5 pr-12 focus:ring-primary/30"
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
            <Button type="submit" className="w-full bg-primary h-12 text-lg rounded-full text-primary-foreground shadow-lg shadow-primary/20 hover:bg-primary/90" disabled={isLoading}>
              {isLoading ? <Loader2 className="animate-spin" /> : "Masuk Sekarang ✨"}
            </Button>
          </form>
        </CardContent>
        <CardFooter className="flex flex-col space-y-4">
          <div className="text-sm text-center text-slate-500">
            Belum punya akun?{' '}
            <Link href="/register" className="text-primary font-bold hover:underline">
              Daftar di sini
            </Link>
          </div>
          <Link href="/" className="text-xs text-center text-slate-400 hover:text-primary transition-colors">
            Kembali ke Beranda
          </Link>
        </CardFooter>
      </Card>
    </div>
  );
}