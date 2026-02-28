import { useState } from "react";
import { motion } from "framer-motion";
import { Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";
import { generateIdempotencyKey, neobankApi } from "@/lib/api";
import { useAccounts } from "@/hooks/useAccounts";
import { useMutation, useQueryClient } from "@tanstack/react-query";

const billers = ["LESCO", "SSGC", "PTCL", "KE", "Sui Gas"];

export default function BillPay() {
  const [accountId, setAccountId] = useState("");
  const [biller, setBiller] = useState("");
  const [reference, setReference] = useState("");
  const [amount, setAmount] = useState("");
  const { data: accounts = [], isLoading: accountsLoading } = useAccounts();
  const queryClient = useQueryClient();
  const { toast } = useToast();

  const billPayMutation = useMutation({
    mutationFn: () =>
      neobankApi.payBill({
        accountId,
        billerName: biller,
        referenceNumber: reference,
        amount: Number(amount),
        idempotencyKey: generateIdempotencyKey("bill"),
      }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["accounts"] });
      toast({ title: "Bill paid", description: `PKR ${amount} paid to ${biller}` });
      setBiller("");
      setReference("");
      setAmount("");
    },
    onError: (error) => {
      toast({
        title: "Bill payment failed",
        description: error instanceof Error ? error.message : "Something went wrong",
        variant: "destructive",
      });
    },
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    billPayMutation.mutate();
  };

  if (accountsLoading) {
    return (
      <div className="flex items-center justify-center h-80">
        <Loader2 className="w-6 h-6 animate-spin text-muted-foreground" />
      </div>
    );
  };

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="max-w-lg mx-auto pb-20 md:pb-0">
      <form onSubmit={handleSubmit} className="bg-card rounded-lg border border-border p-6 space-y-4">
        <div>
          <label className="text-sm text-muted-foreground mb-1.5 block">Account</label>
          <Select value={accountId} onValueChange={setAccountId}>
            <SelectTrigger className="bg-secondary border-border"><SelectValue placeholder="Select account" /></SelectTrigger>
            <SelectContent className="bg-card border-border">
              {accounts.map((acc) => (
                <SelectItem key={acc.id} value={acc.id}>{acc.accountType} · ••••{acc.accountNumber.slice(-4)}</SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <div>
          <label className="text-sm text-muted-foreground mb-1.5 block">Biller Name</label>
          <Input value={biller} onChange={(e) => setBiller(e.target.value)} placeholder="Enter biller name" className="bg-secondary border-border" />
          <div className="flex flex-wrap gap-2 mt-2">
            {billers.map((b) => (
              <button key={b} type="button" onClick={() => setBiller(b)}
                className={`px-3 py-1 rounded-full text-xs border transition-colors ${
                  biller === b ? "bg-primary text-primary-foreground border-primary" : "border-border text-muted-foreground hover:border-primary/40"
                }`}
              >
                {b}
              </button>
            ))}
          </div>
        </div>

        <div>
          <label className="text-sm text-muted-foreground mb-1.5 block">Reference Number</label>
          <Input value={reference} onChange={(e) => setReference(e.target.value)} placeholder="Consumer number" className="bg-secondary border-border font-mono" />
        </div>

        <div>
          <label className="text-sm text-muted-foreground mb-1.5 block">Amount (PKR)</label>
          <Input type="number" value={amount} onChange={(e) => setAmount(e.target.value)} placeholder="3200" className="bg-secondary border-border font-mono" />
        </div>

        <Button type="submit" disabled={!accountId || !biller || !reference || !amount || billPayMutation.isPending} className="w-full bg-primary text-primary-foreground">
          {billPayMutation.isPending ? <><Loader2 className="w-4 h-4 mr-2 animate-spin" /> Processing...</> : "Pay Bill"}
        </Button>
      </form>
    </motion.div>
  );
}
