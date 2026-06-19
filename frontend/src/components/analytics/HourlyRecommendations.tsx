import { cn } from "@/lib/utils";
import { Badge } from "@/components/ui/badge";
import {
  UserCog, Clock, Timer, DoorOpen, TrendingUp,
  CheckCircle2, ArrowRight, Sparkles, DollarSign, Lightbulb,
  Users, Calendar, ChefHat, Coffee
} from "lucide-react";
import {
  BarChart, Bar, ResponsiveContainer, XAxis, YAxis, Tooltip, Cell,
  AreaChart, Area
} from "recharts";
import { useState } from "react";

interface HourlyRecommendation {
  id: string;
  priority: "critical" | "high" | "medium" | "low";
  category: "workforce" | "scheduling" | "flow" | "operations";
  title: string;
  description: string;
  impact: string;
  actions: { text: string; completed?: boolean }[];
  metrics: { label: string; value: string | number; trend?: "up" | "down" | "stable" }[];
  chartData?: { name: string; value: number }[];
  chartType?: "bar" | "area";
  confidence: number;
}

interface HourlyRecommendationsProps {
  recommendations: HourlyRecommendation[];
  totalCovers: number;
  peakHours: string[];
  slowHours: string[];
}

const priorityConfig = {
  critical: { icon: "🔴", label: "CRITICAL", color: "text-red-500", bg: "bg-red-500/10", border: "border-red-500/30", chartColor: "#ef4444" },
  high: { icon: "🟠", label: "HIGH PRIORITY", color: "text-orange-500", bg: "bg-orange-500/10", border: "border-orange-500/30", chartColor: "#f97316" },
  medium: { icon: "🟡", label: "MEDIUM", color: "text-amber-500", bg: "bg-amber-500/10", border: "border-amber-500/30", chartColor: "#eab308" },
  low: { icon: "🔵", label: "PLANNING", color: "text-blue-500", bg: "bg-blue-500/10", border: "border-blue-500/30", chartColor: "#3b82f6" }
};

const categoryConfig = {
  workforce: { icon: UserCog, label: "Workforce", color: "text-purple-500" },
  scheduling: { icon: Clock, label: "Scheduling", color: "text-blue-500" },
  flow: { icon: Timer, label: "Flow Management", color: "text-emerald-500" },
  operations: { icon: DoorOpen, label: "Operations", color: "text-orange-500" }
};

function MiniChart({ type, data, color }: { type: "bar" | "area"; data: { name: string; value: number }[]; color: string }) {
  if (type === "area") {
    return (
      <ResponsiveContainer width="100%" height={80}>
        <AreaChart data={data} margin={{ top: 5, right: 5, bottom: 5, left: 5 }}>
          <defs>
            <linearGradient id={`areaGrad-${color}`} x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor={color} stopOpacity={0.4} />
              <stop offset="95%" stopColor={color} stopOpacity={0} />
            </linearGradient>
          </defs>
          <Area type="monotone" dataKey="value" stroke={color} strokeWidth={2} fill={`url(#areaGrad-${color})`} />
          <Tooltip contentStyle={{ backgroundColor: 'var(--background)', border: '1px solid var(--border)', borderRadius: '8px', fontSize: '11px' }} />
        </AreaChart>
      </ResponsiveContainer>
    );
  }

  return (
    <ResponsiveContainer width="100%" height={80}>
      <BarChart data={data} margin={{ top: 5, right: 5, bottom: 5, left: 5 }}>
        <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fontSize: 9 }} />
        <Tooltip contentStyle={{ backgroundColor: 'var(--background)', border: '1px solid var(--border)', borderRadius: '8px', fontSize: '11px' }} />
        <Bar dataKey="value" radius={[2, 2, 0, 0]}>
          {data.map((_, index) => (
            <Cell key={`cell-${index}`} fill={color} fillOpacity={1 - index * 0.1} />
          ))}
        </Bar>
      </BarChart>
    </ResponsiveContainer>
  );
}

