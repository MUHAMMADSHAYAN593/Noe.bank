import { motion } from "framer-motion";
import { Link } from "react-router-dom";
import { Users, CreditCard, BarChart2, AlertTriangle, Wallet } from "lucide-react";
import StatCard from "@/components/ui/StatCard";
import { mockAdminUsers, mockAllTransactions, mockAdminCards } from "@/data/mockData";
import { formatCurrency } from "@/utils/formatCurrency";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell, Legend } from "recharts";

const fadeIn = { hidden: { opacity: 0, y: 20 }, visible: { opacity: 1, y: 0, transition: { duration: 0.4 } } };
const stagger = { visible: { transition: { staggerChildren: 0.08 } } };

const barData = [
  { day: "Mon", txns: 12 }, { day: "Tue", txns: 18 }, { day: "Wed", txns: 8 },
  { day: "Thu", txns: 24 }, { day: "Fri", txns: 15 }, { day: "Sat", txns: 6 }, { day: "Sun", txns: 9 },
];

const pieData = [
  { name: "Transfer", value: 40, color: "hsl(245, 58%, 61%)" },
  { name: "Deposit", value: 25, color: "hsl(142, 71%, 45%)" },
  { name: "Bill Pay", value: 20, color: "hsl(38, 92%, 50%)" },
  { name: "Top-Up", value: 15, color: "hsl(0, 84%, 60%)" },
];

export default function AdminDashboard() {
  const pendingCards = mockAdminCards.filter((c) => c.status === "PENDING").length;
  const totalBalance = mockAdminUsers.reduce((s, u) => s + u.totalBalance, 0);

  return (
    <motion.div initial="hidden" animate="visible" variants={stagger} className="space-y-6 pb-20 md:pb-0">
      {pendingCards > 0 && (
        <motion.div variants={fadeIn}>
          <Link to="/admin/cards" className="flex items-center gap-3 p-4 rounded-lg bg-neo-warningMuted border border-neo-warning/20 hover:border-neo-warning/40 transition-colors">
            <AlertTriangle className="w-5 h-5 text-neo-warning" />
            <span className="text-sm text-foreground">{pendingCards} card application{pendingCards > 1 ? "s" : ""} awaiting review →</span>
          </Link>
        </motion.div>
      )}

      <motion.div variants={fadeIn} className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard label="Total Users" value={String(mockAdminUsers.length)} icon={Users} />
        <StatCard label="Total Accounts" value={String(mockAdminUsers.reduce((s, u) => s + u.accounts.length, 0))} icon={CreditCard} />
        <StatCard label="Total Transactions" value={String(mockAllTransactions.length)} icon={BarChart2} />
        <StatCard label="Pending Cards" value={String(pendingCards)} icon={Wallet} />
      </motion.div>

      <motion.div variants={fadeIn} className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Bar chart */}
        <div className="bg-card rounded-lg border border-border p-5">
          <h3 className="font-semibold text-foreground mb-4">Transactions / Day (Last 7 Days)</h3>
          <ResponsiveContainer width="100%" height={250}>
            <BarChart data={barData}>
              <CartesianGrid strokeDasharray="3 3" stroke="hsl(240,4%,24%)" />
              <XAxis dataKey="day" stroke="hsl(240,4%,44%)" fontSize={12} />
              <YAxis stroke="hsl(240,4%,44%)" fontSize={12} />
              <Tooltip contentStyle={{ background: "hsl(240,4%,11%)", border: "1px solid hsl(240,4%,24%)", borderRadius: 8, color: "hsl(0,0%,98%)" }} />
              <Bar dataKey="txns" fill="hsl(245,58%,61%)" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>

        {/* Pie chart */}
        <div className="bg-card rounded-lg border border-border p-5">
          <h3 className="font-semibold text-foreground mb-4">Transaction Type Split</h3>
          <ResponsiveContainer width="100%" height={250}>
            <PieChart>
              <Pie data={pieData} dataKey="value" cx="50%" cy="50%" innerRadius={50} outerRadius={90} paddingAngle={4}>
                {pieData.map((entry, i) => <Cell key={i} fill={entry.color} />)}
              </Pie>
              <Legend formatter={(value) => <span style={{ color: "hsl(240,5%,90%)", fontSize: 12 }}>{value}</span>} />
              <Tooltip contentStyle={{ background: "hsl(240,4%,11%)", border: "1px solid hsl(240,4%,24%)", borderRadius: 8, color: "hsl(0,0%,98%)" }} />
            </PieChart>
          </ResponsiveContainer>
        </div>
      </motion.div>
    </motion.div>
  );
}
