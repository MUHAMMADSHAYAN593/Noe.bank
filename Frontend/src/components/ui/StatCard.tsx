import { LucideIcon } from "lucide-react";

interface StatCardProps {
  label: string;
  value: string;
  icon: LucideIcon;
  trend?: string;
  trendUp?: boolean;
}

export default function StatCard({ label, value, icon: Icon, trend, trendUp }: StatCardProps) {
  return (
    <div className="bg-card rounded-lg p-5 border border-border hover:shadow-neo-glow transition-shadow">
      <div className="flex items-start justify-between">
        <div>
          <p className="text-xs text-muted-foreground mb-1">{label}</p>
          <p className="text-2xl font-bold font-mono text-foreground">{value}</p>
          {trend && (
            <span className={`text-xs mt-1 inline-block ${trendUp ? "text-neo-success" : "text-neo-danger"}`}>
              {trend}
            </span>
          )}
        </div>
        <div className="w-10 h-10 rounded-lg bg-neo-accentMuted flex items-center justify-center">
          <Icon className="w-5 h-5 text-primary" />
        </div>
      </div>
    </div>
  );
}
