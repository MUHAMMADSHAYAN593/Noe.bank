import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { Plus, CreditCard, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import BankCardVisual from "@/components/ui/BankCardVisual";
import { formatCurrency } from "@/utils/formatCurrency";
import { useToast } from "@/hooks/use-toast";
import { useMutation } from "@tanstack/react-query";
import { neobankApi, AccountType } from "@/lib/api";
import { useAccounts, useInvalidateAccounts } from "@/hooks/useAccounts";

const fadeIn = { hidden: { opacity: 0, y: 20 }, visible: { opacity: 1, y: 0, transition: { duration: 0.4 } } };
const stagger = { visible: { transition: { staggerChildren: 0.08 } } };

export default function Accounts() {
  const [newType, setNewType] = useState<AccountType>("SAVINGS");
  const [open, setOpen] = useState(false);
  const navigate = useNavigate();
  const { data: accounts = [], isLoading } = useAccounts();
  const invalidateAccounts = useInvalidateAccounts();
  const { toast } = useToast();

  const createAccountMutation = useMutation({
    mutationFn: (accountType: AccountType) => neobankApi.createAccount(accountType),
    onSuccess: (account) => {
      setOpen(false);
      invalidateAccounts();
      toast({
        title: "Account created",
        description: `${account.accountType} account ${account.accountNumber}`,
      });
    },
    onError: (error) => {
      toast({
        title: "Unable to create account",
        description: error instanceof Error ? error.message : "Something went wrong",
        variant: "destructive",
      });
    },
  });

  const handleCreate = () => createAccountMutation.mutate(newType);

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-80">
        <Loader2 className="w-6 h-6 animate-spin text-muted-foreground" />
      </div>
    );
  }

  if (accounts.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center h-96 text-center">
        <CreditCard className="w-16 h-16 text-muted-foreground mb-4" />
        <h3 className="text-lg font-semibold text-foreground">You have no accounts yet</h3>
        <p className="text-muted-foreground mt-1 mb-6">Create your first account to start banking</p>
        <Dialog open={open} onOpenChange={setOpen}>
          <DialogTrigger asChild><Button className="bg-primary text-primary-foreground"><Plus className="w-4 h-4 mr-2" /> Create Account</Button></DialogTrigger>
          <DialogContent className="bg-card border-border">
            <DialogHeader><DialogTitle className="text-foreground">Create New Account</DialogTitle></DialogHeader>
            <CreateAccountForm
              newType={newType}
              setNewType={setNewType}
              onCreate={handleCreate}
              submitting={createAccountMutation.isPending}
            />
          </DialogContent>
        </Dialog>
      </div>
    );
  }

  return (
    <motion.div initial="hidden" animate="visible" variants={stagger} className="space-y-6 pb-20 md:pb-0">
      <motion.div variants={fadeIn} className="flex items-center justify-between">
        <div />
        <Dialog open={open} onOpenChange={setOpen}>
          <DialogTrigger asChild><Button className="bg-primary text-primary-foreground"><Plus className="w-4 h-4 mr-2" /> New Account</Button></DialogTrigger>
          <DialogContent className="bg-card border-border">
            <DialogHeader><DialogTitle className="text-foreground">Create New Account</DialogTitle></DialogHeader>
            <CreateAccountForm
              newType={newType}
              setNewType={setNewType}
              onCreate={handleCreate}
              submitting={createAccountMutation.isPending}
            />
          </DialogContent>
        </Dialog>
      </motion.div>

      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
        {accounts.map((acc) => (
          <motion.div key={acc.id} variants={fadeIn} className="cursor-pointer" onClick={() => navigate(`/accounts/${acc.id}`)}>
            <BankCardVisual
              cardType="DEBIT"
              accountType={acc.accountType}
              holderName={acc.accountNumber}
              cardNumber={formatCurrency(acc.balance)}
              expiryDate={acc.accountType}
              size="md"
              interactive
              status={acc.status === "ACTIVE" ? "ACTIVE" : "BLOCKED"}
            />
            <div className="mt-3 px-1">
              <p className="font-mono text-sm text-muted-foreground">{acc.accountNumber}</p>
              <p className="text-lg font-bold font-mono text-foreground">{formatCurrency(acc.balance)}</p>
            </div>
          </motion.div>
        ))}
      </div>
    </motion.div>
  );
}

function CreateAccountForm({
  newType,
  setNewType,
  onCreate,
  submitting,
}: {
  newType: "SAVINGS" | "CURRENT";
  setNewType: (t: "SAVINGS" | "CURRENT") => void;
  onCreate: () => void;
  submitting: boolean;
}) {
  return (
    <div className="space-y-4 pt-2">
      <p className="text-sm text-muted-foreground">Select account type</p>
      <div className="grid grid-cols-2 gap-3">
        {(["SAVINGS", "CURRENT"] as const).map((type) => (
          <button
            key={type}
            onClick={() => setNewType(type)}
            className={`p-4 rounded-lg border text-sm font-medium transition-colors ${
              newType === type ? "border-primary bg-neo-accentMuted text-foreground" : "border-border text-muted-foreground hover:border-primary/40"
            }`}
          >
            {type}
          </button>
        ))}
      </div>
      <Button onClick={onCreate} disabled={submitting} className="w-full bg-primary text-primary-foreground">
        {submitting ? <><Loader2 className="w-4 h-4 mr-2 animate-spin" /> Creating...</> : "Create Account"}
      </Button>
    </div>
  );
}
