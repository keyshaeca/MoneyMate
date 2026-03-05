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
  Heart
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
    <Sidebar className="border-r border-primary/5 bg-white">
      <SidebarHeader className="p-8">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-primary rounded-2xl flex items-center justify-center shadow-lg shadow-primary/20">
            <Wallet className="text-primary-foreground w-6 h-6" />
          </div>
          <span className="text-xl font-headline font-bold text-primary-foreground">MoneyMate</span>
        </div>
      </SidebarHeader>

      <SidebarContent className="px-6">
        <SidebarGroup>
          <SidebarGroupLabel className="px-2 text-xs uppercase font-bold tracking-[0.2em] text-slate-400 mb-4">
            Menu Utama
          </SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu className="gap-2">
              {navItems.map((item) => {
                const Icon = item.icon;
                const isActive = pathname === item.href;
                return (
                  <SidebarMenuItem key={item.name}>
                    <SidebarMenuButton 
                      asChild 
                      isActive={isActive}
                      className={cn(
                        "h-14 px-4 gap-3 rounded-[1.25rem] transition-all",
                        isActive 
                          ? "bg-primary text-primary-foreground hover:bg-primary/90 hover:text-primary-foreground shadow-lg shadow-primary/10" 
                          : "text-slate-500 hover:text-primary hover:bg-primary/5"
                      )}
                    >
                      <Link href={item.href}>
                        <Icon className="w-5 h-5" />
                        <span className="font-bold">{item.name}</span>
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

      <SidebarFooter className="p-8 space-y-6">
        <div className="p-5 bg-background rounded-[1.5rem] border-2 border-white shadow-sm flex flex-col items-center text-center">
          <div className="w-12 h-12 bg-secondary rounded-full flex items-center justify-center mb-3 text-secondary-foreground font-bold text-lg">
            {profile?.name?.charAt(0) || 'U'}
          </div>
          <p className="font-bold text-slate-800 text-sm truncate w-full">{profile?.name || 'User'}</p>
          <span className="text-[10px] text-primary-foreground bg-primary/20 px-3 py-1 rounded-full uppercase font-bold tracking-widest mt-2">{profile?.role}</span>
        </div>
        <Button 
          variant="ghost" 
          className="w-full justify-center gap-3 rounded-full hover:bg-destructive hover:text-destructive-foreground transition-all font-bold text-slate-500"
          onClick={handleLogout}
        >
          <LogOut className="w-5 h-5" />
          <span>Logout</span>
        </Button>
        <p className="text-[10px] text-slate-300 text-center flex items-center justify-center gap-1 font-medium">
          Made with <Heart className="w-2 h-2 fill-primary text-primary" /> for you
        </p>
      </SidebarFooter>
    </Sidebar>
  );
}