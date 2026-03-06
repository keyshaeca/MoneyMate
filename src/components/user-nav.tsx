"use client";

import { useRef, useState, useEffect } from 'react';
import { useAuth } from '@/lib/auth-context';
import { auth, db } from '@/lib/firebase';
import { signOut, updatePassword, reauthenticateWithCredential, EmailAuthProvider } from 'firebase/auth';
import { doc, updateDoc } from 'firebase/firestore';
import { useRouter } from 'next/navigation';
import { 
  User, 
  LogOut, 
  Camera, 
  Loader2,
  LayoutDashboard,
  ShieldCheck,
  Eye,
  EyeOff,
  Trash2,
  X,
  Lock,
  KeyRound,
  ShieldAlert
} from 'lucide-react';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from '@/components/ui/dialog';
import { useToast } from '@/hooks/use-toast';
import { createPortal } from 'react-dom';

export function UserNav() {
  const { profile } = useAuth();
  const router = useRouter();
  const { toast } = useToast();
  const fileInputRef = useRef<HTMLInputElement>(null);
  
  // States for Profile Photo
  const [isUploading, setIsUploading] = useState(false);
  const [isPreviewOpen, setIsPreviewOpen] = useState(false);
  
  // States for PIN
  const [isPinModalOpen, setIsPinModalOpen] = useState(false);
  const [newPin, setNewPin] = useState('');
  const [showNewPin, setShowNewPin] = useState(false);
  const [isSavingPin, setIsSavingPin] = useState(false);
  
  // States for Password
  const [isPasswordModalOpen, setIsPasswordModalOpen] = useState(false);
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [isSavingPassword, setIsSavingPassword] = useState(false);

  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  const handleLogout = async () => {
    await signOut(auth);
    router.push('/login');
  };

  const handleUploadClick = () => {
    fileInputRef.current?.click();
  };

  const handleDeletePhoto = async () => {
    if (!profile) return;
    try {
      await updateDoc(doc(db, 'users', profile.uid), {
        photoURL: ""
      });
      toast({ title: "Berhasil", description: "Foto profil telah dihapus." });
    } catch (error) {
      toast({ variant: "destructive", title: "Gagal", description: "Gagal menghapus foto." });
    }
  };

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !profile) return;

    if (!file.type.startsWith('image/')) {
      toast({ variant: "destructive", title: "Format Salah", description: "Silakan pilih file gambar." });
      return;
    }

    if (file.size > 800 * 1024) {
      toast({ variant: "destructive", title: "File Terlalu Besar", description: "Maksimal ukuran gambar adalah 800KB." });
      return;
    }

    setIsUploading(true);
    const reader = new FileReader();
    reader.onloadend = async () => {
      const base64String = reader.result as string;
      try {
        await updateDoc(doc(db, 'users', profile.uid), {
          photoURL: base64String
        });
        toast({ title: "Berhasil", description: "Foto profil telah diperbarui." });
      } catch (error) {
        toast({ variant: "destructive", title: "Gagal", description: "Gagal menyimpan foto." });
      } finally {
        setIsUploading(false);
      }
    };
    reader.readAsDataURL(file);
  };

  const handleSavePin = async () => {
    if (!profile) return;
    if (newPin.length !== 4 || isNaN(Number(newPin))) {
      toast({ variant: "destructive", title: "Format Salah", description: "PIN harus berupa 4 digit angka." });
      return;
    }

    setIsSavingPin(true);
    try {
      await updateDoc(doc(db, 'users', profile.uid), {
        pin: newPin
      });
      toast({ title: "Berhasil", description: "PIN keamanan telah diperbarui." });
      setIsPinModalOpen(false);
      setNewPin('');
      setShowNewPin(false);
    } catch (error) {
      toast({ variant: "destructive", title: "Gagal", description: "Gagal menyimpan PIN." });
    } finally {
      setIsSavingPin(false);
    }
  };

  const handleRemovePin = async () => {
    if (!profile) return;
    setIsSavingPin(true);
    try {
      await updateDoc(doc(db, 'users', profile.uid), {
        pin: ""
      });
      toast({ title: "Berhasil", description: "PIN keamanan telah dihapus." });
      setIsPinModalOpen(false);
      setNewPin('');
      setShowNewPin(false);
    } catch (error) {
      toast({ variant: "destructive", title: "Gagal", description: "Gagal menghapus PIN." });
    } finally {
      setIsSavingPin(false);
    }
  };

  const handleChangePassword = async () => {
    if (!currentPassword) {
      toast({ variant: "destructive", title: "Data Kurang", description: "Silakan masukkan password saat ini." });
      return;
    }
    if (newPassword.length < 6) {
      toast({ variant: "destructive", title: "Terlalu Pendek", description: "Password baru minimal 6 karakter." });
      return;
    }
    if (newPassword !== confirmPassword) {
      toast({ variant: "destructive", title: "Mismatched", description: "Konfirmasi password tidak cocok." });
      return;
    }

    const user = auth.currentUser;
    if (!user || !user.email) return;

    setIsSavingPassword(true);
    try {
      // Re-authenticate the user first to avoid 'requires-recent-login' error
      const credential = EmailAuthProvider.credential(user.email, currentPassword);
      await reauthenticateWithCredential(user, credential);
      
      // If re-authentication successful, update the password
      await updatePassword(user, newPassword);
      
      toast({ title: "Berhasil", description: "Password Anda telah diperbarui." });
      setIsPasswordModalOpen(false);
      setCurrentPassword('');
      setNewPassword('');
      setConfirmPassword('');
    } catch (error: any) {
      console.error(error);
      let errorMessage = "Gagal mengubah password.";
      if (error.code === 'auth/wrong-password' || error.code === 'auth/invalid-credential') {
        errorMessage = "Password saat ini salah.";
      } else if (error.code === 'auth/too-many-requests') {
        errorMessage = "Terlalu banyak percobaan. Coba lagi nanti.";
      }
      
      toast({ 
        variant: "destructive", 
        title: "Gagal", 
        description: errorMessage 
      });
    } finally {
      setIsSavingPassword(false);
    }
  };

  const previewOverlay = isPreviewOpen && mounted ? createPortal(
    <div 
      className="fixed inset-0 z-[9999] bg-black/95 flex flex-col items-center justify-center p-4 animate-in fade-in duration-300 backdrop-blur-sm"
      style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0 }}
      onClick={() => setIsPreviewOpen(false)}
    >
      <div 
        className="relative max-w-sm w-full aspect-square bg-white rounded-3xl overflow-hidden border-[12px] border-white shadow-2xl animate-in zoom-in-95 duration-300"
        onClick={(e) => e.stopPropagation()}
      >
        <img 
          src={profile?.photoURL} 
          alt="Profil Preview" 
          className="w-full h-full object-cover"
        />
        <button 
          onClick={() => setIsPreviewOpen(false)}
          className="absolute top-4 right-4 bg-black/40 text-white p-2 rounded-full hover:bg-black/60 transition-colors z-[10000] backdrop-blur-md"
        >
          <X className="w-5 h-5" />
        </button>
      </div>
      <div className="mt-8 text-center space-y-2 animate-in slide-in-from-bottom-4 duration-500 delay-150">
        <h3 className="text-white font-headline font-bold text-2xl tracking-tight">{profile?.name}</h3>
        <p className="text-white/60 text-sm font-medium">{profile?.email}</p>
      </div>
      <Button 
        variant="outline" 
        className="mt-10 rounded-full px-10 h-12 bg-white/10 text-white border-white/20 hover:bg-white/20 transition-all active:scale-95 font-bold"
        onClick={() => setIsPreviewOpen(false)}
      >
        Tutup Preview
      </Button>
    </div>,
    document.body
  ) : null;

  return (
    <div className="flex items-center gap-4">
      <input 
        type="file" 
        ref={fileInputRef} 
        className="hidden" 
        accept="image/*" 
        onChange={handleFileChange}
      />
      
      <div className="hidden md:flex flex-col items-end">
        <span className="text-[10px] text-muted-foreground uppercase font-bold tracking-widest">
          {profile?.role === 'admin' ? 'Administrator' : 'Selamat Datang'}
        </span>
        <span className="text-xs font-bold">{profile?.name}</span>
      </div>

      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button variant="ghost" className="relative h-10 w-10 rounded-full p-0 border-2 border-primary/20 hover:border-primary transition-colors overflow-hidden">
            <Avatar className="h-full w-full overflow-hidden rounded-full">
              <AvatarImage src={profile?.photoURL} alt={profile?.name} className="object-cover w-full h-full" />
              <AvatarFallback className="bg-secondary text-secondary-foreground font-bold text-xs w-full h-full flex items-center justify-center">
                {profile?.name?.charAt(0) || 'U'}
              </AvatarFallback>
            </Avatar>
            {isUploading && (
              <div className="absolute inset-0 flex items-center justify-center bg-black/20 rounded-full">
                <Loader2 className="h-4 w-4 animate-spin text-white" />
              </div>
            )}
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent className="w-56" align="end" forceMount>
          <DropdownMenuLabel className="font-normal">
            <div className="flex flex-col space-y-1">
              <p className="text-sm font-bold leading-none">{profile?.name}</p>
              <p className="text-xs leading-none text-muted-foreground">{profile?.email}</p>
            </div>
          </DropdownMenuLabel>
          <DropdownMenuSeparator />
          <DropdownMenuGroup>
            <DropdownMenuItem onSelect={() => router.push(profile?.role === 'admin' ? '/admin' : '/dashboard')}>
              {profile?.role === 'admin' ? <ShieldCheck className="mr-2 h-4 w-4" /> : <LayoutDashboard className="mr-2 h-4 w-4" />}
              <span>Dashboard</span>
            </DropdownMenuItem>
            <DropdownMenuItem onSelect={() => setIsPinModalOpen(true)}>
              <KeyRound className="mr-2 h-4 w-4" />
              <span>{profile?.pin ? 'Ubah PIN' : 'Pasang PIN'}</span>
            </DropdownMenuItem>
            <DropdownMenuItem onSelect={() => setIsPasswordModalOpen(true)}>
              <Lock className="mr-2 h-4 w-4" />
              <span>Ganti Password</span>
            </DropdownMenuItem>
            <DropdownMenuItem onSelect={handleUploadClick}>
              <Camera className="mr-2 h-4 w-4" />
              <span>{profile?.photoURL ? 'Ganti Foto' : 'Tambah Foto'}</span>
            </DropdownMenuItem>
            {profile?.photoURL && (
              <DropdownMenuItem 
                onSelect={() => setTimeout(() => setIsPreviewOpen(true), 150)}
              >
                <Eye className="mr-2 h-4 w-4" />
                <span>Lihat Foto</span>
              </DropdownMenuItem>
            )}
          </DropdownMenuGroup>
          <DropdownMenuSeparator />
          <DropdownMenuItem onSelect={handleLogout} className="text-destructive focus:text-destructive">
            <LogOut className="mr-2 h-4 w-4" />
            <span>Logout</span>
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>

      {/* PIN Security Modal */}
      <Dialog open={isPinModalOpen} onOpenChange={(open) => {
        setIsPinModalOpen(open);
        if (!open) {
          setShowNewPin(false);
          setNewPin('');
        }
      }}>
        <DialogContent className="sm:max-w-md rounded-[2rem]">
          <DialogHeader>
            <div className="w-12 h-12 bg-primary/20 rounded-2xl flex items-center justify-center mb-4">
              <ShieldCheck className="w-6 h-6 text-primary" />
            </div>
            <DialogTitle className="text-2xl font-headline font-bold text-slate-800">Keamanan PIN</DialogTitle>
            <DialogDescription className="font-medium text-slate-400">
              Pasang 4 digit PIN untuk melindungi akses ke dashboard Anda.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <label className="text-[10px] font-bold uppercase tracking-widest text-slate-400">4-Digit PIN</label>
              <div className="relative">
                <Input 
                  type={showNewPin ? "text" : "password"} 
                  maxLength={4} 
                  placeholder="****" 
                  className="text-center text-3xl tracking-[1.5rem] h-16 rounded-2xl border-slate-100 focus:ring-primary/20 pr-12"
                  value={newPin}
                  onChange={(e) => setNewPin(e.target.value.replace(/\D/g, ''))}
                />
                <button
                  type="button"
                  onClick={() => setShowNewPin(!showNewPin)}
                  className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-300 hover:text-primary transition-colors focus:outline-none"
                  title={showNewPin ? "Sembunyikan PIN" : "Tampilkan PIN"}
                >
                  {showNewPin ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                </button>
              </div>
            </div>
          </div>
          <DialogFooter className="flex-col sm:flex-row gap-3">
            {profile?.pin && (
              <Button 
                variant="ghost" 
                className="text-destructive hover:bg-destructive/10 font-bold rounded-2xl h-12"
                onClick={handleRemovePin}
                disabled={isSavingPin}
              >
                Hapus PIN
              </Button>
            )}
            <Button 
              className="bg-primary text-primary-foreground font-bold rounded-2xl h-12 flex-1"
              onClick={handleSavePin}
              disabled={isSavingPin || newPin.length !== 4}
            >
              {isSavingPin ? <Loader2 className="animate-spin h-4 w-4 mr-2" /> : null}
              Simpan Keamanan
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Password Change Modal */}
      <Dialog open={isPasswordModalOpen} onOpenChange={(open) => {
        setIsPasswordModalOpen(open);
        if (!open) {
          setCurrentPassword('');
          setNewPassword('');
          setConfirmPassword('');
          setShowPassword(false);
        }
      }}>
        <DialogContent className="sm:max-w-md rounded-[2rem]">
          <DialogHeader>
            <div className="w-12 h-12 bg-secondary/30 rounded-2xl flex items-center justify-center mb-4">
              <KeyRound className="w-6 h-6 text-secondary-foreground" />
            </div>
            <DialogTitle className="text-2xl font-headline font-bold text-slate-800">Ganti Password</DialogTitle>
            <DialogDescription className="font-medium text-slate-400">
              Konfirmasi password lama Anda untuk menggantinya dengan yang baru.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <label className="text-[10px] font-bold uppercase tracking-widest text-slate-400">Password Saat Ini</label>
              <Input 
                type="password" 
                placeholder="Password lama Anda" 
                className="h-12 rounded-2xl border-slate-100 focus:ring-secondary/20"
                value={currentPassword}
                onChange={(e) => setCurrentPassword(e.target.value)}
              />
            </div>
            <div className="space-y-2">
              <label className="text-[10px] font-bold uppercase tracking-widest text-slate-400">Password Baru</label>
              <div className="relative">
                <Input 
                  type={showPassword ? "text" : "password"} 
                  placeholder="Minimal 6 karakter" 
                  className="h-12 rounded-2xl border-slate-100 focus:ring-secondary/20 pr-12"
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-300 hover:text-secondary-foreground transition-colors focus:outline-none"
                >
                  {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                </button>
              </div>
            </div>
            <div className="space-y-2">
              <label className="text-[10px] font-bold uppercase tracking-widest text-slate-400">Konfirmasi Password Baru</label>
              <Input 
                type={showPassword ? "text" : "password"} 
                placeholder="Ulangi password baru" 
                className="h-12 rounded-2xl border-slate-100 focus:ring-secondary/20"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
              />
            </div>
          </div>
          <DialogFooter>
            <Button 
              className="w-full bg-slate-900 hover:bg-slate-800 text-white font-bold rounded-2xl h-12"
              onClick={handleChangePassword}
              disabled={isSavingPassword || !currentPassword || !newPassword || newPassword !== confirmPassword}
            >
              {isSavingPassword ? <Loader2 className="animate-spin h-4 w-4 mr-2" /> : null}
              Perbarui Password
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {previewOverlay}
    </div>
  );
}
