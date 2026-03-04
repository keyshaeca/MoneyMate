
"use client";

import { useState, useEffect } from 'react';
import { collection, query, where, getDocs } from 'firebase/firestore';
import { db } from '@/lib/firebase';
import { useAuth } from '@/lib/auth-context';
import { financialInsightAssistant } from '@/ai/flows/financial-insight-assistant';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { BrainCircuit, Loader2, Sparkles, SendHorizontal } from 'lucide-react';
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
      toast({ variant: "destructive", title: "Input diperlukan", description: "Ajukan pertanyaan terlebih dahulu." });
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
      toast({ variant: "destructive", title: "AI Error", description: "Gagal memproses data Anda. Pastikan Anda memiliki transaksi." });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-8 animate-in slide-in-from-bottom-4 duration-500">
      <div className="text-center space-y-2">
        <h1 className="text-3xl font-headline font-bold flex items-center justify-center gap-3">
          <BrainCircuit className="w-8 h-8 text-primary" />
          MoneyMate AI Analyst
        </h1>
        <p className="text-muted-foreground">Asisten cerdas Anda untuk menganalisis pola keuangan dan memberikan tips budgeting.</p>
      </div>

      <Card className="bg-card border-white/5 shadow-xl">
        <CardHeader>
          <CardTitle className="text-xl">Apa yang ingin Anda tanyakan?</CardTitle>
          <CardDescription>Tanyakan tentang pola pengeluaran, tips menabung, atau ringkasan pengeluaran bulan ini.</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <Textarea 
            placeholder="Contoh: 'Bagaimana pola pengeluaran makan saya bulan ini?' atau 'Berikan tips menabung dari transaksi saya.'"
            className="min-h-[120px] bg-background border-white/10 text-lg focus:ring-primary/20"
            value={queryText}
            onChange={(e) => setQueryText(e.target.value)}
          />
          <div className="flex gap-2 flex-wrap">
            {['Pola Belanja', 'Tips Menabung', 'Ringkasan Bulanan'].map((label) => (
              <Button 
                key={label} 
                variant="outline" 
                size="sm" 
                className="rounded-full text-xs border-white/10 hover:bg-white/5"
                onClick={() => setQueryText(`Berikan ${label.toLowerCase()} berdasarkan riwayat transaksi saya.`)}
              >
                {label}
              </Button>
            ))}
          </div>
          <Button 
            className="w-full bg-primary h-12 text-lg gap-2" 
            onClick={handleGetInsight}
            disabled={isLoading || transactions.length === 0}
          >
            {isLoading ? (
              <><Loader2 className="animate-spin" /> Menganalisis...</>
            ) : (
              <><SendHorizontal className="w-5 h-5" /> Dapatkan Wawasan AI</>
            )}
          </Button>
          {transactions.length === 0 && (
            <p className="text-xs text-center text-rose-500">
              Peringatan: Anda belum memiliki riwayat transaksi untuk dianalisis.
            </p>
          )}
        </CardContent>
      </Card>

      {insight && (
        <Card className="bg-primary/5 border-primary/20 shadow-lg animate-in fade-in zoom-in duration-500">
          <CardHeader className="flex flex-row items-center gap-3">
            <div className="w-10 h-10 bg-primary/20 rounded-full flex items-center justify-center">
              <Sparkles className="text-primary w-6 h-6" />
            </div>
            <div>
              <CardTitle>Analisis MoneyMate</CardTitle>
              <CardDescription>Berdasarkan data transaksi Anda</CardDescription>
            </div>
          </CardHeader>
          <CardContent>
            <div className="prose prose-invert max-w-none text-white/90 leading-relaxed whitespace-pre-wrap">
              {insight}
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
