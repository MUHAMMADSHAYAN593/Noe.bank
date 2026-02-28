import { useMemo } from "react";
import { motion } from "framer-motion";
import { ArrowRightLeft, PlusCircle, FileText, Smartphone, CreditCard, Clock, Wallet, TrendingUp, Loader2 } from "lucide-react";
import { Link } from "react-router-dom";
import StatCard from "@/components/ui/StatCard";
import { useAuth } from "@/context/AuthContext";
import { formatCurrency, formatDate } from "@/utils/formatCurrency";
import { useAccounts } from "@/hooks/useAccounts";
import { getAccountNumber, neobankApi } from "@/lib/api";
import { useQuery } from "@tanstack/react-query";

const fadeIn = {
  hidden: { opacity: 0, y: 20 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.5 } },
};

const stagger = { visible: { transition: { staggerChildren: 0.08 } } };

const quickActions = [
  { icon: ArrowRightLeft, label: "Send Money", to: "/transfer" },
  { icon: PlusCircle, label: "Deposit", to: "/accounts" },
  { icon: FileText, label: "Pay Bill", to: "/bill-pay" },
  { icon: Smartphone, label: "Top-Up", to: "/topup" },
  { icon: CreditCard, label: "Apply Card", to: "/cards" },
  { icon: Clock, label: "History", to: "/transactions" },
];

function getGreeting() {
  const h = new Date().getHours();
  if (h < 12) return "Good morning";
  if (h < 17) return "Good afternoon";
  return "Good evening";
}

export default function Dashboard() {
  const { user } = useAuth();
  const { data: accounts = [], isLoading: accountsLoading } = useAccounts();
  const firstName = user?.name?.split(" ")[0] || "there";

  const cardsQuery = useQuery({
    queryKey: ["cards"],
    queryFn: neobankApi.getMyCards,
    enabled: !!user,
  });

  const transactionsQuery = useQuery({
    queryKey: ["dashboard-transactions", accounts.map((a) => a.id).join(",")],
    enabled: accounts.length > 0,
    queryFn: async () => {
      const grouped = await Promise.all(
        accounts.map(async (account) => {
          const response = await neobankApi.getTransactionHistory(account.id, { page: 1, limit: 20 });
          return response.transactions.map((tx) => {
            const fromAccountNumber = getAccountNumber(tx.fromAccount);
            const toAccountNumber = getAccountNumber(tx.toAccount);
            let signedAmount = -tx.amount;

            if (tx.type === "DEPOSIT") {
              signedAmount = tx.amount;
            } else if (toAccountNumber === account.accountNumber && fromAccountNumber !== account.accountNumber) {
              signedAmount = tx.amount;
            } else if (fromAccountNumber === account.accountNumber) {
              signedAmount = -tx.amount;
            }

            return {
              id: `${tx._id}-${account.id}`,
              date: tx.createdAt,
              desc: tx.description || tx.type.replace("_", " "),
              type: tx.type,
              amount: signedAmount,
              status: tx.status,
            };
          });
        })
      );

      return grouped.flat().sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
    },
  });

  const totalBalance = useMemo(
    () => accounts.reduce((sum, account) => sum + account.balance, 0),
    [accounts]
  );
  const activeAccounts = useMemo(
    () => accounts.filter((account) => account.status === "ACTIVE").length,
    [accounts]
  );
  const pendingCards = useMemo(
    () => (cardsQuery.data || []).filter((card) => card.status === "PENDING").length,
    [cardsQuery.data]
  );

  const recentTransactions = useMemo(
    () => (transactionsQuery.data || []).slice(0, 5),
    [transactionsQuery.data]
  );

  const thisMonthTxnCount = useMemo(() => {
    const now = new Date();
    return (transactionsQuery.data || []).filter((tx) => {
      const date = new Date(tx.date);
      return date.getMonth() === now.getMonth() && date.getFullYear() === now.getFullYear();
    }).length;
  }, [transactionsQuery.data]);

  if (accountsLoading) {
    return (
      <div className="flex items-center justify-center h-80">
        <Loader2 className="w-6 h-6 animate-spin text-muted-foreground" />
      </div>
    );
  }

  return (
    <motion.div initial="hidden" animate="visible" variants={stagger} className="space-y-6 pb-20 md:pb-0">
      {/* Greeting */}
      <motion.div variants={fadeIn}>
        <h2 className="font-display text-2xl md:text-3xl text-foreground">
          {getGreeting()}, {firstName} 👋
        </h2>
        <p className="text-muted-foreground mt-1">Here's what's happening with your money today.</p>
      </motion.div>

      {/* Stat cards */}
      <motion.div variants={fadeIn} className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard label="Total Balance" value={formatCurrency(totalBalance)} icon={Wallet} />
        <StatCard label="Active Accounts" value={String(activeAccounts)} icon={CreditCard} />
        <StatCard label="This Month" value={`${thisMonthTxnCount} Txns`} icon={TrendingUp} />
        <StatCard label="Pending Cards" value={String(pendingCards)} icon={CreditCard} />
      </motion.div>

      {/* Two-column: Transactions + Quick Actions */}
      <div className="grid grid-cols-1 lg:grid-cols-[1fr_320px] gap-6">
        {/* Recent Transactions */}
        <motion.div variants={fadeIn} className="bg-card rounded-lg border border-border overflow-hidden">
          <div className="px-5 py-4 border-b border-border flex items-center justify-between">
            <h3 className="font-semibold text-foreground">Recent Transactions</h3>
            <Link to="/transactions" className="text-xs text-primary hover:underline">View all</Link>
          </div>
          <div className="divide-y divide-border">
            {transactionsQuery.isLoading && (
              <div className="py-8 flex justify-center">
                <Loader2 className="w-5 h-5 animate-spin text-muted-foreground" />
              </div>
            )}
            {recentTransactions.map((tx) => (
              <div key={tx.id} className="px-5 py-3 flex items-center justify-between hover:bg-secondary/50 transition-colors">
                <div>
                  <p className="text-sm text-foreground">{tx.desc}</p>
                  <p className="text-xs text-muted-foreground">{formatDate(tx.date)}</p>
                </div>
                <div className="text-right">
                  <p className={`font-mono text-sm font-medium ${tx.amount > 0 ? "text-neo-success" : "text-neo-danger"}`}>
                    {tx.amount > 0 ? "+" : ""}{formatCurrency(Math.abs(tx.amount))}
                  </p>
                  <span className="text-[10px] text-muted-foreground uppercase">{tx.type.replace("_", " ")}</span>
                </div>
              </div>
            ))}
            {!transactionsQuery.isLoading && recentTransactions.length === 0 && (
              <div className="py-8 text-center text-sm text-muted-foreground">
                No recent transactions yet.
              </div>
            )}
          </div>
        </motion.div>

        {/* Quick Actions */}
        <motion.div variants={fadeIn}>
          <h3 className="font-semibold text-foreground mb-3">Quick Actions</h3>
          <div className="grid grid-cols-2 gap-3">
            {quickActions.map((action) => (
              <Link
                key={action.to}
                to={action.to}
                className="flex flex-col items-center gap-2 p-4 rounded-xl bg-card border border-border hover:border-primary/40 hover:shadow-neo-glow transition-all text-center group"
              >
                <action.icon className="w-5 h-5 text-muted-foreground group-hover:text-primary transition-colors" />
                <span className="text-xs text-muted-foreground group-hover:text-foreground transition-colors">{action.label}</span>
              </Link>
            ))}
          </div>
        </motion.div>
      </div>
    </motion.div>
  );
}
