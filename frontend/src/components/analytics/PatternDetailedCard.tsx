import { cn } from "@/lib/utils";
import { Badge } from "@/components/ui/badge";
import {
  CheckCircle2, Users, TrendingUp, BarChart3,
  ChevronDown, ChevronUp, Star, Zap
} from "lucide-react";
import {
  BarChart, Bar, ResponsiveContainer, XAxis, YAxis, Tooltip, Cell,
  LineChart, Line, AreaChart, Area, RadarChart, Radar, PolarGrid,
  PolarAngleAxis, PolarRadiusAxis
} from "recharts";
import { useState } from "react";
import { Button } from "@/components/ui/button";

interface PatternMember {
  name: string;
  visits: number;
  trend?: "up" | "down" | "stable";
  loyaltyScore?: number;
}

interface PatternDetailedCardProps {
  emoji: string;
  title: string;
  percentage?: number;
  description: string;
  whatItMeans: string;
  members: PatternMember[];
  memberLabel?: string;
  dayDistribution: { name: string; value: number }[];
  hourlyPattern?: { name: string; value: number }[];
  whyItMatters: string;
  businessImpact: string;
  suggestedActions: { action: string; priority: "high" | "medium" | "low" }[];
  variant?: "primary" | "secondary" | "accent" | "success";
  averageVisits?: number;
  totalVisits?: number;
}

const variantStyles = {
  primary: {
    border: "border-blue-500/30",
    bg: "bg-gradient-to-br from-blue-500/10 via-blue-500/5 to-transparent",
    badge: "bg-blue-500/10 text-blue-500 border-blue-500/30",
    accent: "text-blue-500",
    chart: "#3b82f6",
    chartGradient: ["#3b82f6", "#1d4ed8"],
    avatar: "bg-blue-500",
  },
  secondary: {
    border: "border-purple-500/30",
    bg: "bg-gradient-to-br from-purple-500/10 via-purple-500/5 to-transparent",
    badge: "bg-purple-500/10 text-purple-500 border-purple-500/30",
    accent: "text-purple-500",
    chart: "#a855f7",
    chartGradient: ["#a855f7", "#7c3aed"],
    avatar: "bg-purple-500",
  },
  accent: {
    border: "border-orange-500/30",
    bg: "bg-gradient-to-br from-orange-500/10 via-orange-500/5 to-transparent",
    badge: "bg-orange-500/10 text-orange-500 border-orange-500/30",
    accent: "text-orange-500",
    chart: "#f97316",
    chartGradient: ["#f97316", "#ea580c"],
    avatar: "bg-orange-500",
  },
  success: {
    border: "border-emerald-500/30",
    bg: "bg-gradient-to-br from-emerald-500/10 via-emerald-500/5 to-transparent",
    badge: "bg-emerald-500/10 text-emerald-500 border-emerald-500/30",
    accent: "text-emerald-500",
    chart: "#10b981",
    chartGradient: ["#10b981", "#059669"],
    avatar: "bg-emerald-500",
  },
};

const priorityColors = {
  high: "bg-red-500/10 text-red-500 border-red-500/30",
  medium: "bg-amber-500/10 text-amber-500 border-amber-500/30",
  low: "bg-blue-500/10 text-blue-500 border-blue-500/30",
};

