import { useState } from "react";
import { useParams, Link } from "react-router-dom";
import { motion } from "framer-motion";
import { ArrowLeft, Copy, Check, PlusCircle, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import BankCardVisual from "@/components/ui/BankCardVisual";
import { formatCurrency, formatDate } from "@/utils/formatCurrency";
import { useToast } from "@/hooks/use-toast";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { generateIdempotencyKey, neobankApi } from "@/lib/api";
import { useAccounts } from "@/hooks/useAccounts";
import { useAuth } from "@/context/AuthContext";

export default function AccountDetail() {
  const { id } = useParams();
  const { user } = useAuth();
  const { data: accounts = [], isLoading: accountsLoading } = useAccounts();
  const account = accounts.find((a) => a.id === id);
  const [copied, setCopied] = useState(false);
  const [depositAmount, setDepositAmount] = useState("");
  const [sheetOpen, setSheetOpen] = useState(false);
  const queryClient = useQueryClient();
  const { toast } = useToast();

  const statementQuery = useQuery({
    queryKey: ["account-statement", account?.id],
    enabled: !!account?.id,
    queryFn: () => neobankApi.getMiniStatement(account!.id),
  });

  const depositMutation = useMutation({
    mutationFn: (amount: number) =>
      neobankApi.deposit(account!.id, amount, generateIdempotencyKey("deposit")),
    onSuccess: () => {
      setSheetOpen(false);
      setDepositAmount("");
      queryClient.invalidateQueries({ queryKey: ["accounts"] });
      queryClient.invalidateQueries({ queryKey: ["account-statement", account?.id] });
      toast({
        title: "Deposit successful",
        description: "Funds have been added to your account.",
      });
    },
    onError: (error) => {
      toast({
        title: "Deposit failed",
        description: error instanceof Error ? error.message : "Something went wrong",
        variant: "destructive",
      });
    },
  });

  if (accountsLoading) {
    return (
      <div className="flex items-center justify-center h-80">
        <Loader2 className="w-6 h-6 animate-spin text-muted-foreground" />
      </div>
    );
  }

  if (!account) {
    return (
      <div className="space-y-4">
        <Link to="/accounts" className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground">
          <ArrowLeft className="w-4 h-4" /> Back to Accounts
        </Link>
        <p className="text-muted-foreground">Account not found.</p>
      </div>
    );
  }

  const copyNumber = () => {
    navigator.clipboard.writeText(account.accountNumber);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleDeposit = () => {
    const amount = Number(depositAmount);
    if (!amount || amount <= 0) return;
    depositMutation.mutate(amount);
  };

  const txs = statementQuery.data?.statement || [];

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-6 pb-20 md:pb-0">
      <Link to="/accounts" className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground">
        <ArrowLeft className="w-4 h-4" /> Back to Accounts
      </Link>

      <div className="grid grid-cols-1 lg:grid-cols-[auto_1fr] gap-8">
        <BankCardVisual
          cardType="DEBIT"
          accountType={account.accountType}
          holderName={user?.name?.toUpperCase() || "ACCOUNT HOLDER"}
          cardNumber={`•••• •••• •••• ${account.accountNumber.slice(-4)}`}
          expiryDate="12/27"
          size="lg"
          interactive={false}
          status={account.status === "ACTIVE" ? "ACTIVE" : "BLOCKED"}
        />

        <div className="space-y-4">
          <div className="flex items-center gap-2">
            <span className="font-mono text-lg text-muted-foreground">{account.accountNumber}</span>
            <button onClick={copyNumber} className="text-muted-foreground hover:text-foreground">
              {copied ? <Check className="w-4 h-4 text-neo-success" /> : <Copy className="w-4 h-4" />}
            </button>
          </div>
          <div className="flex items-center gap-2">
            <span className="px-2.5 py-0.5 rounded-full bg-neo-accentMuted text-primary text-xs font-medium">{account.accountType}</span>
            <span className="px-2.5 py-0.5 rounded-full bg-neo-successMuted text-neo-success text-xs font-medium">{account.status}</span>
          </div>
          <p className="text-3xl font-bold font-mono text-neo-success">{formatCurrency(account.balance)}</p>

          <Sheet open={sheetOpen} onOpenChange={setSheetOpen}>
            <SheetTrigger asChild>
              <Button className="bg-primary text-primary-foreground"><PlusCircle className="w-4 h-4 mr-2" /> Deposit Funds</Button>
            </SheetTrigger>
            <SheetContent className="bg-card border-border">
              <SheetHeader><SheetTitle className="text-foreground">Deposit Funds</SheetTitle></SheetHeader>
              <div className="space-y-4 mt-6">
                <div>
                  <label className="text-sm text-muted-foreground mb-1.5 block">Amount (PKR)</label>
                  <Input type="number" value={depositAmount} onChange={(e) => setDepositAmount(e.target.value)} placeholder="10000" className="bg-secondary border-border font-mono" />
                </div>
                <Button
                  onClick={handleDeposit}
                  disabled={!depositAmount || depositMutation.isPending}
                  className="w-full bg-primary text-primary-foreground"
                >
                  {depositMutation.isPending ? <><Loader2 className="w-4 h-4 mr-2 animate-spin" /> Processing...</> : "Deposit"}
                </Button>
              </div>
            </SheetContent>
          </Sheet>
        </div>
      </div>

      {/* Mini statement */}
      <div className="bg-card rounded-lg border border-border overflow-hidden">
        <div className="px-5 py-4 border-b border-border">
          <h3 className="font-semibold text-foreground">Last 10 Transactions</h3>
        </div>
        {statementQuery.isLoading ? (
          <div className="py-8 flex justify-center">
            <Loader2 className="w-5 h-5 animate-spin text-muted-foreground" />
          </div>
        ) : (
          <div className="divide-y divide-border">
            {txs.map((tx, idx) => {
              const signedAmount = tx.type === "CREDIT" ? tx.amount : -tx.amount;
              return (
                <div key={`${tx.date}-${idx}`} className="px-5 py-3 flex items-center justify-between hover:bg-secondary/50 transition-colors">
                  <div>
                    <p className="text-sm text-foreground">{tx.description || tx.transactionType || "Transaction"}</p>
                    <p className="text-xs text-muted-foreground">{formatDate(tx.date)}</p>
                  </div>
                  <p className={`font-mono text-sm font-medium ${signedAmount > 0 ? "text-neo-success" : "text-neo-danger"}`}>
                    {signedAmount > 0 ? "+" : ""}{formatCurrency(Math.abs(signedAmount))}
                  </p>
                </div>
              );
            })}
            {txs.length === 0 && (
              <div className="py-8 text-center text-sm text-muted-foreground">
                No recent transactions.
              </div>
            )}
          </div>
        )}
      </div>
    </motion.div>
  );
}
