"use client";

import React, { useEffect } from 'react';
import './globals.css';
import { AuthProvider, useAuth, AppTheme } from '@/lib/auth-context';
import { Toaster } from '@/components/ui/toaster';

const THEMES: Record<AppTheme, { primary: string; secondary: string; accent: string; ring: string }> = {
  pink: {
    primary: "340 82% 85%",
    secondary: "158 42% 88%",
    accent: "48 96% 89%",
    ring: "340 82% 85%"
  },
  mint: {
    primary: "158 42% 80%",
    secondary: "340 82% 90%",
    accent: "200 80% 90%",
    ring: "158 42% 80%"
  },
  lavender: {
    primary: "260 60% 85%",
    secondary: "180 40% 90%",
    accent: "330 70% 90%",
    ring: "260 60% 85%"
  },
  ocean: {
    primary: "200 70% 85%",
    secondary: "40 60% 90%",
    accent: "160 50% 90%",
    ring: "200 70% 85%"
  },
  slate: {
    primary: "215 20% 80%",
    secondary: "30 10% 90%",
    accent: "190 15% 90%",
    ring: "215 20% 80%"
  },
  peach: {
    primary: "20 80% 85%",
    secondary: "180 30% 90%",
    accent: "50 90% 90%",
    ring: "20 80% 85%"
  }
};

function ThemeHandler({ children }: { children: React.ReactNode }) {
  const { profile } = useAuth();
  
  useEffect(() => {
    const themeKey = (profile?.theme as AppTheme) || 'pink';
    const theme = THEMES[themeKey];
    
    const root = document.documentElement;
    root.style.setProperty('--primary', theme.primary);
    root.style.setProperty('--secondary', theme.secondary);
    root.style.setProperty('--accent', theme.accent);
    root.style.setProperty('--ring', theme.ring);
    
    // Update sidebar colors too for consistency
    root.style.setProperty('--sidebar-primary', theme.primary);
    root.style.setProperty('--sidebar-accent', theme.primary.replace('85%', '97%'));
  }, [profile?.theme]);

  return <>{children}</>;
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="id">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&family=Space+Grotesk:wght@500;600;700&display=swap" rel="stylesheet" />
      </head>
      <body className="font-body antialiased">
        <AuthProvider>
          <ThemeHandler>
            {children}
            <Toaster />
          </ThemeHandler>
        </AuthProvider>
      </body>
    </html>
  );
}
