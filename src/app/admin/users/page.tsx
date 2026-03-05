"use client";

import { useEffect, useState } from 'react';
import { collection, getDocs, deleteDoc, doc, query, where } from 'firebase/firestore';
import { db } from '@/lib/firebase';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Button } from '@/components/ui/button';
import { Trash2, User, Mail, Shield, Wallet, Loader2 } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { Badge } from '@/components/ui/badge';
import { cn } from '@/lib/utils';

interface UserData {
  uid: string;
  name: string;
  email: string;
  role: string;
  transactionCount?: number;
}

export default function AdminUsers() {
  const [users, setUsers] = useState<UserData[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const { toast } = useToast();

  const fetchUsers = async () => {
    setIsLoading(true);
    try {
      const userSnapshot = await getDocs(collection(db, 'users'));
      const userData = await Promise.all(userSnapshot.docs.map(async (uDoc) => {
        const u = uDoc.data() as UserData;
        const txQuery = query(collection(db, 'transactions'), where('userId', '==', u.uid));
        const txSnapshot = await getDocs(txQuery);
        return { ...u, transactionCount: txSnapshot.size };
      }));
      setUsers(userData);
    } catch (error) {
      toast({ variant: "destructive", title: "Error", description: "Gagal memuat data user." });
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchUsers();
  }, []);

  const handleDeleteUser = async (uid: string) => {
    if (confirm("Apakah Anda yakin ingin menghapus data user ini? Seluruh transaksi user ini juga akan dihapus.")) {
      try {
        const txQuery = query(collection(db, 'transactions'), where('userId', '==', uid));
        const txSnapshot = await getDocs(txQuery);
        const deletePromises = txSnapshot.docs.map(d => deleteDoc(d.ref));
        await Promise.all(deletePromises);
        await deleteDoc(doc(db, 'users', uid));
        
        toast({ title: "Berhasil", description: "User dan data transaksinya telah dihapus." });
        fetchUsers();
      } catch (error) {
        toast({ variant: "destructive", title: "Gagal", description: "Gagal menghapus user." });
      }
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-headline font-bold text-slate-800">Manajemen User</h1>
        <Button variant="outline" onClick={fetchUsers} disabled={isLoading} className="border-slate-200">
          {isLoading ? <Loader2 className="animate-spin h-4 w-4" /> : "Refresh Data"}
        </Button>
      </div>

      <Card className="bg-white border-slate-100 shadow-sm">
        <CardHeader>
          <CardTitle className="text-slate-800">Daftar Pengguna Terdaftar</CardTitle>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <div className="flex flex-col items-center justify-center py-20 gap-4">
              <Loader2 className="w-10 h-10 animate-spin text-primary" />
              <p className="text-slate-400 font-bold">Sedang mengambil data...</p>
            </div>
          ) : (
            <Table>
              <TableHeader>
                <TableRow className="border-slate-100">
                  <TableHead className="w-[250px] font-bold text-slate-600">Pengguna</TableHead>
                  <TableHead className="font-bold text-slate-600">Email</TableHead>
                  <TableHead className="font-bold text-slate-600">Role</TableHead>
                  <TableHead className="text-center font-bold text-slate-600">Transaksi</TableHead>
                  <TableHead className="text-right font-bold text-slate-600">Aksi</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {users.map((u) => (
                  <TableRow key={u.uid} className="border-slate-100 hover:bg-primary/5 transition-colors">
                    <TableCell className="font-bold text-slate-700">
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 rounded-full bg-primary/20 flex items-center justify-center text-primary">
                          <User className="w-4 h-4" />
                        </div>
                        {u.name}
                      </div>
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center gap-2 text-slate-500 font-medium">
                        <Mail className="w-3 h-3" />
                        {u.email}
                      </div>
                    </TableCell>
                    <TableCell>
                      <Badge 
                        variant="outline" 
                        className={cn(
                          "capitalize border font-bold flex w-fit items-center",
                          u.role === 'admin' 
                            ? "bg-violet-100 text-violet-700 border-violet-200" 
                            : "bg-emerald-100 text-emerald-700 border-emerald-200"
                        )}
                      >
                        <Shield className="w-3 h-3 mr-1" />
                        {u.role}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-center">
                      <div className="flex items-center justify-center gap-2 font-mono font-bold text-slate-700">
                        <Wallet className="w-3 h-3 text-slate-400" />
                        {u.transactionCount}
                      </div>
                    </TableCell>
                    <TableCell className="text-right">
                      {u.role !== 'admin' && (
                        <Button 
                          variant="ghost" 
                          size="icon" 
                          className="text-slate-400 hover:text-destructive hover:bg-destructive/10"
                          onClick={() => handleDeleteUser(u.uid)}
                        >
                          <Trash2 className="w-4 h-4" />
                        </Button>
                      )}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
