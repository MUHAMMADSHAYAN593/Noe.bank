import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { CheckCircle, XCircle, ChevronDown, ChevronUp, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from "@/components/ui/alert-dialog";
import BankCardVisual from "@/components/ui/BankCardVisual";
import { mockAdminCards, mockAdminUsers, Card } from "@/data/mockData";
import { useToast } from "@/hooks/use-toast";

const statusBadge: Record<string, { className: string; label: string }> = {
  PENDING: { className: "bg-neo-warningMuted text-neo-warning", label: "⏳ Pending" },
  APPROVED: { className: "bg-neo-accentMuted text-primary", label: "✓ Approved" },
  ACTIVE: { className: "bg-neo-successMuted text-neo-success", label: "● Active" },
  REJECTED: { className: "bg-secondary text-muted-foreground", label: "✗ Rejected" },
  BLOCKED: { className: "bg-neo-dangerMuted text-neo-danger", label: "⊘ Blocked" },
};

const filters = ["All", "PENDING", "APPROVED", "REJECTED"] as const;

export default function AdminCards() {
  const [cards, setCards] = useState<Card[]>(mockAdminCards);
  const [filter, setFilter] = useState<string>("All");
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [processing, setProcessing] = useState<string | null>(null);
  const { toast } = useToast();

  const filtered = filter === "All" ? cards : cards.filter((c) => c.status === filter);
  const pendingCount = cards.filter((c) => c.status === "PENDING").length;

  const findUser = (card: Card) => mockAdminUsers.find((u) => u.accounts.some((a) => a.id === card.accountId));

  const handleApprove = (cardId: string) => {
    setProcessing(cardId);
    setTimeout(() => {
      setCards(cards.map((c) =>
        c.id === cardId
          ? { ...c, status: "APPROVED" as const, cardNumber: `•••• •••• •••• ${Math.floor(1000 + Math.random() * 9000)}`, expiryDate: "02/30" }
          : c
      ));
      setProcessing(null);
      toast({ title: "Card approved!", description: "Card number has been generated." });
    }, 1000);
  };

  const handleReject = (cardId: string) => {
    setProcessing(cardId);
    setTimeout(() => {
      setCards(cards.map((c) => c.id === cardId ? { ...c, status: "REJECTED" as const } : c));
      setProcessing(null);
      toast({ title: "Card application rejected." });
    }, 800);
  };

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-4 pb-20 md:pb-0">
      {/* Filter tabs */}
      <div className="flex items-center gap-2 flex-wrap">
        {filters.map((f) => (
          <button
            key={f}
            onClick={() => setFilter(f)}
            className={`px-4 py-1.5 rounded-full text-sm font-medium transition-colors ${
              filter === f ? "bg-primary text-primary-foreground" : "bg-secondary text-muted-foreground hover:text-foreground"
            }`}
          >
            {f === "All" ? "All" : f.charAt(0) + f.slice(1).toLowerCase()}
            {f === "PENDING" && pendingCount > 0 && (
              <span className="ml-1.5 px-1.5 py-0.5 rounded-full bg-neo-warning/20 text-neo-warning text-[10px]">{pendingCount}</span>
            )}
          </button>
        ))}
      </div>

      {/* Table */}
      <div className="bg-card rounded-lg border border-border overflow-hidden">
        <div className="divide-y divide-border">
          {filtered.map((card) => {
            const user = findUser(card);
            const isExpanded = expandedId === card.id;
            const isProcessing = processing === card.id;

            return (
              <div key={card.id}>
                {/* Row */}
                <div
                  className="px-5 py-4 flex items-center justify-between cursor-pointer hover:bg-secondary/30 transition-colors"
                  onClick={() => setExpandedId(isExpanded ? null : card.id)}
                >
                  <div className="flex items-center gap-4 flex-1 min-w-0">
                    <div className="w-8 h-8 rounded-full bg-primary flex items-center justify-center text-primary-foreground text-xs font-medium flex-shrink-0">
                      {user?.name.split(" ").map((n) => n[0]).join("").toUpperCase().slice(0, 2)}
                    </div>
                    <div className="min-w-0">
                      <p className="text-sm font-medium text-foreground truncate">{user?.name}</p>
                      <p className="text-xs text-muted-foreground truncate">{user?.email}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-4">
                    <span className="text-xs text-muted-foreground hidden sm:block">{card.cardType}</span>
                    <span className="text-xs text-muted-foreground hidden md:block">{card.appliedDate}</span>
                    <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-medium ${statusBadge[card.status]?.className}`}>
                      {statusBadge[card.status]?.label}
                    </span>
                    {isExpanded ? <ChevronUp className="w-4 h-4 text-muted-foreground" /> : <ChevronDown className="w-4 h-4 text-muted-foreground" />}
                  </div>
                </div>

                {/* Expanded panel */}
                <AnimatePresence>
                  {isExpanded && (
                    <motion.div
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: "auto", opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      transition={{ duration: 0.3 }}
                      className="overflow-hidden"
                    >
                      <div className="px-5 pb-5 pt-1">
                        <div className="bg-secondary/50 rounded-xl p-5 grid grid-cols-1 md:grid-cols-[auto_1fr] gap-6">
                          <BankCardVisual
                            cardType={card.cardType}
                            accountType={card.accountType}
                            holderName={card.holderName}
                            cardNumber={card.cardNumber}
                            expiryDate={card.expiryDate}
                            status={card.status}
                            size="md"
                            interactive={false}
                          />
                          <div className="space-y-3">
                            <div className="grid grid-cols-2 gap-3 text-sm">
                              <div>
                                <span className="text-muted-foreground">User</span>
                                <p className="text-foreground font-medium">{user?.name}</p>
                              </div>
                              <div>
                                <span className="text-muted-foreground">Email</span>
                                <p className="text-foreground">{user?.email}</p>
                              </div>
                              <div>
                                <span className="text-muted-foreground">Card Type</span>
                                <p className="text-foreground font-medium">{card.cardType}</p>
                              </div>
                              <div>
                                <span className="text-muted-foreground">Account Type</span>
                                <p className="text-foreground">{card.accountType}</p>
                              </div>
                              <div>
                                <span className="text-muted-foreground">Applied</span>
                                <p className="text-foreground">{card.appliedDate}</p>
                              </div>
                              <div>
                                <span className="text-muted-foreground">Status</span>
                                <p className="text-foreground">{card.status}</p>
                              </div>
                            </div>

                            {card.status === "PENDING" && (
                              <div className="flex gap-3 pt-2">
                                <Button onClick={() => handleApprove(card.id)} disabled={isProcessing} className="bg-neo-success text-foreground hover:bg-neo-success/90">
                                  {isProcessing ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : <CheckCircle className="w-4 h-4 mr-2" />}
                                  Approve
                                </Button>
                                <AlertDialog>
                                  <AlertDialogTrigger asChild>
                                    <Button variant="outline" disabled={isProcessing} className="border-neo-danger/40 text-neo-danger hover:bg-neo-dangerMuted">
                                      <XCircle className="w-4 h-4 mr-2" /> Reject
                                    </Button>
                                  </AlertDialogTrigger>
                                  <AlertDialogContent className="bg-card border-border">
                                    <AlertDialogHeader>
                                      <AlertDialogTitle className="text-foreground">Reject this application?</AlertDialogTitle>
                                      <AlertDialogDescription className="text-muted-foreground">
                                        This will reject {card.holderName}'s {card.cardType} card application. This action cannot be undone.
                                      </AlertDialogDescription>
                                    </AlertDialogHeader>
                                    <AlertDialogFooter>
                                      <AlertDialogCancel className="border-border text-foreground">Cancel</AlertDialogCancel>
                                      <AlertDialogAction onClick={() => handleReject(card.id)} className="bg-destructive text-destructive-foreground">
                                        Reject
                                      </AlertDialogAction>
                                    </AlertDialogFooter>
                                  </AlertDialogContent>
                                </AlertDialog>
                              </div>
                            )}
                          </div>
                        </div>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            );
          })}

          {filtered.length === 0 && (
            <div className="py-12 text-center">
              <p className="text-muted-foreground">No card applications found</p>
            </div>
          )}
        </div>
      </div>
    </motion.div>
  );
}
