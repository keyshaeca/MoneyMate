"use client";

import { useRef, useState } from 'react';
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
  Trash2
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
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

export function UserNav() {
  const { profile } = useAuth();
  const router = useRouter();
  const { toast } = useToast();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [isUploading, setIsUploading] = useState(false);
  const [isPreviewOpen, setIsPreviewOpen] = useState(false);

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
            <DropdownMenuItem onSelect={handleUploadClick}>
              <Camera className="mr-2 h-4 w-4" />
              <span>{profile?.photoURL ? 'Ganti Foto' : 'Tambah Foto'}</span>
            </DropdownMenuItem>
            {profile?.photoURL && (
              <DropdownMenuItem 
                onSelect={(e) => {
                  e.preventDefault();
                  setIsPreviewOpen(true);
                }}
              >
                <Eye className="mr-2 h-4 w-4" />
                <span>Lihat Foto</span>
              </DropdownMenuItem>
            )}
            {profile?.photoURL && (
              <DropdownMenuItem onSelect={handleDeletePhoto} className="text-destructive focus:text-destructive">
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

      <Dialog open={isPreviewOpen} onOpenChange={setIsPreviewOpen}>
        <DialogContent className="sm:max-w-md bg-white border-none shadow-2xl rounded-3xl overflow-hidden">
          <DialogHeader>
            <DialogTitle className="text-center font-headline">Pratinjau Foto</DialogTitle>
          </DialogHeader>
          <div className="flex items-center justify-center py-6">
            <div className="w-64 h-64 rounded-full overflow-hidden border-4 border-primary/20 shadow-xl relative">
              <Avatar className="w-full h-full rounded-full overflow-hidden">
                <AvatarImage src={profile?.photoURL} className="object-cover w-full h-full" />
                <AvatarFallback className="bg-secondary text-secondary-foreground text-4xl font-bold w-full h-full flex items-center justify-center">
                  {profile?.name?.charAt(0) || 'U'}
                </AvatarFallback>
              </Avatar>
            </div>
          </div>
          <div className="flex justify-center pb-2">
            <Button onClick={() => setIsPreviewOpen(false)} variant="outline" className="rounded-full">
              Tutup
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
