import { cn } from "@/lib/utils";
import { Badge } from "@/components/ui/badge";
import {
  Target, TrendingUp, Users, Lightbulb, CheckCircle2,
  ArrowRight, Sparkles, Clock, DollarSign, Heart,
  BarChart3, Calendar, Megaphone, Gift, Star
} from "lucide-react";
import {
  BarChart, Bar, ResponsiveContainer, XAxis, YAxis, Tooltip, Cell,
  PieChart, Pie, LineChart, Line, Area, AreaChart
} from "recharts";
import { useState } from "react";

interface RecommendationAction {
  text: string;
  completed?: boolean;
}

interface RecommendationMetric {
  label: string;
  value: string | number;
  trend?: "up" | "down" | "stable";
  color?: string;
}

interface RecommendationProItem {
  id: string;
  priority: "critical" | "high" | "medium" | "low";
  category: "segmentation" | "marketing" | "operations" | "forecast" | "retention";
  title: string;
  description: string;
  impact: string;
  actions: RecommendationAction[];
  metrics: RecommendationMetric[];
  chartData?: { name: string; value: number }[];
  chartType?: "bar" | "line" | "pie" | "area";
  confidence: number;
}

interface RecommendationsProProps {
  recommendations: RecommendationProItem[];
  totalClients: number;
  totalVisits: number;
}

const priorityConfig = {
  critical: {
    icon: "🔴",
    label: "CRITICAL",
    color: "text-red-500",
    bg: "bg-red-500/10",
    border: "border-red-500/30",
    chartColor: "#ef4444"
  },
  high: {
    icon: "🟠",
    label: "HIGH PRIORITY",
    color: "text-orange-500",
    bg: "bg-orange-500/10",
    border: "border-orange-500/30",
    chartColor: "#f97316"
  },
  medium: {
    icon: "🟡",
    label: "MEDIUM",
    color: "text-amber-500",
    bg: "bg-amber-500/10",
    border: "border-amber-500/30",
    chartColor: "#f59e0b"
  },
  low: {
    icon: "🔵",
    label: "PLANNING",
    color: "text-blue-500",
    bg: "bg-blue-500/10",
    border: "border-blue-500/30",
    chartColor: "#3b82f6"
  }
};

const categoryConfig = {
  segmentation: { icon: Target, label: "Segmentation", color: "text-purple-500" },
  marketing: { icon: Megaphone, label: "Marketing", color: "text-pink-500" },
  operations: { icon: Clock, label: "Operations", color: "text-emerald-500" },
  forecast: { icon: TrendingUp, label: "Forecasting", color: "text-blue-500" },
  retention: { icon: Heart, label: "Retention", color: "text-red-500" }
};