export function HourlyRecommendations({ recommendations, totalCovers, peakHours, slowHours }: HourlyRecommendationsProps) {
  const [expandedId, setExpandedId] = useState<string | null>(null);

  const groupedRecs = recommendations.reduce((acc, rec) => {
    if (!acc[rec.priority]) acc[rec.priority] = [];
    acc[rec.priority].push(rec);
    return acc;
  }, {} as Record<string, HourlyRecommendation[]>);

  const priorityOrder: ("critical" | "high" | "medium" | "low")[] = ["critical", "high", "medium", "low"];

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="text-center">
        <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-secondary/10 text-secondary text-sm font-medium mb-4">
          <Sparkles className="h-4 w-4" />
          Temporal Pattern Recommendations
        </div>
        <h2 className="text-2xl md:text-3xl font-bold mb-2">
          Staffing & Scheduling Actions
        </h2>
        <p className="text-muted-foreground max-w-2xl mx-auto">
          Recommendations derived from latent temporal patterns extracted via SVD.
        </p>
      </div>

      {/* Summary Cards */}
      <div className="grid sm:grid-cols-4 gap-4">
        <div className="p-4 rounded-xl bg-gradient-to-br from-red-500/10 to-red-500/5 border border-red-500/30 text-center">
          <div className="text-3xl font-bold text-red-500">{recommendations.filter(r => r.priority === "critical" || r.priority === "high").length}</div>
          <div className="text-xs text-muted-foreground">Urgent Actions</div>
        </div>
        <div className="p-4 rounded-xl bg-gradient-to-br from-orange-500/10 to-orange-500/5 border border-orange-500/30 text-center">
          <div className="text-3xl font-bold text-orange-500">{peakHours.length}</div>
          <div className="text-xs text-muted-foreground">Peak Hours</div>
        </div>
        <div className="p-4 rounded-xl bg-gradient-to-br from-emerald-500/10 to-emerald-500/5 border border-emerald-500/30 text-center">
          <div className="text-3xl font-bold text-emerald-500">{slowHours.length}</div>
          <div className="text-xs text-muted-foreground">Slow Hours</div>
        </div>
        <div className="p-4 rounded-xl bg-gradient-to-br from-blue-500/10 to-blue-500/5 border border-blue-500/30 text-center">
          <div className="text-3xl font-bold text-blue-500">{totalCovers.toLocaleString()}</div>
          <div className="text-xs text-muted-foreground">Total Covers</div>
        </div>
      </div>

      {/* Recommendations */}
      {priorityOrder.map(priority => {
        const recs = groupedRecs[priority];
        if (!recs?.length) return null;
        const config = priorityConfig[priority];

        return (
          <div key={priority} className="space-y-4">
            <div className="flex items-center gap-3">
              <span className="text-xl">{config.icon}</span>
              <span className={cn("font-bold uppercase tracking-wider text-sm", config.color)}>{config.label}</span>
              <div className="flex-1 h-px bg-border" />
              <Badge variant="outline" className={cn(config.bg, config.color, config.border)}>{recs.length}</Badge>
            </div>

            {recs.map(rec => {
              const category = categoryConfig[rec.category];
              const CategoryIcon = category.icon;
              const isExpanded = expandedId === rec.id;

              return (
                <div key={rec.id} className={cn("rounded-2xl border-2 overflow-hidden transition-all duration-300 hover:shadow-lg", config.border, config.bg)}>
                  <div className="p-5 cursor-pointer" onClick={() => setExpandedId(isExpanded ? null : rec.id)}>
                    <div className="flex items-start gap-4">
                      <div className={cn("w-12 h-12 rounded-xl flex items-center justify-center shrink-0", config.bg)}>
                        <CategoryIcon className={cn("h-6 w-6", category.color)} />
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 mb-1">
                          <h4 className="font-bold text-lg">{rec.title}</h4>
                          <Badge variant="outline" className="text-xs">{category.label}</Badge>
                        </div>
                        <p className="text-sm text-muted-foreground mb-3">{rec.description}</p>
                        <div className="flex flex-wrap gap-3">
                          {rec.metrics.slice(0, 3).map((metric, idx) => (
                            <div key={idx} className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-background/60 border border-border/50">
                              <span className="text-xs text-muted-foreground">{metric.label}:</span>
                              <span className={cn("font-bold text-sm", config.color)}>{metric.value}</span>
                            </div>
                          ))}
                        </div>
                      </div>
                      {rec.chartData && (
                        <div className="hidden lg:block w-32">
                          <MiniChart type={rec.chartType || "bar"} data={rec.chartData.slice(0, 5)} color={config.chartColor} />
                        </div>
                      )}
                      <div className={cn("w-8 h-8 rounded-full flex items-center justify-center transition-transform shrink-0", config.bg, isExpanded && "rotate-90")}>
                        <ArrowRight className={cn("h-4 w-4", config.color)} />
                      </div>
                    </div>
                  </div>

                  {isExpanded && (
                    <div className="px-5 pb-5 space-y-4 animate-fade-up">
                      <div className="h-px bg-border" />
                      <div className="p-4 rounded-xl bg-background/50 border border-border/50">
                        <div className="flex items-center gap-2 mb-2">
                          <DollarSign className="h-4 w-4 text-emerald-500" />
                          <span className="text-xs font-bold uppercase tracking-wider text-muted-foreground">Expected Impact</span>
                        </div>
                        <p className="text-sm">{rec.impact}</p>
                      </div>
                      <div>
                        <div className="text-xs font-bold uppercase tracking-wider text-muted-foreground mb-3">✅ Action Checklist</div>
                        <div className="space-y-2">
                          {rec.actions.map((action, idx) => (
                            <div key={idx} className={cn("flex items-center gap-3 p-3 rounded-lg transition-all", action.completed ? "bg-emerald-500/10 border border-emerald-500/30" : "bg-background/50 border border-border/50 hover:bg-muted/50")}>
                              <CheckCircle2 className={cn("h-5 w-5 shrink-0", action.completed ? "text-emerald-500" : "text-muted-foreground")} />
                              <span className={cn("text-sm flex-1", action.completed && "line-through text-muted-foreground")}>{action.text}</span>
                            </div>
                          ))}
                        </div>
                      </div>
                      <div className="flex items-center justify-between p-3 rounded-lg bg-background/50 border border-border/50">
                        <span className="text-sm text-muted-foreground">Confidence</span>
                        <div className="flex items-center gap-2">
                          <div className="w-24 h-2 bg-muted rounded-full overflow-hidden">
                            <div className={cn("h-full rounded-full", rec.confidence >= 80 ? "bg-emerald-500" : rec.confidence >= 60 ? "bg-blue-500" : "bg-amber-500")} style={{ width: `${rec.confidence}%` }} />
                          </div>
                          <span className={cn("font-bold text-sm", rec.confidence >= 80 ? "text-emerald-500" : rec.confidence >= 60 ? "text-blue-500" : "text-amber-500")}>{rec.confidence}%</span>
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        );
      })}

      {/* Bottom Tip */}
      <div className="p-5 rounded-2xl bg-gradient-to-r from-secondary/10 via-secondary/5 to-transparent border border-secondary/20">
        <div className="flex items-start gap-4">
          <div className="w-12 h-12 rounded-xl bg-secondary/10 flex items-center justify-center shrink-0">
            <Lightbulb className="h-6 w-6 text-secondary" />
          </div>
          <div>
            <h4 className="font-bold mb-2">💡 Optimization Strategy</h4>
            <p className="text-sm text-muted-foreground">
              Focus on <strong className="text-secondary">{peakHours.slice(0, 3).join(", ")}</strong> for maximum staffing,
              and consider promotions during <strong>{slowHours.slice(0, 2).join(", ")}</strong> to balance load.
              SVD patterns update automatically as new data arrives.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

export type { HourlyRecommendation };
