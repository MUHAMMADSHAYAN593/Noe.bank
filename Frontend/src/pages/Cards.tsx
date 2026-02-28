import { useMemo, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { CreditCard, Loader2, Wallet } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import BankCardVisual from "@/components/ui/BankCardVisual";
import { useAuth } from "@/context/AuthContext";
import { useToast } from "@/hooks/use-toast";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { AccountType, neobankApi } from "@/lib/api";
import { useAccounts } from "@/hooks/useAccounts";
import { formatDate } from "@/utils/formatCurrency";

const statusBadge: Record<string, { className: string; label: string }> = {
  PENDING: { className: "bg-neo-warningMuted text-neo-warning", label: "⏳ Pending Approval" },
  APPROVED: { className: "bg-neo-accentMuted text-primary", label: "✓ Approved" },
  ACTIVE: { className: "bg-neo-successMuted text-neo-success", label: "● Active" },
  REJECTED: { className: "bg-secondary text-muted-foreground", label: "✗ Rejected" },
  BLOCKED: { className: "bg-neo-dangerMuted text-neo-danger", label: "⊘ Blocked" },
};

interface UiCard {
  id: string;
  cardType: "DEBIT" | "CREDIT";
  accountType: AccountType;
  holderName: string;
  cardNumber: string | null;
  expiryDate: string | null;
  status: "PENDING" | "APPROVED" | "ACTIVE" | "REJECTED" | "BLOCKED";
  appliedDate: string;
}

export default function Cards() {
  const [modalOpen, setModalOpen] = useState(false);
  const { user } = useAuth();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const { data: accounts = [], isLoading: accountsLoading } = useAccounts();

  const cardsQuery = useQuery({
    queryKey: ["cards"],
    queryFn: neobankApi.getMyCards,
  });

  const applyCardMutation = useMutation({
    mutationFn: (payload: { accountId: string; cardType: "DEBIT" | "CREDIT" }) => neobankApi.applyForCard(payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["cards"] });
      setModalOpen(false);
      toast({ title: "Card application submitted", description: "You'll be notified once approved." });
    },
    onError: (error) => {
      toast({
        title: "Card application failed",
        description: error instanceof Error ? error.message : "Something went wrong",
        variant: "destructive",
      });
    },
  });

  const cards = useMemo(
    () =>
      (cardsQuery.data || []).map((card) => ({
        id: card.id,
        cardType: card.cardType,
        accountType: card.accountType || "SAVINGS",
        holderName: (user?.name || "USER").toUpperCase(),
        cardNumber: null,
        expiryDate: card.expiryDate || null,
        status: card.status,
        appliedDate: card.appliedAt || new Date().toISOString(),
      })) as UiCard[],
    [cardsQuery.data, user?.name]
  );

  if (accountsLoading || cardsQuery.isLoading) {
    return (
      <div className="flex items-center justify-center h-80">
        <Loader2 className="w-6 h-6 animate-spin text-muted-foreground" />
      </div>
    );
  }

  if (cards.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center h-96 text-center">
        <CreditCard className="w-16 h-16 text-primary mb-4" />
        <h3 className="text-lg font-semibold text-foreground">No cards yet</h3>
        <p className="text-muted-foreground mt-1 mb-6">Apply for your first card to get started</p>
        <Dialog open={modalOpen} onOpenChange={setModalOpen}>
          <DialogTrigger asChild><Button className="bg-primary text-primary-foreground" disabled={accounts.length === 0}>Apply for Card</Button></DialogTrigger>
          <CardApplyModal
            accounts={accounts}
            holderName={user?.name || "USER"}
            onSubmit={(payload) => applyCardMutation.mutate(payload)}
            submitting={applyCardMutation.isPending}
          />
        </Dialog>
        {accounts.length === 0 && <p className="text-sm text-muted-foreground mt-3">Create an account first to apply for a card.</p>}
      </div>
    );
  }

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-6 pb-20 md:pb-0">
      <div className="flex justify-end">
        <Dialog open={modalOpen} onOpenChange={setModalOpen}>
          <DialogTrigger asChild>
            <Button className="bg-primary text-primary-foreground">
              <Wallet className="w-4 h-4 mr-2" /> Apply for a Card →
            </Button>
          </DialogTrigger>
          <CardApplyModal
            accounts={accounts}
            holderName={user?.name || "USER"}
            onSubmit={(payload) => applyCardMutation.mutate(payload)}
            submitting={applyCardMutation.isPending}
          />
        </Dialog>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
        {cards.map((card) => (
          <div key={card.id}>
            <BankCardVisual
              cardType={card.cardType}
              accountType={card.accountType}
              holderName={card.holderName}
              cardNumber={card.cardNumber}
              expiryDate={card.expiryDate}
              status={card.status}
              size="md"
              interactive
            />
            <div className="mt-3 px-1 flex items-center gap-2">
              <span className={`px-2.5 py-0.5 rounded-full text-xs font-medium ${statusBadge[card.status]?.className}`}>
                {statusBadge[card.status]?.label}
              </span>
              <span className="text-xs text-muted-foreground">Applied {formatDate(card.appliedDate)}</span>
            </div>
          </div>
        ))}
      </div>
    </motion.div>
  );
}

