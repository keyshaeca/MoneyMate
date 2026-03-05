
"use client";

import { useAuth } from '@/lib/auth-context';
import { auth } from '@/lib/firebase';
import { signOut } from 'firebase/auth';
import { useRouter, usePathname } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { 
  Wallet, 
  LayoutDashboard, 
  ArrowLeftRight, 
  BrainCircuit, 
  Users, 
  LogOut,
  ChevronRight
} from 'lucide-react';
import Link from 'next/link';
import { cn } from '@/lib/utils';

export function DashboardSidebar() {
  const { profile } = useAuth();
  const router = useRouter();
  const pathname = usePathname();

  const handleLogout = async () => {
    await signOut(auth);
    router.push('/login');
  };

  const isAdmin = profile?.role === 'admin';

  const userNavItems = [
    { name: 'Dashboard', href: '/dashboard', icon: LayoutDashboard },
    { name: 'Transaksi', href: '/dashboard/transactions', icon: ArrowLeftRight },
    { name: 'AI Insights', href: '/dashboard/ai-insights', icon: BrainCircuit },
  ];

  const adminNavItems = [
    { name: 'Admin Overview', href: '/admin', icon: LayoutDashboard },
    { name: 'Manajemen User', href: '/admin/users', icon: Users },
    { name: 'Semua Transaksi', href: '/admin/transactions', icon: ArrowLeftRight },
  ];

  const navItems = isAdmin ? adminNavItems : userNavItems;

  return (
    <aside className="fixed left-0 top-0 bottom-0 w-64 bg-card border-r border-white/5 flex flex-col hidden md:flex z-50">
      <div className="p-6">
        <div className="flex items-center gap-3 mb-8">
          <div className="w-10 h-10 bg-primary rounded-xl flex items-center justify-center shadow-lg shadow-primary/20">
            <Wallet className="text-white w-6 h-6" />
          </div>
          <span className="text-xl font-headline font-bold">MoneyMate</span>
        </div>

        <nav className="space-y-2">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = pathname === item.href;
            return (
              <Link key={item.name} href={item.href}>
                <Button 
                  variant="ghost" 
                  className={cn(
                    "w-full justify-start gap-3 h-12 text-muted-foreground hover:text-white hover:bg-white/5",
                    isActive && "bg-primary/10 text-primary hover:bg-primary/20 hover:text-primary"
                  )}
                >
                  <Icon className="w-5 h-5" />
                  <span className="font-medium">{item.name}</span>
                  {isActive && <ChevronRight className="ml-auto w-4 h-4" />}
                </Button>
              </Link>
            );
          })}
        </nav>
      </div>

      <div className="mt-auto p-6 space-y-4">
        <div className="p-4 bg-background rounded-xl border border-white/5">
          <p className="text-xs text-muted-foreground mb-1">Masuk sebagai</p>
          <p className="font-bold truncate">{profile?.name || 'User'}</p>
          <p className="text-[10px] text-primary uppercase font-bold tracking-widest mt-1">{profile?.role}</p>
        </div>
        <Button 
          variant="outline" 
          className="w-full justify-start gap-3 border-white/5 hover:bg-destructive/10 hover:text-destructive hover:border-destructive/20"
          onClick={handleLogout}
        >
          <LogOut className="w-5 h-5" />
          Logout
        </Button>
      </div>
    </aside>
  );
}
