"use client";

import { useRef, useState } from 'react';
import { useAuth } from '@/lib/auth-context';
import { auth, db } from '@/lib/firebase';
import { signOut } from 'firebase/auth';
import { doc, updateDoc } from 'firebase/firestore';
import { useRouter, usePathname } from 'next/navigation';
import { 
  Wallet, 
  LayoutDashboard, 
  ArrowLeftRight, 
  BrainCircuit, 
  Users, 
  LogOut,
  ChevronRight,
  Camera,
  Loader2,
  Eye,
  Trash2,
  X,
  BarChart3,
  BellRing,
  Calculator
} from 'lucide-react';
import Link from 'next/link';
import { cn } from '@/lib/utils';
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
} from "@/components/ui/sidebar";
import { Button } from '@/components/ui/button';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { useToast } from '@/hooks/use-toast';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

export function DashboardSidebar() {
  const { profile } = useAuth();
  const router = useRouter();
  const pathname = usePathname();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [isUploading, setIsUploading] = useState(false);
  const [isPreviewOpen, setIsPreviewOpen] = useState(false);
  const { toast } = useToast();

  const handleLogout = async () => {
    await signOut(auth);
    router.push('/login');
  };

  const handleAvatarClick = () => {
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
        toast({ variant: "destructive", title: "Gagal", description: "Gagal menyimpan foto ke database." });
      } finally {
        setIsUploading(false);
      }
    };
    reader.onerror = () => {
      toast({ variant: "destructive", title: "Error", description: "Gagal membaca file." });
      setIsUploading(false);
    };
    reader.readAsDataURL(file);
  };

  const isAdmin = profile?.role === 'admin';

  const userNavItems = [
    { name: 'Dashboard', href: '/dashboard', icon: LayoutDashboard },
    { name: 'Transaksi', href: '/dashboard/transactions', icon: ArrowLeftRight },
    { name: 'Grafik', href: '/dashboard/charts', icon: BarChart3 },
    { name: 'Tagihan', href: '/dashboard/bill-reminders', icon: BellRing },
    { name: 'Kalkulator', href: '/dashboard/calculator', icon: Calculator },
    { name: 'AI Insights', href: '/dashboard/ai-insights', icon: BrainCircuit },
  ];

  const adminNavItems = [
    { name: 'Admin Overview', href: '/admin', icon: LayoutDashboard },
    { name: 'Manajemen User', href: '/admin/users', icon: Users },
    { name: 'Semua Transaksi', href: '/admin/transactions', icon: ArrowLeftRight },
  ];

  const navItems = isAdmin ? adminNavItems : userNavItems;

  return (
    <>
      <Sidebar className="border-r bg-white">
        <SidebarHeader className="p-6">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-primary rounded-lg flex items-center justify-center shadow-sm">
              <Wallet className="text-primary-foreground w-6 h-6" />
            </div>
            <span className="text-xl font-bold tracking-tight">MoneyMate</span>
          </div>
        </SidebarHeader>

        <SidebarContent className="px-4">
          <SidebarGroup>
            <SidebarGroupLabel className="px-2 text-[10px] uppercase font-bold tracking-widest text-muted-foreground mb-4">
              Menu Utama
            </SidebarGroupLabel>
            <SidebarGroupContent>
              <SidebarMenu className="gap-1">
                {navItems.map((item) => {
                  const Icon = item.icon;
                  const isActive = pathname === item.href;
                  return (
                    <SidebarMenuItem key={item.name}>
                      <SidebarMenuButton 
                        asChild 
                        isActive={isActive}
                        className={cn(
                          "h-11 px-3 gap-3 rounded-lg transition-colors",
                          isActive 
                            ? "bg-primary text-primary-foreground hover:bg-primary/90 hover:text-primary-foreground" 
                            : "text-slate-600 hover:bg-slate-50 hover:text-primary-foreground/80"
                        )}
                      >
                        <Link href={item.href}>
                          <Icon className="w-4 h-4" />
                          <span className="font-semibold text-sm">{item.name}</span>
                          {isActive && <ChevronRight className="ml-auto w-3 h-3" />}
                        </Link>
                      </SidebarMenuButton>
                    </SidebarMenuItem>
                  );
                })}
              </SidebarMenu>
            </SidebarGroupContent>
          </SidebarGroup>
        </SidebarContent>

        <SidebarFooter className="p-6 space-y-4">
          <input 
            type="file" 
            ref={fileInputRef} 
            className="hidden" 
            accept="image/*" 
            onChange={handleFileChange}
          />
          
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <div 
                className="p-4 bg-slate-50 rounded-2xl border flex flex-col items-center text-center cursor-pointer hover:bg-slate-100 transition-colors group relative overflow-hidden"
              >
                <div className="relative mb-2">
                  <Avatar className="w-12 h-12 border-2 border-white shadow-sm shrink-0 overflow-hidden rounded-full">
                    <AvatarImage src={profile?.photoURL} className="object-cover w-full h-full" />
                    <AvatarFallback className="bg-secondary text-secondary-foreground font-bold text-lg w-full h-full flex items-center justify-center">
                      {profile?.name?.charAt(0) || 'U'}
                    </AvatarFallback>
                  </Avatar>
                  {isUploading ? (
                    <div className="absolute inset-0 flex items-center justify-center bg-black/20 rounded-full">
                      <Loader2 className="w-4 h-4 text-white animate-spin" />
                    </div>
                  ) : (
                    <div className="absolute inset-0 flex items-center justify-center bg-black/20 rounded-full opacity-0 group-hover:opacity-100 transition-opacity">
                      <Camera className="w-4 h-4 text-white" />
                    </div>
                  )}
                </div>

                <p className="font-bold text-slate-900 text-xs truncate w-full">{profile?.name || 'User'}</p>
                <span className="text-[9px] text-muted-foreground uppercase font-bold tracking-widest mt-1">{profile?.role}</span>
                
                <div className="absolute top-2 right-2 text-[8px] font-bold text-primary opacity-0 group-hover:opacity-100 transition-opacity">
                  Menu
                </div>
              </div>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-48">
              <DropdownMenuLabel className="text-xs">Opsi Profil</DropdownMenuLabel>
              <DropdownMenuSeparator />
              <DropdownMenuItem 
                onSelect={(e) => {
                  e.preventDefault();
                  handleAvatarClick();
                }} 
                className="cursor-pointer"
              >
                <Camera className="w-4 h-4 mr-2" />
                <span>{profile?.photoURL ? 'Ganti Foto' : 'Tambah Foto'}</span>
              </DropdownMenuItem>
              {profile?.photoURL && (
                <DropdownMenuItem 
                  onSelect={(e) => {
                    e.preventDefault();
                    setTimeout(() => setIsPreviewOpen(true), 100);
                  }} 
                  className="cursor-pointer"
                >
                  <Eye className="w-4 h-4 mr-2" />
                  <span>Lihat Foto</span>
                </DropdownMenuItem>
              )}
              {profile?.photoURL && (
                <DropdownMenuItem 
                  onSelect={(e) => {
                    e.preventDefault();
                    handleDeletePhoto();
                  }} 
                  className="cursor-pointer text-destructive focus:text-destructive"
                >
                  <Trash2 className="w-4 h-4 mr-2" />
                  <span>Hapus Foto</span>
                </DropdownMenuItem>
              )}
            </DropdownMenuContent>
          </DropdownMenu>

          <Button 
            variant="ghost" 
            className="w-full justify-start gap-3 rounded-lg hover:bg-destructive/10 hover:text-destructive text-slate-600 font-semibold h-10 px-3"
            onClick={handleLogout}
          >
            <LogOut className="w-4 h-4" />
            <span className="text-sm">Logout</span>
          </Button>
          <p className="text-[10px] text-slate-300 text-center flex items-center justify-center gap-1">
            MoneyMate v1.0
          </p>
        </SidebarFooter>
      </Sidebar>

      {isPreviewOpen && (
        <div 
          className="fixed inset-0 z-[9999] bg-black/90 flex flex-col items-center justify-center p-6 animate-in fade-in duration-300"
          onClick={() => setIsPreviewOpen(false)}
        >
          <div 
            className="relative max-w-lg w-full aspect-square bg-white rounded-full overflow-hidden border-8 border-white shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <img 
              src={profile?.photoURL} 
              alt="Profil Preview" 
              className="w-full h-full object-cover"
            />
            <button 
              onClick={() => setIsPreviewOpen(false)}
              className="absolute top-4 right-4 bg-black/50 text-white p-2 rounded-full hover:bg-black/70 transition-colors z-50"
            >
              <X className="w-6 h-6" />
            </button>
          </div>
          <p className="text-white mt-8 font-headline font-bold text-2xl">{profile?.name}</p>
          <Button 
            variant="outline" 
            className="mt-6 rounded-full px-8 bg-white/10 text-white border-white/20 hover:bg-white/20"
            onClick={() => setIsPreviewOpen(false)}
          >
            Tutup Preview
          </Button>
        </div>
      )}
    </>
  );
}
