import { useParams, Link } from "react-router-dom";
import { motion } from "framer-motion";
import { ArrowLeft, Shield } from "lucide-react";
import BankCardVisual from "@/components/ui/BankCardVisual";
import { mockAdminUsers, mockTransactions } from "@/data/mockData";
import { formatCurrency, formatDate } from "@/utils/formatCurrency";

export default function AdminUserDetail() {
  const { id } = useParams();
  const user = mockAdminUsers.find((u) => u.id === id) || mockAdminUsers[0];
  const initials = user.name.split(" ").map((n) => n[0]).join("").toUpperCase().slice(0, 2);
  const txs = mockTransactions.slice(0, 10);

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-6 pb-20 md:pb-0">
      <Link to="/admin/users" className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground">
        <ArrowLeft className="w-4 h-4" /> Back to Users
      </Link>

      {/* Header */}
      <div className="flex items-center gap-4">
        <div className="w-14 h-14 rounded-full bg-primary flex items-center justify-center text-primary-foreground text-xl font-medium">{initials}</div>
        <div>
          <h2 className="text-xl font-semibold text-foreground">{user.name}</h2>
          <p className="text-sm text-muted-foreground">{user.email}</p>
          <div className="flex items-center gap-2 mt-1">
            <span className={`px-2.5 py-0.5 rounded-full text-xs font-medium ${user.role === "ADMIN" ? "bg-neo-warningMuted text-neo-warning" : "bg-neo-accentMuted text-primary"}`}>
              <Shield className="w-3 h-3 inline mr-1" />{user.role}
            </span>
            <span className="text-xs text-muted-foreground">Joined {user.joinedDate}</span>
          </div>
        </div>
      </div>

      {/* Accounts */}
      <div>
        <h3 className="font-semibold text-foreground mb-3">Accounts ({user.accounts.length})</h3>
        {user.accounts.length === 0 ? (
          <p className="text-sm text-muted-foreground">No accounts</p>
        ) : (
          <div className="flex flex-wrap gap-4">
            {user.accounts.map((acc) => (
              <div key={acc.id}>
                <BankCardVisual cardType="DEBIT" accountType={acc.accountType} holderName={user.name.toUpperCase()} cardNumber={`•••• •••• •••• ${acc.accountNumber.slice(-4)}`} expiryDate="12/27" size="sm" interactive={false} status="ACTIVE" />
                <p className="mt-2 text-xs text-muted-foreground font-mono">{acc.accountNumber}</p>
                <p className="text-sm font-mono font-bold text-foreground">{formatCurrency(acc.balance)}</p>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Transactions */}
      <div className="bg-card rounded-lg border border-border overflow-hidden">
        <div className="px-5 py-4 border-b border-border"><h3 className="font-semibold text-foreground">Recent Transactions</h3></div>
        <div className="divide-y divide-border">
          {txs.map((tx) => (
            <div key={tx.id} className="px-5 py-3 flex items-center justify-between hover:bg-secondary/30 transition-colors">
              <div>
                <p className="text-sm text-foreground">{tx.description}</p>
                <p className="text-xs text-muted-foreground">{formatDate(tx.date)}</p>
              </div>
              <p className={`font-mono text-sm font-medium ${tx.amount > 0 ? "text-neo-success" : "text-neo-danger"}`}>
                {tx.amount > 0 ? "+" : ""}{formatCurrency(Math.abs(tx.amount))}
              </p>
            </div>
          ))}
        </div>
      </div>
    </motion.div>
  );
}
