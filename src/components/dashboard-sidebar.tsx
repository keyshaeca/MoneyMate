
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
  ChevronRight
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
    { name: 'AI Insights', href: '/dashboard/ai-insights', icon: BrainCircuit },
  ];

  const adminNavItems = [
    { name: 'Admin Overview', href: '/admin', icon: LayoutDashboard },
    { name: 'Manajemen User', href: '/admin/users', icon: Users },
    { name: 'Semua Transaksi', href: '/admin/transactions', icon: ArrowLeftRight },
  ];

  const navItems = isAdmin ? adminNavItems : userNavItems;

  return (
    <Sidebar className="border-r border-white/5">
      <SidebarHeader className="p-6">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-primary rounded-xl flex items-center justify-center shadow-lg shadow-primary/20">
            <Wallet className="text-white w-6 h-6" />
          </div>
          <span className="text-xl font-headline font-bold">MoneyMate</span>
        </div>
      </SidebarHeader>

      <SidebarContent className="px-4">
        <SidebarGroup>
          <SidebarGroupLabel className="px-2 text-xs uppercase tracking-widest text-muted-foreground mb-2">
            Menu Utama
          </SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>
              {navItems.map((item) => {
                const Icon = item.icon;
                const isActive = pathname === item.href;
                return (
                  <SidebarMenuItem key={item.name}>
                    <SidebarMenuButton 
                      asChild 
                      isActive={isActive}
                      className={cn(
                        "h-12 px-3 gap-3 rounded-lg transition-all",
                        isActive 
                          ? "bg-primary/10 text-primary hover:bg-primary/20 hover:text-primary" 
                          : "text-muted-foreground hover:text-white hover:bg-white/5"
                      )}
                    >
                      <Link href={item.href}>
                        <Icon className="w-5 h-5" />
                        <span className="font-medium">{item.name}</span>
                        {isActive && <ChevronRight className="ml-auto w-4 h-4" />}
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
        <div className="p-4 bg-background/50 rounded-xl border border-white/5">
          <p className="text-xs text-muted-foreground mb-1">Masuk sebagai</p>
          <p className="font-bold truncate text-sm">{profile?.name || 'User'}</p>
          <p className="text-[10px] text-primary uppercase font-bold tracking-widest mt-1">{profile?.role}</p>
        </div>
        <Button 
          variant="outline" 
          className="w-full justify-start gap-3 border-white/5 bg-transparent hover:bg-destructive/10 hover:text-destructive hover:border-destructive/20"
          onClick={handleLogout}
        >
          <LogOut className="w-5 h-5" />
          <span className="font-medium text-sm">Logout</span>
        </Button>
      </SidebarFooter>
    </Sidebar>
  );
}
