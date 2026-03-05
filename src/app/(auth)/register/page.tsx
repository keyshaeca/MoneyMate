"use client";

import { useState } from 'react';
import { createUserWithEmailAndPassword, signOut } from 'firebase/auth';
import { setDoc, doc } from 'firebase/firestore';
import { auth, db } from '@/lib/firebase';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardHeader, CardTitle, CardDescription, CardContent, CardFooter } from '@/components/ui/card';
import { useToast } from '@/hooks/use-toast';
import { Wallet, Loader2, Eye, EyeOff } from 'lucide-react';
import Link from 'next/link';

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
        title: "Registrasi Berhasil! 🥳", 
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
    <div className="min-h-screen flex items-center justify-center p-6 bg-background">
      <Card className="w-full max-w-md border-primary/10 shadow-2xl bg-card rounded-[2.5rem] p-4 pastel-shadow">
        <CardHeader className="space-y-4 text-center">
          <div className="mx-auto w-14 h-14 bg-secondary rounded-2xl flex items-center justify-center shadow-lg shadow-secondary/20">
            <Wallet className="text-secondary-foreground w-8 h-8" />
          </div>
          <div className="space-y-2">
            <CardTitle className="text-3xl font-headline font-bold text-slate-800">Daftar MoneyMate</CardTitle>
            <CardDescription className="text-slate-500">
              Mulai perjalanan finansial bahagiamu hari ini!
            </CardDescription>
          </div>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleRegister} className="space-y-5">
            <div className="space-y-2">
              <Label htmlFor="name" className="text-slate-600 ml-2">Nama Lengkap</Label>
              <Input 
                id="name" 
                placeholder="Siapa namamu?" 
                value={name} 
                onChange={(e) => setName(e.target.value)} 
                required 
                className="bg-white border-primary/10 h-12 rounded-full px-5 focus:ring-primary/30"
              />
            </div>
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
                  placeholder="Minimal 6 karakter ya"
                  value={password} 
                  onChange={(e) => setPassword(e.target.value)} 
                  required 
                  minLength={6}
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
              {isLoading ? <Loader2 className="animate-spin" /> : "Buat Akun Sekarang ✨"}
            </Button>
          </form>
        </CardContent>
        <CardFooter className="flex flex-col space-y-4">
          <div className="text-sm text-center text-slate-500">
            Sudah punya akun?{' '}
            <Link href="/login" className="text-primary font-bold hover:underline">
              Masuk di sini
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