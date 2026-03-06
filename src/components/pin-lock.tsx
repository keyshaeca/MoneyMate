"use client";

import { useState, useEffect } from 'react';
import { useAuth } from '@/lib/auth-context';
import { Button } from '@/components/ui/button';
import { Lock, Delete, Eye, EyeOff, Sparkles } from 'lucide-react';
import { cn } from '@/lib/utils';

export function PinLock() {
  const { profile, setIsPinAuthenticated } = useAuth();
  const [pin, setPin] = useState('');
  const [error, setError] = useState(false);
  const [showPin, setShowPin] = useState(false);

  useEffect(() => {
    let timer: NodeJS.Timeout;
    
    if (pin.length === 4) {
      if (pin === profile?.pin) {
        // Success: 300ms delay before entering dashboard
        timer = setTimeout(() => {
          setIsPinAuthenticated(true);
        }, 300);
      } else {
        setError(true);
        // Haptic feedback simulation
        if (typeof window !== 'undefined' && window.navigator.vibrate) {
          window.navigator.vibrate(200);
        }
        timer = setTimeout(() => {
          setPin('');
          setError(false);
        }, 500);
      }
    }

    return () => {
      if (timer) clearTimeout(timer);
    };
  }, [pin, profile?.pin, setIsPinAuthenticated]);

  const handleKeyPress = (num: string) => {
    if (pin.length < 4 && !error) {
      setPin(prev => prev + num);
    }
  };

  const handleDelete = () => {
    if (!error) {
      setPin(prev => prev.slice(0, -1));
    }
  };

  return (
    <div className="fixed inset-0 z-[10000] bg-[#FAFAFA] flex items-center justify-center p-4 animate-in fade-in duration-500 overflow-hidden">
      {/* Decorative Pastel Background */}
      <div className="absolute top-[-10%] left-[-10%] w-72 h-72 bg-primary/10 rounded-full blur-[100px] -z-10" />
      <div className="absolute bottom-[-10%] right-[-10%] w-80 h-80 bg-secondary/15 rounded-full blur-[120px] -z-10" />

      <div className="max-w-xs w-full flex flex-col items-center gap-y-8 md:gap-y-10 text-center relative z-10">
        {/* Header Section */}
        <div className="space-y-4">
          <div className="mx-auto w-16 h-16 bg-white rounded-[1.5rem] flex items-center justify-center text-primary shadow-[0_10px_40px_rgba(0,0,0,0.05)] border border-white animate-bounce-slow">
            <Lock className="w-8 h-8" />
          </div>
          <div className="space-y-1">
            <h1 className="text-2xl font-headline font-bold text-slate-800 tracking-tight">PIN Diperlukan</h1>
            <p className="text-xs text-slate-400 font-medium flex items-center justify-center gap-1.5">
              <Sparkles className="w-3 h-3 text-primary/40" />
              Keamanan MoneyMate Aktif
            </p>
          </div>
        </div>

        {/* PIN Display Area */}
        <div className="w-full relative px-4">
          <div className={cn(
            "flex justify-center items-center gap-4 transition-all duration-300",
            error && "animate-shake text-destructive"
          )}>
            {[0, 1, 2, 3].map((i) => (
              <div 
                key={i} 
                className={cn(
                  "w-10 h-10 rounded-xl border-2 flex items-center justify-center text-xl font-bold transition-all duration-300",
                  pin.length > i 
                    ? "bg-white border-primary text-primary shadow-[0_8px_20px_rgba(var(--primary),0.1)] scale-110" 
                    : "bg-white/60 border-slate-100 text-transparent"
                )}
              >
                {pin.length > i ? (showPin ? pin[i] : '•') : ''}
              </div>
            ))}
          </div>
          
          <button 
            onClick={() => setShowPin(!showPin)}
            className="absolute -right-0 top-1/2 -translate-y-1/2 p-2 text-slate-300 hover:text-primary transition-colors focus:outline-none"
            title={showPin ? "Sembunyikan PIN" : "Tampilkan PIN"}
          >
            {showPin ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
          </button>
        </div>

        {/* Numpad Section */}
        <div className="grid grid-cols-3 gap-3 w-full">
          {['1', '2', '3', '4', '5', '6', '7', '8', '9'].map((num) => (
            <Button
              key={num}
              variant="outline"
              className="h-14 rounded-[1.25rem] text-xl font-bold border-white bg-white/80 hover:bg-white hover:border-primary/20 hover:text-primary shadow-[0_4px_12px_rgba(0,0,0,0.02)] transition-all active:scale-90"
              onClick={() => handleKeyPress(num)}
            >
              {num}
            </Button>
          ))}
          <div className="flex items-center justify-center">
            {/* Empty space for balance */}
          </div>
          <Button
            variant="outline"
            className="h-14 rounded-[1.25rem] text-xl font-bold border-white bg-white/80 hover:bg-white hover:border-primary/20 hover:text-primary shadow-[0_4px_12px_rgba(0,0,0,0.02)] transition-all active:scale-90"
            onClick={() => handleKeyPress('0')}
          >
            0
          </Button>
          <Button
            variant="ghost"
            className="h-14 rounded-[1.25rem] border-none hover:bg-destructive/10 text-slate-400 hover:text-destructive transition-all active:scale-90 flex items-center justify-center"
            onClick={handleDelete}
          >
            <Delete className="w-5 h-5" />
          </Button>
        </div>
      </div>

      <style jsx global>{`
        @keyframes shake {
          0%, 100% { transform: translateX(0); }
          25% { transform: translateX(-8px); }
          75% { transform: translateX(8px); }
        }
        @keyframes bounce-slow {
          0%, 100% { transform: translateY(0); }
          50% { transform: translateY(-10px); }
        }
        .animate-shake {
          animation: shake 0.2s ease-in-out 0s 2;
        }
        .animate-bounce-slow {
          animation: bounce-slow 3s ease-in-out infinite;
        }
      `}</style>
    </div>
  );
}
