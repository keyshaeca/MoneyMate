"use client";

import { useState, useEffect } from 'react';
import { collection, query, where, getDocs } from 'firebase/firestore';
import { db } from '@/lib/firebase';
import { useAuth } from '@/lib/auth-context';
import { financialInsightAssistant } from '@/ai/flows/financial-insight-assistant';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { BrainCircuit, Loader2, Sparkles, SendHorizontal, MessageCircleHeart } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';

export default function AIInsightsPage() {
  const { user } = useAuth();
  const { toast } = useToast();
  const [queryText, setQueryText] = useState('');
  const [insight, setInsight] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [transactions, setTransactions] = useState<any[]>([]);

  useEffect(() => {
    const fetchTransactions = async () => {
      if (!user) return;
      const q = query(collection(db, 'transactions'), where('userId', '==', user.uid));
      const snapshot = await getDocs(q);
      const data = snapshot.docs.map(doc => {
        const d = doc.data();
        return {
          type: d.type,
          nominal: d.nominal,
          category: d.category,
          date: new Date(d.date).toISOString(),
          note: d.note || ''
        };
      });
      setTransactions(data);
    };
    fetchTransactions();
  }, [user]);

  const handleGetInsight = async () => {
    if (!queryText.trim()) {
      toast({ variant: "destructive", title: "Eits!", description: "Tanya apa aja dulu ke MoneyMate." });
      return;
    }

    setIsLoading(true);
    try {
      const response = await financialInsightAssistant({
        transactions: transactions,
        userQuery: queryText
      });
      setInsight(response.insight);
    } catch (error) {
      toast({ variant: "destructive", title: "Duh, Error", description: "MoneyMate lagi mikir keras, coba lagi ya." });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-8 animate-in slide-in-from-bottom-8 duration-700">
      <div className="text-center space-y-4">
        <div className="mx-auto w-20 h-20 bg-muted rounded-[2rem] flex items-center justify-center shadow-lg shadow-muted/50 mb-2">
          <BrainCircuit className="w-10 h-10 text-muted-foreground" />
        </div>
        <h1 className="text-4xl font-headline font-bold text-slate-800">MoneyMate Analyst</h1>
        <p className="text-slate-500 text-lg">Tanya apa aja seputar keuanganmu ke asisten AI yang ramah! ✨</p>
      </div>

      <Card className="bg-white border-none rounded-[3rem] shadow-xl pastel-shadow p-4 overflow-hidden relative">
        <div className="absolute top-0 right-0 w-32 h-32 bg-primary/10 rounded-full blur-3xl -z-10" />
        <CardHeader>
          <CardTitle className="text-2xl text-slate-800 flex items-center gap-3">
            <MessageCircleHeart className="w-6 h-6 text-primary" />
            Mau tanya apa hari ini?
          </CardTitle>
          <CardDescription className="text-slate-400 font-medium">MoneyMate akan membantu menganalisis pola pengeluaranmu.</CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          <Textarea 
            placeholder="Contoh: 'Gimana cara hemat bulan ini?' atau 'Jelaskan pengeluaran makanku dong!'"
            className="min-h-[150px] bg-background border-none text-lg rounded-[2rem] p-8 focus:ring-primary/20 text-slate-700 placeholder:text-slate-300 font-medium"
            value={queryText}
            onChange={(e) => setQueryText(e.target.value)}
          />
          <div className="flex gap-3 flex-wrap">
            {['Pola Belanja', 'Tips Menabung', 'Ringkasan Bulanan'].map((label) => (
              <Button 
                key={label} 
                variant="outline" 
                size="sm" 
                className="rounded-full px-5 py-5 border-primary/10 hover:bg-primary/5 text-slate-500 font-bold"
                onClick={() => setQueryText(`Berikan ${label.toLowerCase()} berdasarkan riwayat transaksi saya.`)}
              >
                {label}
              </Button>
            ))}
          </div>
          <Button 
            className="w-full bg-primary text-primary-foreground h-14 text-xl rounded-full gap-3 shadow-lg shadow-primary/20 hover:bg-primary/90 font-bold" 
            onClick={handleGetInsight}
            disabled={isLoading || transactions.length === 0}
          >
            {isLoading ? (
              <><Loader2 className="animate-spin" /> Sedang Menganalisis... ✨</>
            ) : (
              <><SendHorizontal className="w-6 h-6" /> Tanya MoneyMate 🚀</>
            )}
          </Button>
          {transactions.length === 0 && (
            <p className="text-sm text-center text-destructive-foreground font-bold bg-destructive/50 py-3 rounded-full">
              Yah, catatanmu masih kosong nih. Isi dulu ya!
            </p>
          )}
        </CardContent>
      </Card>

      {insight && (
        <Card className="bg-white border-none rounded-[3rem] pastel-shadow p-6 animate-in fade-in zoom-in-95 duration-500 relative overflow-hidden">
          <div className="absolute bottom-0 left-0 w-40 h-40 bg-secondary/10 rounded-full blur-3xl -z-10" />
          <CardHeader className="flex flex-row items-center gap-5">
            <div className="w-16 h-16 bg-accent rounded-[1.5rem] flex items-center justify-center shadow-lg shadow-accent/20">
              <Sparkles className="text-accent-foreground w-8 h-8" />
            </div>
            <div>
              <CardTitle className="text-2xl text-slate-800">Jawaban MoneyMate</CardTitle>
              <CardDescription className="text-slate-400 font-bold">Khusus buat kamu ✨</CardDescription>
            </div>
          </CardHeader>
          <CardContent>
            <div className="prose prose-slate max-w-none text-slate-600 leading-loose text-lg whitespace-pre-wrap font-medium p-4 bg-background/50 rounded-[2rem]">
              {insight}
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}