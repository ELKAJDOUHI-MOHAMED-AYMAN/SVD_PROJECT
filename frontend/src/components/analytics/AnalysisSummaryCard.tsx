import { cn } from "@/lib/utils";
import {
  TrendingUp, Users, Calendar, Sparkles,
  CheckCircle2, AlertCircle, Info, Clock, Grid3X3
} from "lucide-react";

interface KeyFinding {
  type: "success" | "info" | "warning";
  text: string;
}

interface StatItem {
  label: string;
  value: number | string;
  icon?: React.ElementType;
}

interface AnalysisSummaryCardProps {
  // Generic stats - use these for flexible layouts
  totalItems?: number;
  itemLabel?: string;
  rows?: number;
  rowLabel?: string;
  cols?: number;
  colLabel?: string;

  // Legacy props for backwards compatibility
  totalVisits?: number;
  totalClients?: number;
  totalDays?: number;

  varianceExplained: number;
  selectedK: number;
  keyFindings: KeyFinding[];
  topPattern?: string | { name: string; percentage: number };
}

const findingIcons = {
  success: CheckCircle2,
  info: Info,
  warning: AlertCircle,
};

const findingStyles = {
  success: "text-emerald-500 bg-emerald-500/10",
  info: "text-blue-500 bg-blue-500/10",
  warning: "text-amber-500 bg-amber-500/10",
};

export function AnalysisSummaryCard({
  totalItems,
  itemLabel = "items",
  rows,
  rowLabel = "rows",
  cols,
  colLabel = "columns",
  totalVisits,
  totalClients,
  totalDays,
  varianceExplained,
  selectedK,
  keyFindings,
  topPattern,
}: AnalysisSummaryCardProps) {
  // Build stats array based on what's provided
  const stats: StatItem[] = [];

  // Use new generic props if provided, else fall back to legacy
  if (totalItems !== undefined && totalItems !== null) {
    stats.push({
      label: itemLabel.charAt(0).toUpperCase() + itemLabel.slice(1),
      value: (totalItems ?? 0).toLocaleString(),
      icon: TrendingUp
    });
  } else if (totalVisits !== undefined && totalVisits !== null) {
    stats.push({ label: "Total Visits", value: (totalVisits ?? 0).toLocaleString(), icon: TrendingUp });
  }

  if (rows !== undefined) {
    stats.push({
      label: rowLabel.charAt(0).toUpperCase() + rowLabel.slice(1),
      value: rows,
      icon: Users
    });
  } else if (totalClients !== undefined) {
    stats.push({ label: "Clients", value: totalClients, icon: Users });
  }

  if (cols !== undefined) {
    stats.push({
      label: colLabel.charAt(0).toUpperCase() + colLabel.slice(1),
      value: cols,
      icon: cols !== undefined && colLabel?.includes("hour") ? Clock : Calendar
    });
  } else if (totalDays !== undefined) {
    stats.push({ label: "Days", value: totalDays, icon: Calendar });
  }

  // Always add variance
  stats.push({
    label: "Variance",
    value: `${(varianceExplained || 0).toFixed(1)}%`,
    icon: Sparkles
  });

  // Handle topPattern - can be string or object
  const patternName = typeof topPattern === 'string' ? topPattern : topPattern?.name;
  const patternPercentage = typeof topPattern === 'object' ? topPattern?.percentage : null;

  return (
    <div className="rounded-2xl border-2 border-primary/30 bg-gradient-to-br from-primary/5 via-transparent to-transparent overflow-hidden">
      {/* Header */}
      <div className="p-6 pb-4">
        <div className="flex items-center gap-3 mb-4">
          <div className="w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center">
            <Sparkles className="h-6 w-6 text-primary" />
          </div>
          <div>
            <h3 className="text-xl font-bold">Analysis Summary</h3>
            <p className="text-sm text-muted-foreground">
              SVD decomposition with k={selectedK} component{selectedK > 1 ? 's' : ''}
            </p>
          </div>
        </div>

        {/* Stats Grid */}
        <div className={cn(
          "grid gap-3 mb-4",
          stats.length === 4 ? "grid-cols-2 md:grid-cols-4" : "grid-cols-2 md:grid-cols-3"
        )}>
          {stats.map((stat, idx) => {
            const Icon = stat.icon || Grid3X3;
            return (
              <div key={idx} className="p-3 rounded-xl bg-background/50 border border-border/50">
                <div className="flex items-center gap-2 text-muted-foreground text-xs mb-1">
                  <Icon className="h-3 w-3" />
                  {stat.label}
                </div>
                <div className={cn(
                  "text-2xl font-bold",
                  stat.label === "Variance" && "text-primary"
                )}>
                  {stat.value}
                </div>
              </div>
            );
          })}
        </div>

        {/* Top Pattern Highlight */}
        {patternName && (
          <div className="p-4 rounded-xl bg-primary/10 border border-primary/30 mb-4">
            <div className="text-xs font-semibold uppercase tracking-wider text-primary mb-1">
              Dominant Pattern Detected
            </div>
            <div className="flex items-center justify-between">
              <span className="font-medium">{patternName}</span>
              {patternPercentage !== null && (
                <span className="text-2xl font-bold text-primary">
                  {patternPercentage.toFixed(1)}%
                </span>
              )}
            </div>
          </div>
        )}
      </div>

      {/* Key Findings */}
      {keyFindings.length > 0 && (
        <div className="px-6 pb-6">
          <div className="text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-3">
            Key Findings
          </div>
          <div className="space-y-2">
            {keyFindings.map((finding, idx) => {
              const Icon = findingIcons[finding.type];
              return (
                <div
                  key={idx}
                  className={cn(
                    "flex items-start gap-3 p-3 rounded-lg",
                    findingStyles[finding.type]
                  )}
                >
                  <Icon className="h-4 w-4 mt-0.5 shrink-0" />
                  <span className="text-sm">{finding.text}</span>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Plain Language Explanation */}
      <div className="px-6 pb-6">
        <div className="p-4 rounded-xl bg-muted/50 border border-border/50">
          <div className="text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-2">
            What does this mean?
          </div>
          <p className="text-sm leading-relaxed">
            The SVD analysis identified <strong>{selectedK} main pattern{selectedK > 1 ? 's' : ''}</strong> that explain{" "}
            <strong className="text-primary">{(varianceExplained || 0).toFixed(1)}%</strong> of the data variance.
            {(varianceExplained || 0) >= 80
              ? " This is excellent coverage - the patterns capture most of your business dynamics."
              : (varianceExplained || 0) >= 60
                ? " This is good coverage - the main trends are well represented."
                : " Consider increasing k to capture more patterns in your data."}
          </p>
        </div>
      </div>
    </div>
  );
}