function CardApplyModal({
  accounts,
  holderName,
  onSubmit,
  submitting,
}: {
  accounts: Array<{ id: string; accountNumber: string; accountType: AccountType }>;
  holderName: string;
  onSubmit: (payload: { accountId: string; cardType: "DEBIT" | "CREDIT" }) => void;
  submitting: boolean;
}) {
  const [accountId, setAccountId] = useState("");
  const [cardType, setCardType] = useState<"DEBIT" | "CREDIT">("DEBIT");

  const selectedAccount = accounts.find((a) => a.id === accountId);

  const handleSubmit = () => {
    if (!accountId) return;
    onSubmit({ accountId, cardType });
  };

  return (
    <DialogContent className="bg-card border-border max-w-2xl">
      <DialogHeader><DialogTitle className="text-foreground">Apply for a Card</DialogTitle></DialogHeader>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mt-4">
        {/* Form */}
        <div className="space-y-4">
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
            <label className="text-sm text-muted-foreground mb-1.5 block">Card Type</label>
            <div className="grid grid-cols-2 gap-3">
              {(["DEBIT", "CREDIT"] as const).map((type) => (
                <button key={type} onClick={() => setCardType(type)}
                  className={`p-4 rounded-lg border text-left transition-colors ${
                    cardType === type ? "border-primary bg-neo-accentMuted" : "border-border hover:border-primary/40"
                  }`}
                >
                  <div className="flex items-center gap-2 mb-1">
                    {type === "DEBIT" ? <CreditCard className="w-4 h-4 text-primary" /> : <Wallet className="w-4 h-4 text-primary" />}
                    <span className="text-sm font-medium text-foreground">{type} CARD</span>
                  </div>
                  <p className="text-xs text-muted-foreground">
                    {type === "DEBIT" ? "Spend what you have" : "Buy now, pay later"}
                  </p>
                </button>
              ))}
            </div>
          </div>

          <Button onClick={handleSubmit} disabled={!accountId || submitting} className="w-full bg-primary text-primary-foreground">
            {submitting ? <><Loader2 className="w-4 h-4 mr-2 animate-spin" /> Submitting...</> : "Submit Application"}
          </Button>
        </div>

        {/* Live preview */}
        <div className="flex flex-col items-center justify-center">
          <AnimatePresence mode="wait">
            <motion.div key={`${cardType}-${accountId}`} initial={{ scale: 0.9, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: 0.9, opacity: 0 }} transition={{ duration: 0.3 }}>
              <BankCardVisual
                cardType={cardType}
                accountType={selectedAccount?.accountType || "SAVINGS"}
                holderName={holderName.toUpperCase()}
                cardNumber={null}
                expiryDate={null}
                status="PENDING"
                size="md"
                interactive={false}
              />
            </motion.div>
          </AnimatePresence>
          <p className="text-xs text-muted-foreground mt-4 text-center">Your card will be reviewed within 24 hours</p>
        </div>
      </div>
    </DialogContent>
  );
}
