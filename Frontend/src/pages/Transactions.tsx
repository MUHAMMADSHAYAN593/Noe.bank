import { useMemo, useState } from "react";
import { motion } from "framer-motion";
import { Download, Loader2, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { formatCurrency, formatDate } from "@/utils/formatCurrency";
import { useAccounts } from "@/hooks/useAccounts";
import { getAccountNumber, neobankApi } from "@/lib/api";
import { useQuery } from "@tanstack/react-query";

const typeColors: Record<string, string> = {
  DEPOSIT: "bg-neo-successMuted text-neo-success",
  TRANSFER: "bg-neo-accentMuted text-primary",
  BILL_PAYMENT: "bg-neo-warningMuted text-neo-warning",
  MOBILE_TOPUP: "bg-neo-warningMuted text-neo-warning",
};

interface UiTransaction {
  id: string;
  date: string;
  description: string;
  type: string;
  amount: number;
  status: string;
}

export default function Transactions() {
  const { data: accounts = [], isLoading: accountsLoading } = useAccounts();
  const [accountFilter, setAccountFilter] = useState("all");
  const [typeFilter, setTypeFilter] = useState("all");
  const [page, setPage] = useState(1);
  const perPage = 8;

  const transactionsQuery = useQuery({
    queryKey: ["transactions", accountFilter, typeFilter, accounts.map((a) => a.id).join(",")],
    enabled: accounts.length > 0,
    queryFn: async () => {
      const selectedAccounts = accountFilter === "all" ? accounts : accounts.filter((a) => a.id === accountFilter);
      const txType = typeFilter === "all" ? undefined : typeFilter;

      const grouped = await Promise.all(
        selectedAccounts.map(async (account) => {
          const response = await neobankApi.getTransactionHistory(account.id, { page: 1, limit: 100, type: txType });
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
              description: tx.description || `${tx.type.replace("_", " ")} transaction`,
              type: tx.type,
              amount: signedAmount,
              status: tx.status,
            } as UiTransaction;
          });
        })
      );

      return grouped.flat().sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
    },
  });

  const filtered = transactionsQuery.data || [];

  const paged = filtered.slice((page - 1) * perPage, page * perPage);
  const totalPages = Math.ceil(filtered.length / perPage);

  const exportCSV = () => {
    const rows = [["Date", "Description", "Type", "Amount", "Status"]];
    filtered.forEach((tx) => rows.push([tx.date, tx.description, tx.type, String(tx.amount), tx.status]));
    const csv = rows.map((r) => r.join(",")).join("\n");
    const blob = new Blob([csv], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "transactions.csv";
    a.click();
  };

  const clearFilters = () => { setAccountFilter("all"); setTypeFilter("all"); setPage(1); };

  if (accountsLoading) {
    return (
      <div className="flex items-center justify-center h-80">
        <Loader2 className="w-6 h-6 animate-spin text-muted-foreground" />
      </div>
    );
  }

  if (accounts.length === 0) {
    return <p className="text-muted-foreground">No accounts found. Create an account to view transactions.</p>;
  }

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-4 pb-20 md:pb-0">
      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-3 items-start sm:items-center justify-between">
        <div className="flex flex-wrap gap-3">
          <Select value={accountFilter} onValueChange={setAccountFilter}>
            <SelectTrigger className="w-[180px] bg-secondary border-border"><SelectValue placeholder="All Accounts" /></SelectTrigger>
            <SelectContent className="bg-card border-border">
              <SelectItem value="all">All Accounts</SelectItem>
              {accounts.map((a) => <SelectItem key={a.id} value={a.id}>••••{a.accountNumber.slice(-4)}</SelectItem>)}
            </SelectContent>
          </Select>
          <Select value={typeFilter} onValueChange={(v) => { setTypeFilter(v); setPage(1); }}>
            <SelectTrigger className="w-[150px] bg-secondary border-border"><SelectValue placeholder="All Types" /></SelectTrigger>
            <SelectContent className="bg-card border-border">
              <SelectItem value="all">All Types</SelectItem>
              <SelectItem value="DEPOSIT">Deposit</SelectItem>
              <SelectItem value="TRANSFER">Transfer</SelectItem>
              <SelectItem value="BILL_PAYMENT">Bill Pay</SelectItem>
              <SelectItem value="MOBILE_TOPUP">Top-Up</SelectItem>
            </SelectContent>
          </Select>
          {(accountFilter !== "all" || typeFilter !== "all") && (
            <Button variant="ghost" size="sm" onClick={clearFilters} className="text-muted-foreground">
              <X className="w-3 h-3 mr-1" /> Clear
            </Button>
          )}
        </div>
        <Button variant="outline" size="sm" onClick={exportCSV} className="border-border text-muted-foreground">
          <Download className="w-3.5 h-3.5 mr-1.5" /> Export CSV
        </Button>
      </div>

      {/* Table */}
      <div className="bg-card rounded-lg border border-border overflow-hidden">
        {transactionsQuery.isLoading && (
          <div className="py-8 flex justify-center">
            <Loader2 className="w-5 h-5 animate-spin text-muted-foreground" />
          </div>
        )}
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-border bg-secondary/50">
                <th className="px-4 py-3 text-left text-xs font-medium text-muted-foreground">Date</th>
                <th className="px-4 py-3 text-left text-xs font-medium text-muted-foreground">Type</th>
                <th className="px-4 py-3 text-left text-xs font-medium text-muted-foreground">Description</th>
                <th className="px-4 py-3 text-right text-xs font-medium text-muted-foreground">Amount</th>
                <th className="px-4 py-3 text-right text-xs font-medium text-muted-foreground">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {paged.map((tx) => (
                <tr key={tx.id} className="hover:bg-secondary/30 transition-colors">
                  <td className="px-4 py-3 text-sm text-muted-foreground whitespace-nowrap">{formatDate(tx.date)}</td>
                  <td className="px-4 py-3">
                    <span className={`px-2 py-0.5 rounded-full text-[10px] font-medium ${typeColors[tx.type] || ""}`}>
                      {tx.type.replace("_", " ")}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-sm text-foreground">{tx.description}</td>
                  <td className={`px-4 py-3 text-sm text-right font-mono font-medium ${tx.amount > 0 ? "text-neo-success" : "text-neo-danger"}`}>
                    {tx.amount > 0 ? "+" : ""}{formatCurrency(Math.abs(tx.amount))}
                  </td>
                  <td className="px-4 py-3 text-right">
                    <span className="px-2 py-0.5 rounded-full text-[10px] font-medium bg-neo-successMuted text-neo-success">{tx.status}</span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        {paged.length === 0 && (
          <div className="py-12 text-center">
            <p className="text-muted-foreground">No transactions found</p>
            <Button variant="ghost" size="sm" onClick={clearFilters} className="mt-2 text-primary">Clear Filters</Button>
          </div>
        )}
      </div>

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="flex justify-center gap-2">
          <Button variant="outline" size="sm" disabled={page <= 1} onClick={() => setPage(page - 1)} className="border-border">← Previous</Button>
          <span className="flex items-center text-sm text-muted-foreground">Page {page} of {totalPages}</span>
          <Button variant="outline" size="sm" disabled={page >= totalPages} onClick={() => setPage(page + 1)} className="border-border">Next →</Button>
        </div>
      )}
    </motion.div>
  );
}
