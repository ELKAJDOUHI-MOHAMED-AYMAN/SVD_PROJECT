import { cn } from "@/lib/utils";
import { LucideIcon, TrendingUp, Target, AlertTriangle, Lightbulb } from "lucide-react";
import {
  BarChart, Bar, ResponsiveContainer, XAxis, YAxis, Tooltip, Cell,
  LineChart, Line, PieChart, Pie
} from "recharts";

type Priority = "high" | "medium" | "low";
type Domain = "segmentation" | "marketing" | "planning" | "operations";

interface RecommendationItem {
  title: string;
  description: string;
  details: string[];
  chartType?: "bar" | "line" | "pie";
  chartData?: { name: string; value: number }[];
  metric?: { label: string; value: string | number };
}

interface RecommendationGroup {
  priority: Priority;
  domain: Domain;
  items: RecommendationItem[];
}

interface RecommendationSectionProps {
  groups: RecommendationGroup[];
}

const priorityConfig = {
  high: {
    color: "text-red-500",
    bg: "bg-red-500/10",
    border: "border-red-500/30",
    icon: "🟥",
    label: "HIGH PRIORITY",
    chartColor: "#ef4444",
  },
  medium: {
    color: "text-amber-500",
    bg: "bg-amber-500/10",
    border: "border-amber-500/30",
    icon: "🟨",
    label: "MEDIUM PRIORITY",
    chartColor: "#f59e0b",
  },
  low: {
    color: "text-blue-500",
    bg: "bg-blue-500/10",
    border: "border-blue-500/30",
    icon: "🟦",
    label: "PLANNING",
    chartColor: "#3b82f6",
  },
};

const domainConfig: Record<Domain, { icon: LucideIcon; label: string }> = {
  segmentation: { icon: Target, label: "Segmentation" },
  marketing: { icon: TrendingUp, label: "Marketing" },
  planning: { icon: Lightbulb, label: "Forecast" },
  operations: { icon: AlertTriangle, label: "Operations" },
};

function MiniChart({
  type,
  data,
  color
}: {
  type: "bar" | "line" | "pie";
  data: { name: string; value: number }[];
  color: string;
}) {
  if (type === "bar") {
    return (
      <ResponsiveContainer width="100%" height={80}>
        <BarChart data={data} margin={{ top: 5, right: 5, bottom: 5, left: 5 }}>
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
              <Cell key={`cell-${index}`} fill={color} fillOpacity={0.8} />
            ))}
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    );
  }

  if (type === "line") {
    return (
      <ResponsiveContainer width="100%" height={80}>
        <LineChart data={data} margin={{ top: 5, right: 5, bottom: 5, left: 5 }}>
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
      <ResponsiveContainer width="100%" height={80}>
        <PieChart>
          <Pie
            data={data}
            dataKey="value"
            nameKey="name"
            cx="50%"
            cy="50%"
            innerRadius={20}
            outerRadius={35}
            paddingAngle={2}
          >
            {data.map((_, index) => (
              <Cell
                key={`cell-${index}`}
                fill={index === 0 ? color : `${color}40`}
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

export function RecommendationSection({ groups }: RecommendationSectionProps) {
  return (
    <div className="space-y-6">
      {groups.map((group, groupIdx) => {
        const priority = priorityConfig[group.priority];
        const domain = domainConfig[group.domain];
        const DomainIcon = domain.icon;

        return (
          <div key={groupIdx} className="space-y-4">
            {/* Group Header */}
            <div className="flex items-center gap-3">
              <span className="text-lg">{priority.icon}</span>
              <span className={cn("font-bold uppercase tracking-wider text-sm", priority.color)}>
                {priority.label}
              </span>
              <span className="text-muted-foreground">—</span>
              <div className="flex items-center gap-1.5 text-sm text-muted-foreground">
                <DomainIcon className="h-4 w-4" />
                {domain.label}
              </div>
            </div>

            {/* Items */}
            <div className="space-y-3">
              {group.items.map((item, itemIdx) => (
                <div
                  key={itemIdx}
                  className={cn(
                    "rounded-xl border-2 p-5 transition-all duration-300 hover:shadow-lg",
                    priority.border,
                    priority.bg
                  )}
                >
                  <div className="flex flex-col lg:flex-row lg:items-start gap-4">
                    {/* Content */}
                    <div className="flex-1">
                      <h4 className="font-semibold text-lg mb-2">{item.title}</h4>
                      <p className="text-sm text-muted-foreground mb-3">
                        {item.description}
                      </p>

                      {/* Details */}
                      {item.details.length > 0 && (
                        <div className="space-y-1.5">
                          <div className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                            Details
                          </div>
                          <ul className="space-y-1">
                            {item.details.map((detail, detailIdx) => (
                              <li
                                key={detailIdx}
                                className="text-sm flex items-start gap-2"
                              >
                                <span className={priority.color}>•</span>
                                {detail}
                              </li>
                            ))}
                          </ul>
                        </div>
                      )}

                      {/* Metric */}
                      {item.metric && (
                        <div className="mt-3 inline-flex items-center gap-2 px-3 py-1.5 rounded-lg bg-background/80 border border-border/50">
                          <span className="text-xs text-muted-foreground">
                            {item.metric.label}:
                          </span>
                          <span className={cn("font-bold", priority.color)}>
                            {item.metric.value}
                          </span>
                        </div>
                      )}
                    </div>

                    {/* Chart */}
                    {item.chartType && item.chartData && (
                      <div className="lg:w-48 lg:min-w-48">
                        <MiniChart
                          type={item.chartType}
                          data={item.chartData}
                          color={priority.chartColor}
                        />
                      </div>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        );
      })}
    </div>
  );
}

// Export types for use in parent components
export type { RecommendationGroup, RecommendationItem, Priority, Domain };
