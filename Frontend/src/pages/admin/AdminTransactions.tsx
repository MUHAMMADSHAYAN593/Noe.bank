import { useState, useMemo } from "react";
import { motion } from "framer-motion";
import { Download, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { mockAllTransactions } from "@/data/mockData";
import { formatCurrency, formatDate } from "@/utils/formatCurrency";

const typeColors: Record<string, string> = {
  DEPOSIT: "bg-neo-successMuted text-neo-success",
  TRANSFER: "bg-neo-accentMuted text-primary",
  BILL_PAY: "bg-neo-warningMuted text-neo-warning",
  TOP_UP: "bg-neo-warningMuted text-neo-warning",
  WITHDRAWAL: "bg-neo-dangerMuted text-neo-danger",
};

export default function AdminTransactions() {
  const [typeFilter, setTypeFilter] = useState("all");
  const [page, setPage] = useState(1);
  const perPage = 10;

  const filtered = useMemo(() => {
    let txs = mockAllTransactions;
    if (typeFilter !== "all") txs = txs.filter((t) => t.type === typeFilter);
    return txs;
  }, [typeFilter]);

  const paged = filtered.slice((page - 1) * perPage, page * perPage);
  const totalPages = Math.ceil(filtered.length / perPage);

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-4 pb-20 md:pb-0">
      <div className="flex flex-wrap gap-3 items-center justify-between">
        <div className="flex gap-3">
          <Select value={typeFilter} onValueChange={(v) => { setTypeFilter(v); setPage(1); }}>
            <SelectTrigger className="w-[150px] bg-secondary border-border"><SelectValue placeholder="All Types" /></SelectTrigger>
            <SelectContent className="bg-card border-border">
              <SelectItem value="all">All Types</SelectItem>
              <SelectItem value="DEPOSIT">Deposit</SelectItem>
              <SelectItem value="TRANSFER">Transfer</SelectItem>
              <SelectItem value="BILL_PAY">Bill Pay</SelectItem>
              <SelectItem value="TOP_UP">Top-Up</SelectItem>
            </SelectContent>
          </Select>
          {typeFilter !== "all" && (
            <Button variant="ghost" size="sm" onClick={() => { setTypeFilter("all"); setPage(1); }} className="text-muted-foreground">
              <X className="w-3 h-3 mr-1" /> Clear
            </Button>
          )}
        </div>
        <span className="text-sm text-muted-foreground">{filtered.length} transactions</span>
      </div>

      <div className="bg-card rounded-lg border border-border overflow-hidden">
        <table className="w-full">
          <thead>
            <tr className="border-b border-border bg-secondary/50">
              <th className="px-4 py-3 text-left text-xs font-medium text-muted-foreground">Date</th>
              <th className="px-4 py-3 text-left text-xs font-medium text-muted-foreground">Type</th>
              <th className="px-4 py-3 text-left text-xs font-medium text-muted-foreground">Description</th>
              <th className="px-4 py-3 text-left text-xs font-medium text-muted-foreground">From</th>
              <th className="px-4 py-3 text-left text-xs font-medium text-muted-foreground">To</th>
              <th className="px-4 py-3 text-right text-xs font-medium text-muted-foreground">Amount</th>
              <th className="px-4 py-3 text-right text-xs font-medium text-muted-foreground">Status</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border">
            {paged.map((tx) => (
              <tr key={tx.id} className="hover:bg-secondary/30 transition-colors">
                <td className="px-4 py-3 text-sm text-muted-foreground whitespace-nowrap">{formatDate(tx.date)}</td>
                <td className="px-4 py-3">
                  <span className={`px-2 py-0.5 rounded-full text-[10px] font-medium ${typeColors[tx.type] || ""}`}>{tx.type.replace("_", " ")}</span>
                </td>
                <td className="px-4 py-3 text-sm text-foreground">{tx.description}</td>
                <td className="px-4 py-3 text-sm text-muted-foreground font-mono">{tx.fromAccount ? `••••${tx.fromAccount.slice(-4)}` : "—"}</td>
                <td className="px-4 py-3 text-sm text-muted-foreground font-mono">{tx.toAccount ? `••••${tx.toAccount.slice(-4)}` : "—"}</td>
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
