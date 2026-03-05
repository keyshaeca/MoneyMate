
"use client";

import { useAuth } from '@/lib/auth-context';
import { useRouter } from 'next/navigation';
import { useEffect } from 'react';
import { DashboardSidebar } from '@/components/dashboard-sidebar';
import { Loader2, Menu } from 'lucide-react';
import { SidebarProvider, SidebarTrigger } from '@/components/ui/sidebar';

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  const { user, profile, loading } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (!loading) {
      if (!user) {
        router.push('/login');
      } else if (profile?.role === 'admin') {
        router.push('/admin');
      }
    }
  }, [user, profile, loading, router]);

  if (loading || !user || profile?.role === 'admin') {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <Loader2 className="w-10 h-10 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <SidebarProvider>
      <div className="flex min-h-screen w-full bg-[#101315]">
        <DashboardSidebar />
        
        <div className="flex-1 flex flex-col">
          {/* Top Navbar for both Mobile and Desktop triggers */}
          <header className="sticky top-0 z-40 flex h-16 shrink-0 items-center justify-between border-b border-white/5 bg-card/50 backdrop-blur px-6">
            <div className="flex items-center gap-4">
              <SidebarTrigger className="text-muted-foreground hover:text-white" />
              <span className="font-headline font-bold text-lg md:hidden">MoneyMate</span>
            </div>
            <div className="flex items-center gap-4">
              <span className="hidden md:block text-sm text-muted-foreground font-medium">
                Selamat datang kembali, <span className="text-white">{profile?.name}</span>
              </span>
            </div>
          </header>

          <main className="flex-1 p-6 md:p-10 overflow-y-auto">
            <div className="max-w-6xl mx-auto">
              {children}
            </div>
          </main>
        </div>
      </div>
    </SidebarProvider>
  );
}