function MiniChart({
  type,
  data,
  color
}: {
  type: "bar" | "line" | "pie" | "area";
  data: { name: string; value: number }[];
  color: string;
}) {
  if (type === "bar") {
    return (
      <ResponsiveContainer width="100%" height={100}>
        <BarChart data={data} margin={{ top: 5, right: 5, bottom: 15, left: 5 }}>
          <XAxis
            dataKey="name"
            axisLine={false}
            tickLine={false}
            tick={{ fontSize: 9, fill: 'var(--muted-foreground)' }}
          />
          <Tooltip
            contentStyle={{
              backgroundColor: 'var(--background)',
              border: '1px solid var(--border)',
              borderRadius: '8px',
              fontSize: '11px',
            }}
          />
          <Bar dataKey="value" radius={[3, 3, 0, 0]}>
            {data.map((_, index) => (
              <Cell key={`cell-${index}`} fill={color} fillOpacity={1 - index * 0.1} />
            ))}
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    );
  }

  if (type === "area") {
    return (
      <ResponsiveContainer width="100%" height={100}>
        <AreaChart data={data} margin={{ top: 5, right: 5, bottom: 15, left: 5 }}>
          <defs>
            <linearGradient id={`areaGrad-${color}`} x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor={color} stopOpacity={0.4} />
              <stop offset="95%" stopColor={color} stopOpacity={0} />
            </linearGradient>
          </defs>
          <XAxis
            dataKey="name"
            axisLine={false}
            tickLine={false}
            tick={{ fontSize: 9, fill: 'var(--muted-foreground)' }}
          />
          <Tooltip
            contentStyle={{
              backgroundColor: 'var(--background)',
              border: '1px solid var(--border)',
              borderRadius: '8px',
              fontSize: '11px',
            }}
          />
          <Area
            type="monotone"
            dataKey="value"
            stroke={color}
            strokeWidth={2}
            fill={`url(#areaGrad-${color})`}
          />
        </AreaChart>
      </ResponsiveContainer>
    );
  }

  if (type === "line") {
    return (
      <ResponsiveContainer width="100%" height={100}>
        <LineChart data={data} margin={{ top: 5, right: 5, bottom: 15, left: 5 }}>
          <XAxis
            dataKey="name"
            axisLine={false}
            tickLine={false}
            tick={{ fontSize: 9, fill: 'var(--muted-foreground)' }}
          />
          <Tooltip
            contentStyle={{
              backgroundColor: 'var(--background)',
              border: '1px solid var(--border)',
              borderRadius: '8px',
              fontSize: '11px',
            }}
          />
          <Line
            type="monotone"
            dataKey="value"
            stroke={color}
            strokeWidth={2}
            dot={{ fill: color, strokeWidth: 0, r: 3 }}
          />
        </LineChart>
      </ResponsiveContainer>
    );
  }

  if (type === "pie") {
    return (
      <ResponsiveContainer width="100%" height={100}>
        <PieChart>
          <Pie
            data={data}
            cx="50%"
            cy="50%"
            innerRadius={25}
            outerRadius={40}
            dataKey="value"
            paddingAngle={2}
          >
            {data.map((_, index) => (
              <Cell
                key={`cell-${index}`}
                fill={index === 0 ? color : `${color}60`}
              />
            ))}
          </Pie>
          <Tooltip
            contentStyle={{
              backgroundColor: 'var(--background)',
              border: '1px solid var(--border)',
              borderRadius: '8px',
              fontSize: '11px',
            }}
          />
        </PieChart>
      </ResponsiveContainer>
    );
  }

  return null;
}

