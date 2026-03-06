"use client";

import { useRef, useState, useEffect } from 'react';
import { useAuth } from '@/lib/auth-context';
import { auth, db } from '@/lib/firebase';
import { signOut } from 'firebase/auth';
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
  Trash2,
  X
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
import { useToast } from '@/hooks/use-toast';
import { createPortal } from 'react-dom';

export function UserNav() {
  const { profile } = useAuth();
  const router = useRouter();
  const { toast } = useToast();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [isUploading, setIsUploading] = useState(false);
  const [isPreviewOpen, setIsPreviewOpen] = useState(false);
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

  // Render the preview overlay using a Portal to ensure it covers the entire screen on mobile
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
            <DropdownMenuItem 
              onSelect={(e) => {
                handleUploadClick();
              }}
            >
              <Camera className="mr-2 h-4 w-4" />
              <span>{profile?.photoURL ? 'Ganti Foto' : 'Tambah Foto'}</span>
            </DropdownMenuItem>
            {profile?.photoURL && (
              <DropdownMenuItem 
                onSelect={(e) => {
                  // Ensure dropdown closes before triggering portal overlay
                  setTimeout(() => setIsPreviewOpen(true), 150);
                }}
              >
                <Eye className="mr-2 h-4 w-4" />
                <span>Lihat Foto</span>
              </DropdownMenuItem>
            )}
            {profile?.photoURL && (
              <DropdownMenuItem 
                onSelect={(e) => {
                  handleDeletePhoto();
                }} 
                className="text-destructive focus:text-destructive"
              >
                <Trash2 className="mr-2 h-4 w-4" />
                <span>Hapus Foto</span>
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

      {previewOverlay}
    </div>
  );
}
