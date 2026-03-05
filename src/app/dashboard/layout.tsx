
"use client";

import { useAuth } from '@/lib/auth-context';
import { useRouter } from 'next/navigation';
import { useEffect } from 'react';
import { DashboardSidebar } from '@/components/dashboard-sidebar';
import { Loader2, Menu } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Sheet, SheetContent, SheetTrigger } from '@/components/ui/sheet';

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
    <div className="flex min-h-screen bg-[#101315]">
      <DashboardSidebar />
      
      {/* Mobile Top Nav */}
      <header className="md:hidden fixed top-0 left-0 right-0 h-16 bg-card border-b border-white/5 flex items-center justify-between px-6 z-40">
        <span className="font-headline font-bold text-lg">MoneyMate</span>
        <Sheet>
          <SheetTrigger asChild>
            <Button variant="ghost" size="icon">
              <Menu className="w-6 h-6" />
            </Button>
          </SheetTrigger>
          <SheetContent side="left" className="p-0 w-64 bg-card border-r border-white/5">
            <DashboardSidebar />
          </SheetContent>
        </Sheet>
      </header>

      <main className="flex-1 md:ml-64 pt-20 md:pt-0 p-6 md:p-10 overflow-y-auto">
        <div className="max-w-6xl mx-auto space-y-8">
          {children}
        </div>
      </main>
    </div>
  );
}
