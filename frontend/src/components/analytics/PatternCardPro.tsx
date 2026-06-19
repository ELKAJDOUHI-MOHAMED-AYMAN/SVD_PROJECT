import { cn } from "@/lib/utils";
import { Badge } from "@/components/ui/badge";
import { CheckCircle2 } from "lucide-react";
import {
  BarChart, Bar, ResponsiveContainer, XAxis, YAxis, Tooltip, Cell
} from "recharts";

interface PatternCardProProps {
  emoji: string;
  title: string;
  percentage: number;
  whatItMeans: string;
  members: string[];
  memberLabel?: string;
  chartData?: { name: string; value: number }[];
  whyItMatters: string;
  suggestedActions: string[];
  variant?: "primary" | "secondary" | "accent" | "success";
}

const variantStyles = {
  primary: {
    border: "border-blue-500/30",
    bg: "bg-blue-500/5",
    badge: "bg-blue-500/10 text-blue-500 border-blue-500/30",
    accent: "text-blue-500",
    chart: "#3b82f6",
    icon: "bg-blue-500/10",
  },
  secondary: {
    border: "border-purple-500/30",
    bg: "bg-purple-500/5",
    badge: "bg-purple-500/10 text-purple-500 border-purple-500/30",
    accent: "text-purple-500",
    chart: "#a855f7",
    icon: "bg-purple-500/10",
  },
  accent: {
    border: "border-orange-500/30",
    bg: "bg-orange-500/5",
    badge: "bg-orange-500/10 text-orange-500 border-orange-500/30",
    accent: "text-orange-500",
    chart: "#f97316",
    icon: "bg-orange-500/10",
  },
  success: {
    border: "border-emerald-500/30",
    bg: "bg-emerald-500/5",
    badge: "bg-emerald-500/10 text-emerald-500 border-emerald-500/30",
    accent: "text-emerald-500",
    chart: "#10b981",
    icon: "bg-emerald-500/10",
  },
};

export function PatternCardPro({
  emoji,
  title,
  percentage,
  whatItMeans,
  members,
  memberLabel = "Clients",
  chartData,
  whyItMatters,
  suggestedActions,
  variant = "primary",
}: PatternCardProProps) {
  const styles = variantStyles[variant];
  const displayMembers = members.slice(0, 5);
  const remainingCount = members.length - 5;

  return (
    <div className={cn(
      "rounded-2xl border-2 overflow-hidden transition-all duration-300 hover:shadow-xl",
      styles.border,
      styles.bg
    )}>
      {/* Header */}
      <div className="p-6 pb-4">
        <div className="flex items-start justify-between mb-4">
          <div className="flex items-center gap-3">
            <div className={cn(
              "w-14 h-14 rounded-xl flex items-center justify-center text-2xl",
              styles.icon
            )}>
              {emoji}
            </div>
            <div>
              <h3 className="text-xl font-bold">{title}</h3>
              <Badge variant="outline" className={cn("mt-1", styles.badge)}>
                {percentage.toFixed(1)}% of data
              </Badge>
            </div>
          </div>
        </div>

        {/* What it means */}
        <div className="mb-4">
          <div className="text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-2">
            What it means
          </div>
          <p className="text-sm leading-relaxed">{whatItMeans}</p>
        </div>
      </div>

      {/* Members Section */}
      <div className="px-6 pb-4">
        <div className="text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-2">
          {memberLabel} in this pattern
        </div>
        <div className="flex flex-wrap gap-2">
          {displayMembers.map((member) => (
            <div
              key={member}
              className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-background/80 border border-border/50"
            >
              <div className={cn(
                "w-6 h-6 rounded-full flex items-center justify-center text-xs font-medium text-white",
                variant === "primary" ? "bg-blue-500" :
                  variant === "secondary" ? "bg-purple-500" :
                    variant === "accent" ? "bg-orange-500" : "bg-emerald-500"
              )}>
                {member.charAt(0).toUpperCase()}
              </div>
              <span className="text-sm font-medium">{member}</span>
            </div>
          ))}
          {remainingCount > 0 && (
            <div className="flex items-center px-3 py-1.5 rounded-full bg-muted text-muted-foreground text-sm">
              +{remainingCount} more
            </div>
          )}
        </div>
      </div>

      {/* Chart Section (if data provided) */}
      {chartData && chartData.length > 0 && (
        <div className="px-6 pb-4">
          <div className="text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-2">
            Activity distribution
          </div>
          <div className="h-24 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chartData} margin={{ top: 5, right: 5, bottom: 5, left: 5 }}>
                <XAxis
                  dataKey="name"
                  axisLine={false}
                  tickLine={false}
                  tick={{ fontSize: 10, fill: 'var(--muted-foreground)' }}
                />
                <Tooltip
                  contentStyle={{
                    backgroundColor: 'var(--background)',
                    border: '1px solid var(--border)',
                    borderRadius: '8px',
                    fontSize: '12px',
                  }}
                />
                <Bar dataKey="value" radius={[4, 4, 0, 0]}>
                  {chartData.map((_, index) => (
                    <Cell
                      key={`cell-${index}`}
                      fill={styles.chart}
                      fillOpacity={0.8}
                    />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      )}

      {/* Why it matters */}
      <div className="px-6 pb-4">
        <div className="text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-2">
          Why it matters
        </div>
        <div className={cn(
          "p-3 rounded-lg border",
          styles.border,
          "bg-background/50"
        )}>
          <p className="text-sm font-medium">{whyItMatters}</p>
        </div>
      </div>

      {/* Suggested Actions */}
      <div className="px-6 pb-6">
        <div className="text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-2">
          Suggested actions
        </div>
        <div className="flex flex-wrap gap-2">
          {suggestedActions.map((action, idx) => (
            <div
              key={idx}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-background/80 border border-border/50 text-sm"
            >
              <CheckCircle2 className={cn("h-4 w-4", styles.accent)} />
              {action}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
