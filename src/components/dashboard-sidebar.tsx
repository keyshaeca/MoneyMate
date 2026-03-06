"use client";

import { useAuth } from '@/lib/auth-context';
import { auth } from '@/lib/firebase';
import { signOut } from 'firebase/auth';
import { useRouter, usePathname } from 'next/navigation';
import { 
  Wallet, 
  LayoutDashboard, 
  ArrowLeftRight, 
  BrainCircuit, 
  Users, 
  LogOut,
  ChevronRight,
  BarChart3,
  BellRing,
  Calculator,
  Settings,
  FileText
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
    { name: 'Grafik', href: '/dashboard/charts', icon: BarChart3 },
    { name: 'Tagihan', href: '/dashboard/bill-reminders', icon: BellRing },
    { name: 'Kalkulator', href: '/dashboard/calculator', icon: Calculator },
    { name: 'AI Insights', href: '/dashboard/ai-insights', icon: BrainCircuit },
    { name: 'Pengaturan', href: '/dashboard/settings', icon: Settings },
  ];

  const adminNavItems = [
    { name: 'Admin Overview', href: '/admin', icon: LayoutDashboard },
    { name: 'Manajemen User', href: '/admin/users', icon: Users },
    { name: 'Semua Transaksi', href: '/admin/transactions', icon: ArrowLeftRight },
    { name: 'Statistik', href: '/admin/stats', icon: BarChart3 },
    { name: 'Semua Tagihan', href: '/admin/bills', icon: BellRing },
    { name: 'Laporan', href: '/admin/reports', icon: FileText },
  ];

  const navItems = isAdmin ? adminNavItems : userNavItems;

  return (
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
            {isAdmin ? 'Panel Admin' : 'Menu Utama'}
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
        <Button 
          variant="ghost" 
          className="w-full justify-start gap-3 rounded-lg hover:bg-destructive/10 hover:text-destructive text-slate-600 font-semibold h-10 px-3"
          onClick={handleLogout}
        >
          <LogOut className="w-4 h-4" />
          <span className="text-sm">Logout</span>
        </Button>
        <p className="text-[10px] text-slate-300 text-center flex items-center justify-center gap-1">
          MoneyMate Admin v1.0
        </p>
      </SidebarFooter>
    </Sidebar>
  );
}