export function PatternDetailedCard({
  emoji,
  title,
  percentage,
  description,
  whatItMeans,
  members,
  memberLabel = "Clients",
  dayDistribution,
  hourlyPattern,
  whyItMatters,
  businessImpact,
  suggestedActions,
  variant = "primary",
  averageVisits,
  totalVisits,
}: PatternDetailedCardProps) {
  const styles = variantStyles[variant];
  const [showAllMembers, setShowAllMembers] = useState(false);
  const displayMembers = showAllMembers ? members : members.slice(0, 6);

  // Sort members by visits
  const sortedMembers = [...members].sort((a, b) => b.visits - a.visits);

  return (
    <div className={cn(
      "rounded-2xl border-2 overflow-hidden transition-all duration-300 hover:shadow-xl",
      styles.border,
      styles.bg
    )}>
      {/* Header Section */}
      <div className="p-6 pb-4">
        <div className="flex items-start justify-between mb-4">
          <div className="flex items-center gap-4">
            <div className={cn(
              "w-16 h-16 rounded-2xl flex items-center justify-center text-3xl shadow-lg",
              "bg-background/80 border",
              styles.border
            )}>
              {emoji}
            </div>
            <div>
              <h3 className="text-2xl font-bold mb-1">{title}</h3>
              <div className="flex items-center gap-2">
                <Badge variant="outline" className={cn("text-lg px-3 py-1", styles.badge)}>
                  {(percentage ?? 0).toFixed(1)}%
                </Badge>
                <span className="text-sm text-muted-foreground">of total attendance</span>
              </div>
            </div>
          </div>
        </div>

        <p className="text-sm text-muted-foreground mb-4">{description}</p>

        {/* Quick Stats */}
        <div className="grid grid-cols-3 gap-3 mb-4">
          <div className="p-3 rounded-xl bg-background/60 border border-border/50 text-center">
            <Users className={cn("h-5 w-5 mx-auto mb-1", styles.accent)} />
            <div className="text-2xl font-bold">{members.length}</div>
            <div className="text-xs text-muted-foreground">{memberLabel}</div>
          </div>
          <div className="p-3 rounded-xl bg-background/60 border border-border/50 text-center">
            <TrendingUp className={cn("h-5 w-5 mx-auto mb-1", styles.accent)} />
            <div className="text-2xl font-bold">{totalVisits ?? 0}</div>
            <div className="text-xs text-muted-foreground">Total Visits</div>
          </div>
          <div className="p-3 rounded-xl bg-background/60 border border-border/50 text-center">
            <BarChart3 className={cn("h-5 w-5 mx-auto mb-1", styles.accent)} />
            <div className="text-2xl font-bold">{(averageVisits ?? 0).toFixed(1)}</div>
            <div className="text-xs text-muted-foreground">Avg/Client</div>
          </div>
        </div>
      </div>

      {/* What it Means */}
      <div className="px-6 pb-4">
        <div className="p-4 rounded-xl bg-background/60 border border-border/50">
          <div className="flex items-center gap-2 mb-2">
            <Zap className={cn("h-4 w-4", styles.accent)} />
            <span className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
              What This Pattern Means
            </span>
          </div>
          <p className="text-sm leading-relaxed">{whatItMeans}</p>
        </div>
      </div>

      {/* Day Distribution Chart */}
      <div className="px-6 pb-4">
        <div className="text-xs font-bold uppercase tracking-wider text-muted-foreground mb-3">
          📊 Activity by Day
        </div>
        <div className="h-32 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={dayDistribution} margin={{ top: 5, right: 5, bottom: 5, left: 5 }}>
              <defs>
                <linearGradient id={`gradient-${variant}`} x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor={styles.chart} stopOpacity={0.4} />
                  <stop offset="95%" stopColor={styles.chart} stopOpacity={0} />
                </linearGradient>
              </defs>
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
                formatter={(value: number) => [`${value} visits`, 'Visits']}
              />
              <Area
                type="monotone"
                dataKey="value"
                stroke={styles.chart}
                strokeWidth={2}
                fill={`url(#gradient-${variant})`}
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Members Section */}
      <div className="px-6 pb-4">
        <div className="flex items-center justify-between mb-3">
          <div className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
            👥 {memberLabel} in This Pattern ({members.length})
          </div>
          {members.length > 6 && (
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setShowAllMembers(!showAllMembers)}
              className="text-xs"
            >
              {showAllMembers ? (
                <><ChevronUp className="h-3 w-3 mr-1" />Show Less</>
              ) : (
                <><ChevronDown className="h-3 w-3 mr-1" />Show All ({members.length})</>
              )}
            </Button>
          )}
        </div>

        {/* Member Cards */}
        <div className="grid grid-cols-2 gap-2">
          {(showAllMembers ? sortedMembers : sortedMembers.slice(0, 6)).map((member, idx) => (
            <div
              key={member.name}
              className="flex items-center gap-2 p-2 rounded-lg bg-background/60 border border-border/50"
            >
              <div className={cn(
                "w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold text-white shrink-0",
                styles.avatar
              )}>
                {member.name.charAt(0).toUpperCase()}
              </div>
              <div className="flex-1 min-w-0">
                <div className="font-medium text-sm truncate">{member.name}</div>
                <div className="flex items-center gap-1">
                  <span className="text-xs text-muted-foreground">{member.visits} visits</span>
                  {idx < 3 && (
                    <Star className="h-3 w-3 text-amber-500 fill-amber-500" />
                  )}
                </div>
              </div>
              {member.loyaltyScore !== undefined && (
                <div className={cn(
                  "text-xs font-bold px-2 py-0.5 rounded-full",
                  member.loyaltyScore >= 80 ? "bg-emerald-500/10 text-emerald-500" :
                    member.loyaltyScore >= 50 ? "bg-blue-500/10 text-blue-500" :
                      "bg-muted text-muted-foreground"
                )}>
                  {member.loyaltyScore}%
                </div>
              )}
            </div>
          ))}
        </div>

        {/* Member Distribution Mini Chart */}
        <div className="mt-4">
          <div className="text-xs text-muted-foreground mb-2">Visit Distribution</div>
          <div className="h-16 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={sortedMembers.slice(0, 10)} margin={{ top: 0, right: 0, bottom: 0, left: 0 }}>
                <Bar dataKey="visits" radius={[2, 2, 0, 0]}>
                  {sortedMembers.slice(0, 10).map((_, index) => (
                    <Cell
                      key={`cell-${index}`}
                      fill={styles.chart}
                      fillOpacity={1 - (index * 0.08)}
                    />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Why It Matters & Business Impact */}
      <div className="px-6 pb-4 grid md:grid-cols-2 gap-3">
        <div className="p-3 rounded-xl bg-background/60 border border-border/50">
          <div className="text-xs font-bold uppercase tracking-wider text-muted-foreground mb-2">
            💡 Why It Matters
          </div>
          <p className="text-sm">{whyItMatters}</p>
        </div>
        <div className="p-3 rounded-xl bg-background/60 border border-border/50">
          <div className="text-xs font-bold uppercase tracking-wider text-muted-foreground mb-2">
            💰 Business Impact
          </div>
          <p className="text-sm">{businessImpact}</p>
        </div>
      </div>

      {/* Suggested Actions */}
      <div className="px-6 pb-6">
        <div className="text-xs font-bold uppercase tracking-wider text-muted-foreground mb-3">
          ✅ Recommended Actions
        </div>
        <div className="space-y-2">
          {suggestedActions.map((item, idx) => (
            <div
              key={idx}
              className="flex items-center gap-3 p-3 rounded-lg bg-background/60 border border-border/50"
            >
              <CheckCircle2 className={cn("h-5 w-5 shrink-0", styles.accent)} />
              <span className="flex-1 text-sm">{item.action}</span>
              <Badge variant="outline" className={cn("text-xs", priorityColors[item.priority])}>
                {item.priority}
              </Badge>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
