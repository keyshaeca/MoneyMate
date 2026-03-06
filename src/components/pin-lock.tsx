"use client";

import { useState, useEffect } from 'react';
import { useAuth } from '@/lib/auth-context';
import { Button } from '@/components/ui/button';
import { ShieldCheck, Lock, Delete, Loader2 } from 'lucide-react';
import { cn } from '@/lib/utils';

export function PinLock() {
  const { profile, setIsPinAuthenticated } = useAuth();
  const [pin, setPin] = useState('');
  const [error, setError] = useState(false);

  useEffect(() => {
    if (pin.length === 4) {
      if (pin === profile?.pin) {
        setIsPinAuthenticated(true);
      } else {
        setError(true);
        setTimeout(() => {
          setPin('');
          setError(false);
        }, 500);
      }
    }
  }, [pin, profile?.pin, setIsPinAuthenticated]);

  const handleKeyPress = (num: string) => {
    if (pin.length < 4) {
      setPin(prev => prev + num);
    }
  };

  const handleDelete = () => {
    setPin(prev => prev.slice(0, -1));
  };

  return (
    <div className="fixed inset-0 z-[10000] bg-background flex flex-col items-center justify-center p-6 animate-in fade-in duration-500">
      <div className="max-w-xs w-full space-y-12 text-center">
        <div className="space-y-4">
          <div className="mx-auto w-16 h-16 bg-primary/20 rounded-3xl flex items-center justify-center text-primary animate-bounce shadow-lg shadow-primary/10">
            <Lock className="w-8 h-8" />
          </div>
          <div>
            <h1 className="text-2xl font-headline font-bold text-slate-800 tracking-tight">PIN Diperlukan</h1>
            <p className="text-sm text-slate-400 font-medium">Masukkan 4-digit PIN untuk masuk.</p>
          </div>
        </div>

        <div className={cn("flex justify-center gap-4 py-4", error && "animate-shake")}>
          {[0, 1, 2, 3].map((i) => (
            <div 
              key={i} 
              className={cn(
                "w-4 h-4 rounded-full border-2 transition-all duration-200",
                pin.length > i ? "bg-primary border-primary scale-110" : "bg-transparent border-slate-200"
              )} 
            />
          ))}
        </div>

        <div className="grid grid-cols-3 gap-4">
          {['1', '2', '3', '4', '5', '6', '7', '8', '9'].map((num) => (
            <Button
              key={num}
              variant="outline"
              className="h-16 rounded-2xl text-xl font-bold border-slate-100 hover:bg-primary/10 hover:border-primary transition-all active:scale-95 bg-white shadow-sm"
              onClick={() => handleKeyPress(num)}
            >
              {num}
            </Button>
          ))}
          <div />
          <Button
            variant="outline"
            className="h-16 rounded-2xl text-xl font-bold border-slate-100 hover:bg-primary/10 hover:border-primary transition-all active:scale-95 bg-white shadow-sm"
            onClick={() => handleKeyPress('0')}
          >
            0
          </Button>
          <Button
            variant="ghost"
            className="h-16 rounded-2xl border-none hover:bg-destructive/10 text-slate-400 hover:text-destructive transition-all active:scale-95"
            onClick={handleDelete}
          >
            <Delete className="w-6 h-6" />
          </Button>
        </div>
      </div>

      <style jsx global>{`
        @keyframes shake {
          0%, 100% { transform: translateX(0); }
          25% { transform: translateX(-8px); }
          75% { transform: translateX(8px); }
        }
        .animate-shake {
          animation: shake 0.2s ease-in-out 0s 2;
        }
      `}</style>
    </div>
  );
}
