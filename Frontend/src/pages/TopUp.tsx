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

const networks = [
  { name: "Jazz", color: "bg-red-600" },
  { name: "Telenor", color: "bg-blue-600" },
  { name: "Ufone", color: "bg-emerald-600" },
  { name: "Zong", color: "bg-indigo-700" },
  { name: "Warid", color: "bg-pink-600" },
];

export default function TopUp() {
  const [accountId, setAccountId] = useState("");
  const [mobile, setMobile] = useState("");
  const [network, setNetwork] = useState("");
  const [amount, setAmount] = useState("");
  const [mobileError, setMobileError] = useState("");
  const { data: accounts = [], isLoading: accountsLoading } = useAccounts();
  const queryClient = useQueryClient();
  const { toast } = useToast();

  const validateMobile = (val: string) => {
    setMobile(val);
    if (val && !/^03[0-9]{9}$/.test(val)) {
      setMobileError("Enter valid Pakistani mobile (03XXXXXXXXX)");
    } else {
      setMobileError("");
    }
  };

  const topupMutation = useMutation({
    mutationFn: () =>
      neobankApi.mobileTopup({
        accountId,
        mobileNumber: mobile,
        network,
        amount: Number(amount),
        idempotencyKey: generateIdempotencyKey("topup"),
      }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["accounts"] });
      toast({ title: "Top-up successful", description: `PKR ${amount} sent to ${mobile} (${network})` });
      setMobile("");
      setAmount("");
    },
    onError: (error) => {
      toast({
        title: "Top-up failed",
        description: error instanceof Error ? error.message : "Something went wrong",
        variant: "destructive",
      });
    },
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    topupMutation.mutate();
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
          <label className="text-sm text-muted-foreground mb-1.5 block">Mobile Number</label>
          <Input value={mobile} onChange={(e) => validateMobile(e.target.value)} placeholder="03001234567" className="bg-secondary border-border font-mono" maxLength={11} />
          {mobileError && <p className="text-xs text-destructive mt-1">{mobileError}</p>}
        </div>

        <div>
          <label className="text-sm text-muted-foreground mb-1.5 block">Network</label>
          <div className="flex flex-wrap gap-2">
            {networks.map((n) => (
              <button key={n.name} type="button" onClick={() => setNetwork(n.name)}
                className={`px-4 py-2 rounded-full text-sm font-medium transition-all ${
                  network === n.name
                    ? `${n.color} text-foreground`
                    : "border border-border text-muted-foreground hover:border-primary/40"
                }`}
              >
                {n.name}
              </button>
            ))}
          </div>
        </div>

        <div>
          <label className="text-sm text-muted-foreground mb-1.5 block">Amount (PKR)</label>
          <Input type="number" value={amount} onChange={(e) => setAmount(e.target.value)} placeholder="500" className="bg-secondary border-border font-mono" />
        </div>

        <Button
          type="submit"
          disabled={!accountId || !mobile || !!mobileError || !network || !amount || topupMutation.isPending}
          className="w-full bg-primary text-primary-foreground"
        >
          {topupMutation.isPending ? <><Loader2 className="w-4 h-4 mr-2 animate-spin" /> Processing...</> : "Top Up Now"}
        </Button>
      </form>
    </motion.div>
  );
}
