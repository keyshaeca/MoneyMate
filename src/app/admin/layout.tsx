"use client";

import { useAuth } from '@/lib/auth-context';
import { useRouter } from 'next/navigation';
import { useEffect } from 'react';
import { DashboardSidebar } from '@/components/dashboard-sidebar';
import { Loader2, AlertCircle } from 'lucide-react';
import { SidebarProvider, SidebarTrigger } from '@/components/ui/sidebar';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  const { user, profile, loading } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (!loading) {
      if (!user) {
        router.push('/login');
      } else if (profile?.role !== 'admin') {
        router.push('/dashboard');
      }
    }
  }, [user, profile, loading, router]);

  if (loading || !user || profile?.role !== 'admin') {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <Loader2 className="w-10 h-10 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <SidebarProvider>
      <div className="flex min-h-screen w-full bg-[#FFF0F5]">
        <DashboardSidebar />
        
        <div className="flex-1 flex flex-col">
          <header className="sticky top-0 z-40 flex h-16 shrink-0 items-center justify-between border-b border-slate-200 bg-white/80 backdrop-blur px-6">
            <div className="flex items-center gap-4">
              <SidebarTrigger className="text-slate-600 hover:text-primary" />
              <span className="font-headline font-bold text-lg text-slate-800">MoneyMate Admin</span>
            </div>
            <div className="flex items-center gap-3">
              <div className="hidden md:flex flex-col items-end">
                <span className="text-[10px] text-muted-foreground uppercase font-bold tracking-widest">Admin</span>
                <span className="text-xs font-bold">{profile?.name}</span>
              </div>
              <Avatar className="w-8 h-8">
                <AvatarImage src={profile?.photoURL} />
                <AvatarFallback className="bg-primary text-primary-foreground text-[10px] font-bold">
                  {profile?.name?.charAt(0)}
                </AvatarFallback>
              </Avatar>
            </div>
          </header>

          <main className="flex-1 p-6 md:p-10 overflow-y-auto">
            <div className="max-w-6xl mx-auto space-y-8">
              <div className="bg-primary/10 border border-primary/20 rounded-xl p-4 flex items-center gap-3">
                <AlertCircle className="text-primary w-5 h-5" />
                <p className="text-sm font-medium text-slate-700">Anda berada di Dashboard Administrator. Berhati-hatilah saat mengelola data user.</p>
              </div>
              {children}
            </div>
          </main>
        </div>
      </div>
    </SidebarProvider>
  );
}