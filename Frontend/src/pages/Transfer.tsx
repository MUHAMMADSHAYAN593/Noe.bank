import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { ArrowRight, Check, Search, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { formatCurrency } from "@/utils/formatCurrency";
import { useToast } from "@/hooks/use-toast";
import { useNavigate } from "react-router-dom";
import { generateIdempotencyKey, neobankApi } from "@/lib/api";
import { useAccounts } from "@/hooks/useAccounts";
import { useMutation, useQueryClient } from "@tanstack/react-query";

export default function Transfer() {
  const [step, setStep] = useState(1);
  const [fromAccountId, setFromAccountId] = useState("");
  const [recipientNumber, setRecipientNumber] = useState("");
  const [recipientFound, setRecipientFound] = useState<{ holderName: string; accountNumber: string; accountType: string } | null>(null);
  const [recipientError, setRecipientError] = useState("");
  const [amount, setAmount] = useState("");
  const [searching, setSearching] = useState(false);
  const { data: accounts = [], isLoading: accountsLoading } = useAccounts();
  const queryClient = useQueryClient();
  const { toast } = useToast();
  const navigate = useNavigate();

  const fromAccount = accounts.find((a) => a.id === fromAccountId);
  const numericAmount = Number(amount || 0);

  const transferMutation = useMutation({
    mutationFn: () =>
      neobankApi.transfer({
        fromAccountId,
        toAccountNumber: recipientFound!.accountNumber,
        amount: numericAmount,
        idempotencyKey: generateIdempotencyKey("transfer"),
      }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["accounts"] });
      toast({
        title: "Transfer successful",
        description: `${formatCurrency(numericAmount)} sent to ${recipientFound?.holderName}`,
      });
      navigate("/dashboard");
    },
    onError: (error) => {
      toast({
        title: "Transfer failed",
        description: error instanceof Error ? error.message : "Something went wrong",
        variant: "destructive",
      });
    },
  });

  const handleSearch = async () => {
    if (!recipientNumber.trim()) return;
    setSearching(true);
    setRecipientError("");
    setRecipientFound(null);

    try {
      const account = await neobankApi.lookupAccount(recipientNumber.trim());
      if (account.accountNumber === fromAccount?.accountNumber) {
        setRecipientError("You cannot transfer to the same account");
      } else {
        setRecipientFound({
          holderName: account.holderName,
          accountNumber: account.accountNumber,
          accountType: account.accountType,
        });
      }
    } catch (error) {
      setRecipientError(error instanceof Error ? error.message : "No account found with this number");
    } finally {
      setSearching(false);
    }
  };

  const handleConfirm = () => {
    if (!fromAccount || !recipientFound || numericAmount <= 0) return;
    transferMutation.mutate();
  };

  if (accountsLoading) {
    return (
      <div className="flex items-center justify-center h-80">
        <Loader2 className="w-6 h-6 animate-spin text-muted-foreground" />
      </div>
    );
  };

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="max-w-xl mx-auto pb-20 md:pb-0">
      {/* Progress */}
      <div className="flex items-center gap-2 mb-8">
        {[1, 2, 3].map((s) => (
          <div key={s} className="flex items-center gap-2 flex-1">
            <div className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-medium ${
              step >= s ? "bg-primary text-primary-foreground" : "bg-secondary text-muted-foreground"
            }`}>
              {step > s ? <Check className="w-4 h-4" /> : s}
            </div>
            {s < 3 && <div className={`flex-1 h-0.5 ${step > s ? "bg-primary" : "bg-border"}`} />}
          </div>
        ))}
      </div>

      <AnimatePresence mode="wait">
        {step === 1 && (
          <motion.div key="step1" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }} className="space-y-4">
            <h3 className="text-lg font-semibold text-foreground">Select Source Account</h3>
            <Select value={fromAccountId} onValueChange={setFromAccountId}>
              <SelectTrigger className="bg-secondary border-border"><SelectValue placeholder="Choose account" /></SelectTrigger>
              <SelectContent className="bg-card border-border">
                {accounts.map((acc) => (
                  <SelectItem key={acc.id} value={acc.id}>
                    {acc.accountType} · {acc.accountNumber.slice(-4)} · {formatCurrency(acc.balance)}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            <Button onClick={() => setStep(2)} disabled={!fromAccountId} className="w-full bg-primary text-primary-foreground">
              Next <ArrowRight className="w-4 h-4 ml-2" />
            </Button>
          </motion.div>
        )}

        {step === 2 && (
          <motion.div key="step2" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }} className="space-y-4">
            <h3 className="text-lg font-semibold text-foreground">Find Recipient</h3>
            <div className="flex gap-2">
              <Input
                value={recipientNumber}
                onChange={(e) => setRecipientNumber(e.target.value)}
                placeholder="Enter 10-digit account number"
                className="bg-secondary border-border font-mono"
              />
              <Button onClick={handleSearch} disabled={searching || recipientNumber.length < 10} variant="outline" className="border-border">
                {searching ? <Loader2 className="w-4 h-4 animate-spin" /> : <Search className="w-4 h-4" />}
              </Button>
            </div>
            {recipientFound && (
              <div className="flex items-center gap-2 px-4 py-2.5 rounded-lg bg-neo-successMuted border border-neo-success/20">
                <Check className="w-4 h-4 text-neo-success" />
                <span className="text-sm text-foreground">{recipientFound.holderName} · {recipientFound.accountType} · ••••{recipientFound.accountNumber.slice(-4)}</span>
              </div>
            )}
            {recipientError && <p className="text-sm text-destructive">{recipientError}</p>}
            <div className="flex gap-2">
              <Button onClick={() => setStep(1)} variant="outline" className="border-border">Back</Button>
              <Button onClick={() => setStep(3)} disabled={!recipientFound} className="flex-1 bg-primary text-primary-foreground">
                Next <ArrowRight className="w-4 h-4 ml-2" />
              </Button>
            </div>
          </motion.div>
        )}

        {step === 3 && (
          <motion.div key="step3" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }} className="space-y-4">
            <h3 className="text-lg font-semibold text-foreground">Amount & Confirm</h3>
            <div>
                  <label className="text-sm text-muted-foreground mb-1.5 block">Amount (PKR)</label>
                  <Input type="number" value={amount} onChange={(e) => setAmount(e.target.value)} placeholder="1000" className="bg-secondary border-border font-mono text-lg" />
                </div>
            <div className="bg-secondary rounded-lg p-4 space-y-2 border border-border">
              <div className="flex justify-between text-sm">
                <span className="text-muted-foreground">FROM</span>
                <span className="text-foreground font-mono">{fromAccount?.accountType} ••••{fromAccount?.accountNumber.slice(-4)} · {formatCurrency(fromAccount?.balance || 0)}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-muted-foreground">TO</span>
                <span className="text-foreground">{recipientFound?.holderName} ••••{recipientFound?.accountNumber.slice(-4)}</span>
              </div>
              {amount && (
                <div className="flex justify-between text-sm pt-2 border-t border-border">
                  <span className="text-muted-foreground">AMOUNT</span>
                  <span className="text-foreground font-mono font-bold">{formatCurrency(Number(amount))}</span>
                </div>
              )}
            </div>
            <div className="flex gap-2">
              <Button onClick={() => setStep(2)} variant="outline" className="border-border">Back</Button>
              <Button
                onClick={handleConfirm}
                disabled={
                  !amount ||
                  transferMutation.isPending ||
                  numericAmount <= 0 ||
                  (fromAccount ? numericAmount > fromAccount.balance : true)
                }
                className="flex-1 bg-primary text-primary-foreground"
              >
                {transferMutation.isPending ? <><Loader2 className="w-4 h-4 mr-2 animate-spin" /> Processing...</> : "Confirm Transfer"}
              </Button>
            </div>
            {fromAccount && numericAmount > fromAccount.balance && (
              <p className="text-sm text-destructive">Insufficient balance in selected account.</p>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}