export function RecommendationsPro({
  recommendations,
  totalClients,
  totalVisits
}: RecommendationsProProps) {
  const [expandedId, setExpandedId] = useState<string | null>(null);

  // Group by priority
  const groupedRecs = recommendations.reduce((acc, rec) => {
    if (!acc[rec.priority]) acc[rec.priority] = [];
    acc[rec.priority].push(rec);
    return acc;
  }, {} as Record<string, RecommendationProItem[]>);

  const priorityOrder: ("critical" | "high" | "medium" | "low")[] = ["critical", "high", "medium", "low"];

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="text-center">
        <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-primary/10 text-primary text-sm font-medium mb-4">
          <Sparkles className="h-4 w-4" />
          Data-Driven Recommendations
        </div>
        <h2 className="text-2xl md:text-3xl font-bold mb-2">
          Recommended Actions
        </h2>
        <p className="text-muted-foreground max-w-2xl mx-auto">
          Actionable insights based on SVD analysis of {totalClients} clients and {totalVisits.toLocaleString()} visits
        </p>
      </div>

      {/* Impact Summary */}
      <div className="grid sm:grid-cols-4 gap-4">
        <div className="p-4 rounded-xl bg-gradient-to-br from-red-500/10 to-red-500/5 border border-red-500/30 text-center">
          <div className="text-3xl font-bold text-red-500">
            {recommendations.filter(r => r.priority === "critical" || r.priority === "high").length}
          </div>
          <div className="text-xs text-muted-foreground">High Priority Actions</div>
        </div>
        <div className="p-4 rounded-xl bg-gradient-to-br from-amber-500/10 to-amber-500/5 border border-amber-500/30 text-center">
          <div className="text-3xl font-bold text-amber-500">
            {recommendations.filter(r => r.priority === "medium").length}
          </div>
          <div className="text-xs text-muted-foreground">Medium Priority</div>
        </div>
        <div className="p-4 rounded-xl bg-gradient-to-br from-blue-500/10 to-blue-500/5 border border-blue-500/30 text-center">
          <div className="text-3xl font-bold text-blue-500">
            {recommendations.filter(r => r.priority === "low").length}
          </div>
          <div className="text-xs text-muted-foreground">Planning Items</div>
        </div>
        <div className="p-4 rounded-xl bg-gradient-to-br from-emerald-500/10 to-emerald-500/5 border border-emerald-500/30 text-center">
          <div className="text-3xl font-bold text-emerald-500">
            {Math.round(recommendations.reduce((sum, r) => sum + r.confidence, 0) / recommendations.length)}%
          </div>
          <div className="text-xs text-muted-foreground">Avg Confidence</div>
        </div>
      </div>

      {/* Recommendations by Priority */}
      {priorityOrder.map(priority => {
        const recs = groupedRecs[priority];
        if (!recs?.length) return null;

        const config = priorityConfig[priority];

        return (
          <div key={priority} className="space-y-4">
            {/* Priority Header */}
            <div className="flex items-center gap-3">
              <span className="text-xl">{config.icon}</span>
              <span className={cn("font-bold uppercase tracking-wider text-sm", config.color)}>
                {config.label}
              </span>
              <div className="flex-1 h-px bg-border" />
              <Badge variant="outline" className={cn(config.bg, config.color, config.border)}>
                {recs.length} {recs.length === 1 ? 'action' : 'actions'}
              </Badge>
            </div>

            {/* Recommendation Cards */}
            <div className="space-y-4">
              {recs.map(rec => {
                const category = categoryConfig[rec.category];
                const CategoryIcon = category.icon;
                const isExpanded = expandedId === rec.id;

                return (
                  <div
                    key={rec.id}
                    className={cn(
                      "rounded-2xl border-2 overflow-hidden transition-all duration-300 hover:shadow-lg",
                      config.border,
                      config.bg
                    )}
                  >
                    {/* Card Header */}
                    <div
                      className="p-5 cursor-pointer"
                      onClick={() => setExpandedId(isExpanded ? null : rec.id)}
                    >
                      <div className="flex items-start gap-4">
                        <div className={cn(
                          "w-12 h-12 rounded-xl flex items-center justify-center shrink-0",
                          config.bg
                        )}>
                          <CategoryIcon className={cn("h-6 w-6", category.color)} />
                        </div>

                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-2 mb-1">
                            <h4 className="font-bold text-lg">{rec.title}</h4>
                            <Badge variant="outline" className="text-xs">
                              {category.label}
                            </Badge>
                          </div>
                          <p className="text-sm text-muted-foreground mb-3">
                            {rec.description}
                          </p>

                          {/* Metrics */}
                          <div className="flex flex-wrap gap-3">
                            {rec.metrics.slice(0, 3).map((metric, idx) => (
                              <div
                                key={idx}
                                className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-background/60 border border-border/50"
                              >
                                <span className="text-xs text-muted-foreground">{metric.label}:</span>
                                <span className={cn(
                                  "font-bold text-sm",
                                  metric.trend === "up" ? "text-emerald-500" :
                                    metric.trend === "down" ? "text-red-500" :
                                      config.color
                                )}>
                                  {metric.value}
                                </span>
                              </div>
                            ))}
                          </div>
                        </div>

                        {/* Chart Preview */}
                        {rec.chartData && rec.chartType && (
                          <div className="hidden lg:block w-40">
                            <MiniChart
                              type={rec.chartType}
                              data={rec.chartData.slice(0, 5)}
                              color={config.chartColor}
                            />
                          </div>
                        )}

                        {/* Expand Indicator */}
                        <div className={cn(
                          "w-8 h-8 rounded-full flex items-center justify-center transition-transform shrink-0",
                          config.bg,
                          isExpanded && "rotate-90"
                        )}>
                          <ArrowRight className={cn("h-4 w-4", config.color)} />
                        </div>
                      </div>
                    </div>

                    {/* Expanded Content */}
                    {isExpanded && (
                      <div className="px-5 pb-5 space-y-4 animate-fade-up">
                        <div className="h-px bg-border" />

                        {/* Full Chart on Mobile */}
                        {rec.chartData && rec.chartType && (
                          <div className="lg:hidden">
                            <MiniChart
                              type={rec.chartType}
                              data={rec.chartData}
                              color={config.chartColor}
                            />
                          </div>
                        )}

                        {/* Impact */}
                        <div className="p-4 rounded-xl bg-background/50 border border-border/50">
                          <div className="flex items-center gap-2 mb-2">
                            <DollarSign className="h-4 w-4 text-emerald-500" />
                            <span className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
                              Expected Impact
                            </span>
                          </div>
                          <p className="text-sm">{rec.impact}</p>
                        </div>

                        {/* Action Checklist */}
                        <div>
                          <div className="text-xs font-bold uppercase tracking-wider text-muted-foreground mb-3">
                            ✅ Action Checklist
                          </div>
                          <div className="space-y-2">
                            {rec.actions.map((action, idx) => (
                              <div
                                key={idx}
                                className={cn(
                                  "flex items-center gap-3 p-3 rounded-lg transition-all",
                                  action.completed
                                    ? "bg-emerald-500/10 border border-emerald-500/30"
                                    : "bg-background/50 border border-border/50 hover:bg-muted/50"
                                )}
                              >
                                <CheckCircle2 className={cn(
                                  "h-5 w-5 shrink-0",
                                  action.completed ? "text-emerald-500" : "text-muted-foreground"
                                )} />
                                <span className={cn(
                                  "text-sm flex-1",
                                  action.completed && "line-through text-muted-foreground"
                                )}>
                                  {action.text}
                                </span>
                              </div>
                            ))}
                          </div>
                        </div>

                        {/* Confidence */}
                        <div className="flex items-center justify-between p-3 rounded-lg bg-background/50 border border-border/50">
                          <span className="text-sm text-muted-foreground">Analysis Confidence</span>
                          <div className="flex items-center gap-2">
                            <div className="w-24 h-2 bg-muted rounded-full overflow-hidden">
                              <div
                                className={cn(
                                  "h-full rounded-full",
                                  rec.confidence >= 80 ? "bg-emerald-500" :
                                    rec.confidence >= 60 ? "bg-blue-500" :
                                      "bg-amber-500"
                                )}
                                style={{ width: `${rec.confidence}%` }}
                              />
                            </div>
                            <span className={cn(
                              "font-bold text-sm",
                              rec.confidence >= 80 ? "text-emerald-500" :
                                rec.confidence >= 60 ? "text-blue-500" :
                                  "text-amber-500"
                            )}>
                              {rec.confidence}%
                            </span>
                          </div>
                        </div>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        );
      })}

      {/* Bottom Insight */}
      <div className="p-5 rounded-2xl bg-gradient-to-r from-primary/10 via-primary/5 to-transparent border border-primary/20">
        <div className="flex items-start gap-4">
          <div className="w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center shrink-0">
            <Lightbulb className="h-6 w-6 text-primary" />
          </div>
          <div>
            <h4 className="font-bold mb-2">💡 Implementation Tip</h4>
            <p className="text-sm text-muted-foreground">
              Start with <span className="font-bold text-primary">high-priority actions</span> first,
              as they typically deliver the quickest ROI. Track metrics weekly and adjust strategies
              based on customer response. The SVD analysis automatically updates as new data comes in.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

// Export types
export type { RecommendationProItem, RecommendationAction, RecommendationMetric };
