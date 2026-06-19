import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip, Legend } from "recharts";
import { cn } from "@/lib/utils";

interface DayDistributionChartProps {
  weekdayVisits: number;
  weekendVisits: number;
  weekdayClients?: string[];
  weekendClients?: string[];
  title?: string;
}

export function DayDistributionChart({
  weekdayVisits,
  weekendVisits,
  weekdayClients = [],
  weekendClients = [],
  title = "Weekday vs Weekend Distribution"
}: DayDistributionChartProps) {
  const total = weekdayVisits + weekendVisits;
  const weekdayPercent = total > 0 ? ((weekdayVisits / total) * 100).toFixed(1) : 0;
  const weekendPercent = total > 0 ? ((weekendVisits / total) * 100).toFixed(1) : 0;

  const data = [
    { name: "Weekday", value: weekdayVisits, color: "#3b82f6", clients: weekdayClients },
    { name: "Weekend", value: weekendVisits, color: "#f97316", clients: weekendClients },
  ];

  const COLORS = ["#3b82f6", "#f97316"];

  const CustomLabel = ({ cx, cy, midAngle, innerRadius, outerRadius, percent, name }: any) => {
    const RADIAN = Math.PI / 180;
    const radius = innerRadius + (outerRadius - innerRadius) * 0.5;
    const x = cx + radius * Math.cos(-midAngle * RADIAN);
    const y = cy + radius * Math.sin(-midAngle * RADIAN);

    return percent > 0.1 ? (
      <text
        x={x}
        y={y}
        fill="white"
        textAnchor="middle"
        dominantBaseline="central"
        className="text-xs font-bold"
      >
        {`${(percent * 100).toFixed(0)}%`}
      </text>
    ) : null;
  };

  return (
    <div className="space-y-4">
      {title && (
        <h3 className="font-semibold text-lg flex items-center gap-2">
          📈 {title}
        </h3>
      )}

      <div className="flex flex-col lg:flex-row items-center gap-6">
        {/* Chart */}
        <div className="w-48 h-48">
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie
                data={data}
                cx="50%"
                cy="50%"
                labelLine={false}
                label={CustomLabel}
                innerRadius={45}
                outerRadius={80}
                paddingAngle={3}
                dataKey="value"
              >
                {data.map((entry, index) => (
                  <Cell
                    key={`cell-${index}`}
                    fill={COLORS[index % COLORS.length]}
                    stroke="transparent"
                  />
                ))}
              </Pie>
              <Tooltip
                contentStyle={{
                  backgroundColor: 'var(--background)',
                  border: '1px solid var(--border)',
                  borderRadius: '8px',
                }}
                formatter={(value: number) => [`${value} visits`, '']}
              />
            </PieChart>
          </ResponsiveContainer>
        </div>

        {/* Legend & Details */}
        <div className="flex-1 space-y-4">
          {/* Weekday */}
          <div className="p-4 rounded-xl bg-blue-500/10 border border-blue-500/30">
            <div className="flex items-center justify-between mb-2">
              <div className="flex items-center gap-2">
                <div className="w-3 h-3 rounded-full bg-blue-500" />
                <span className="font-semibold">Weekday</span>
              </div>
              <span className="text-2xl font-bold text-blue-500">{weekdayPercent}%</span>
            </div>
            <p className="text-sm text-muted-foreground mb-2">
              {weekdayVisits} visits from {weekdayClients.length} clients
            </p>
            {weekdayClients.length > 0 && (
              <div className="flex flex-wrap gap-1">
                {weekdayClients.slice(0, 4).map(client => (
                  <span
                    key={client}
                    className="px-2 py-0.5 rounded-full bg-blue-500/20 text-blue-500 text-xs font-medium"
                  >
                    {client}
                  </span>
                ))}
                {weekdayClients.length > 4 && (
                  <span className="px-2 py-0.5 rounded-full bg-muted text-muted-foreground text-xs">
                    +{weekdayClients.length - 4} more
                  </span>
                )}
              </div>
            )}
          </div>

          {/* Weekend */}
          <div className="p-4 rounded-xl bg-orange-500/10 border border-orange-500/30">
            <div className="flex items-center justify-between mb-2">
              <div className="flex items-center gap-2">
                <div className="w-3 h-3 rounded-full bg-orange-500" />
                <span className="font-semibold">Weekend</span>
              </div>
              <span className="text-2xl font-bold text-orange-500">{weekendPercent}%</span>
            </div>
            <p className="text-sm text-muted-foreground mb-2">
              {weekendVisits} visits from {weekendClients.length} clients
            </p>
            {weekendClients.length > 0 && (
              <div className="flex flex-wrap gap-1">
                {weekendClients.slice(0, 4).map(client => (
                  <span
                    key={client}
                    className="px-2 py-0.5 rounded-full bg-orange-500/20 text-orange-500 text-xs font-medium"
                  >
                    {client}
                  </span>
                ))}
                {weekendClients.length > 4 && (
                  <span className="px-2 py-0.5 rounded-full bg-muted text-muted-foreground text-xs">
                    +{weekendClients.length - 4} more
                  </span>
                )}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Insight */}
      <div className="p-3 rounded-lg bg-muted/50 border border-border/50">
        <p className="text-sm">
          <span className="font-medium">💡 Insight:</span>{" "}
          {Number(weekdayPercent) > Number(weekendPercent)
            ? "Your restaurant is more popular during weekdays. Consider offering lunch specials and business menus."
            : Number(weekdayPercent) < Number(weekendPercent)
              ? "Weekend traffic dominates your business. Focus on family deals and brunch specials."
              : "Traffic is evenly distributed. Maintain consistent offerings throughout the week."}
        </p>
      </div>
    </div>
  );
}
