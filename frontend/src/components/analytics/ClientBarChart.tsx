import {
  BarChart, Bar, ResponsiveContainer, XAxis, YAxis, Tooltip, Cell
} from "recharts";
import { cn } from "@/lib/utils";

interface ClientBarChartProps {
  data: { name: string; visits: number }[];
  title?: string;
  colorScheme?: "blue" | "purple" | "emerald" | "orange";
  horizontal?: boolean;
}

const colorSchemes = {
  blue: { fill: "#3b82f6", gradient: ["#3b82f6", "#1d4ed8"] },
  purple: { fill: "#a855f7", gradient: ["#a855f7", "#7c3aed"] },
  emerald: { fill: "#10b981", gradient: ["#10b981", "#059669"] },
  orange: { fill: "#f97316", gradient: ["#f97316", "#ea580c"] },
};

export function ClientBarChart({
  data,
  title = "Visits per Client",
  colorScheme = "blue",
  horizontal = true
}: ClientBarChartProps) {
  const colors = colorSchemes[colorScheme];

  // Sort by visits descending and take top 10
  const sortedData = [...data]
    .sort((a, b) => b.visits - a.visits)
    .slice(0, 10);

  const maxValue = Math.max(...sortedData.map(d => d.visits));

  return (
    <div className="space-y-4">
      {title && (
        <h3 className="font-semibold text-lg flex items-center gap-2">
          📊 {title}
        </h3>
      )}

      {horizontal ? (
        // Horizontal bar chart (custom implementation for better control)
        <div className="space-y-3">
          {sortedData.map((item, idx) => (
            <div key={item.name} className="space-y-1">
              <div className="flex items-center justify-between text-sm">
                <div className="flex items-center gap-2">
                  <span className="text-muted-foreground w-4">{idx + 1}.</span>
                  <div className={cn(
                    "w-7 h-7 rounded-full flex items-center justify-center text-xs font-medium text-white",
                    colorScheme === "blue" ? "bg-blue-500" :
                      colorScheme === "purple" ? "bg-purple-500" :
                        colorScheme === "emerald" ? "bg-emerald-500" : "bg-orange-500"
                  )}>
                    {item.name.charAt(0).toUpperCase()}
                  </div>
                  <span className="font-medium">{item.name}</span>
                </div>
                <span className="font-bold">{item.visits} visits</span>
              </div>
              <div className="h-2 bg-muted rounded-full overflow-hidden">
                <div
                  className="h-full rounded-full transition-all duration-500 ease-out"
                  style={{
                    width: `${(item.visits / maxValue) * 100}%`,
                    background: `linear-gradient(90deg, ${colors.gradient[0]}, ${colors.gradient[1]})`
                  }}
                />
              </div>
            </div>
          ))}
        </div>
      ) : (
        // Vertical bar chart using recharts
        <div className="h-64 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={sortedData} margin={{ top: 10, right: 10, bottom: 30, left: 10 }}>
              <XAxis
                dataKey="name"
                axisLine={false}
                tickLine={false}
                tick={{ fontSize: 11, fill: 'var(--muted-foreground)' }}
                angle={-45}
                textAnchor="end"
                height={60}
              />
              <YAxis
                axisLine={false}
                tickLine={false}
                tick={{ fontSize: 11, fill: 'var(--muted-foreground)' }}
              />
              <Tooltip
                contentStyle={{
                  backgroundColor: 'var(--background)',
                  border: '1px solid var(--border)',
                  borderRadius: '8px',
                }}
                formatter={(value: number) => [`${value} visits`, 'Visits']}
              />
              <Bar dataKey="visits" radius={[4, 4, 0, 0]}>
                {sortedData.map((_, index) => (
                  <Cell
                    key={`cell-${index}`}
                    fill={colors.fill}
                    fillOpacity={1 - (index * 0.05)}
                  />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
      )}

      {/* Summary */}
      <div className="flex items-center justify-between pt-2 border-t border-border/50 text-sm">
        <span className="text-muted-foreground">
          Showing top {sortedData.length} of {data.length} clients
        </span>
        <span className="font-medium">
          Total: {data.reduce((sum, d) => sum + d.visits, 0)} visits
        </span>
      </div>
    </div>
  );
}
