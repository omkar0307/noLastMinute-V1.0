import { cn } from "@/lib/utils";
import { LucideIcon, TrendingUp, TrendingDown } from "lucide-react";

interface StatCardProps {
  title: string;
  value?: string | number;
  icon: LucideIcon;
  trend?: {
    value: number;
    direction: "up" | "down";
  };
  loading?: boolean;
  className?: string;
}

export default function StatCard({
  title,
  value,
  icon: Icon,
  trend,
  loading = false,
  className,
}: StatCardProps) {
  return (
    <div
      className={cn(
        "glass rounded-2xl p-5 transition-all duration-300 hover:bg-white/[0.08] hover:scale-[1.02] group",
        className
      )}
    >
      <div className="flex items-start justify-between mb-4">
        <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-purple-accent/20 to-blue-accent/20 flex items-center justify-center group-hover:from-purple-accent/30 group-hover:to-blue-accent/30 transition-all duration-300">
          <Icon size={20} className="text-purple-accent" />
        </div>
        {trend && !loading && (
          <div
            className={cn(
              "flex items-center gap-1 text-xs font-medium px-2 py-1 rounded-lg",
              trend.direction === "up"
                ? "text-emerald-400 bg-emerald-500/10"
                : "text-red-400 bg-red-500/10"
            )}
          >
            {trend.direction === "up" ? (
              <TrendingUp size={12} />
            ) : (
              <TrendingDown size={12} />
            )}
            {trend.value}%
          </div>
        )}
      </div>

      {loading ? (
        <div className="space-y-2">
          <div className="h-8 w-20 rounded-lg bg-white/[0.06] animate-pulse" />
          <div className="h-4 w-24 rounded-md bg-white/[0.04] animate-pulse" />
        </div>
      ) : (
        <>
          <p className="text-2xl font-bold text-white tracking-tight">
            {value ?? "—"}
          </p>
          <p className="text-sm text-white/40 mt-1">{title}</p>
        </>
      )}
    </div>
  );
}
