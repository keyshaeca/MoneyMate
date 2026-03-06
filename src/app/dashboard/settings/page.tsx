"use client";

import { useState } from 'react';
import { doc, updateDoc } from 'firebase/firestore';
import { db } from '@/lib/firebase';
import { useAuth, AppTheme } from '@/lib/auth-context';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useToast } from '@/hooks/use-toast';
import { User, Palette, Loader2, Check, Sparkles } from 'lucide-react';
import { cn } from '@/lib/utils';

const THEME_OPTIONS: { id: AppTheme; name: string; color: string }[] = [
  { id: 'pink', name: 'Pink Blossom', color: 'bg-[#FFD1DC]' },
  { id: 'mint', name: 'Mint Fresh', color: 'bg-[#E0FFF0]' },
  { id: 'lavender', name: 'Lavender Dream', color: 'bg-[#E6E6FA]' },
  { id: 'ocean', { name: 'Ocean Blue', color: 'bg-[#D1EAF0]' }, id: 'ocean' as AppTheme },
  { id: 'slate', name: 'Slate Cool', color: 'bg-[#DDE2E5]' },
  { id: 'peach', name: 'Sunset Peach', color: 'bg-[#FFDAB9]' },
];

// Re-defining for correct type handling in map
const THEMES: { id: AppTheme; name: string; color: string }[] = [
  { id: 'pink', name: 'Pink Blossom', color: 'bg-[#FFD1DC]' },
  { id: 'mint', name: 'Mint Fresh', color: 'bg-[#E0FFF0]' },
  { id: 'lavender', name: 'Lavender Dream', color: 'bg-[#E6E6FA]' },
  { id: 'ocean', name: 'Ocean Blue', color: 'bg-[#D1EAF0]' },
  { id: 'slate', name: 'Slate Cool', color: 'bg-[#DDE2E5]' },
  { id: 'peach', name: 'Sunset Peach', color: 'bg-[#FFDAB9]' },
];

export default function SettingsPage() {
  const { profile } = useAuth();
  const { toast } = useToast();
  
  const [name, setName] = useState(profile?.name || '');
  const [isUpdatingName, setIsUpdatingName] = useState(false);
  const [isUpdatingTheme, setIsUpdatingTheme] = useState<string | null>(null);

  const handleUpdateName = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!profile) return;
    if (!name.trim()) {
      toast({ variant: "destructive", title: "Error", description: "Nama tidak boleh kosong." });
      return;
    }

    setIsUpdatingName(true);
    try {
      await updateDoc(doc(db, 'users', profile.uid), {
        name: name.trim()
      });
      toast({ title: "Berhasil", description: "Nama tampilan telah diperbarui." });
    } catch (error) {
      toast({ variant: "destructive", title: "Gagal", description: "Gagal memperbarui nama." });
    } finally {
      setIsUpdatingName(false);
    }
  };

  const handleUpdateTheme = async (themeId: AppTheme) => {
    if (!profile) return;
    setIsUpdatingTheme(themeId);
    try {
      await updateDoc(doc(db, 'users', profile.uid), {
        theme: themeId
      });
      toast({ title: "Tema Diganti", description: `Sekarang menggunakan tema ${themeId.charAt(0).toUpperCase() + themeId.slice(1)}.` });
    } catch (error) {
      toast({ variant: "destructive", title: "Gagal", description: "Gagal mengganti tema." });
    } finally {
      setIsUpdatingTheme(null);
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
      <div>
        <h1 className="text-3xl font-headline font-bold flex items-center gap-3 text-slate-800">
          <Settings className="text-primary w-8 h-8" />
          Pengaturan
        </h1>
        <p className="text-slate-500 mt-1 font-medium italic">Personalisasi MoneyMate sesuai seleramu! ✨</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        {/* Profile Settings */}
        <Card className="bg-white border-none shadow-sm rounded-[2rem] overflow-hidden">
          <CardHeader>
            <div className="w-12 h-12 bg-primary/20 rounded-2xl flex items-center justify-center mb-2">
              <User className="text-primary w-6 h-6" />
            </div>
            <CardTitle>Profil Anda</CardTitle>
            <CardDescription>Ubah informasi dasar akun Anda.</CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleUpdateName} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="name">Nama Tampilan</Label>
                <Input 
                  id="name" 
                  value={name} 
                  onChange={(e) => setName(e.target.value)}
                  className="rounded-xl border-slate-100 focus:ring-primary/20"
                />
              </div>
              <div className="space-y-2">
                <Label>Email</Label>
                <Input 
                  value={profile?.email} 
                  disabled 
                  className="rounded-xl bg-slate-50 border-none text-slate-400"
                />
              </div>
              <Button 
                type="submit" 
                className="w-full bg-primary hover:bg-primary/90 text-primary-foreground font-bold rounded-xl"
                disabled={isUpdatingName || name === profile?.name}
              >
                {isUpdatingName ? <Loader2 className="animate-spin mr-2 h-4 w-4" /> : null}
                Simpan Perubahan
              </Button>
            </form>
          </CardContent>
        </Card>

        {/* Theme Settings */}
        <Card className="bg-white border-none shadow-sm rounded-[2rem] overflow-hidden">
          <CardHeader>
            <div className="w-12 h-12 bg-secondary/30 rounded-2xl flex items-center justify-center mb-2">
              <Palette className="text-secondary-foreground w-6 h-6" />
            </div>
            <CardTitle>Tema Warna</CardTitle>
            <CardDescription>Pilih suasana warna yang paling nyaman.</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-2 gap-3">
              {THEMES.map((theme) => (
                <button
                  key={theme.id}
                  onClick={() => handleUpdateTheme(theme.id)}
                  className={cn(
                    "relative group p-4 rounded-2xl border-2 transition-all flex flex-col items-center gap-2",
                    profile?.theme === theme.id || (!profile?.theme && theme.id === 'pink')
                      ? "border-primary bg-white shadow-md"
                      : "border-slate-50 hover:border-slate-200 bg-slate-50/50"
                  )}
                  disabled={!!isUpdatingTheme}
                >
                  <div className={cn("w-10 h-10 rounded-full shadow-inner", theme.color)} />
                  <span className="text-xs font-bold text-slate-700">{theme.name}</span>
                  
                  {(profile?.theme === theme.id || (!profile?.theme && theme.id === 'pink')) && (
                    <div className="absolute top-2 right-2 w-5 h-5 bg-primary text-primary-foreground rounded-full flex items-center justify-center">
                      <Check className="w-3 h-3" />
                    </div>
                  )}
                  
                  {isUpdatingTheme === theme.id && (
                    <div className="absolute inset-0 bg-white/50 rounded-2xl flex items-center justify-center">
                      <Loader2 className="w-5 h-5 animate-spin text-primary" />
                    </div>
                  )}
                </button>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="bg-primary/5 rounded-[2.5rem] p-8 text-center border border-primary/10">
        <div className="flex justify-center mb-4">
          <Sparkles className="text-primary w-10 h-10 animate-pulse" />
        </div>
        <h3 className="text-xl font-headline font-bold text-slate-800 mb-2">Semua Sudah Beres?</h3>
        <p className="text-slate-500 font-medium max-w-md mx-auto">
          MoneyMate akan mengingat pilihanmu di semua perangkat. Selamat menikmati pengalaman finansial yang lebih berwarna!
        </p>
      </div>
    </div>
  );
}
