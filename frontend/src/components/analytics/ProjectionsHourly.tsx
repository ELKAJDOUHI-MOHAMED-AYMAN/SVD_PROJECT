import { cn } from "@/lib/utils";
import { Badge } from "@/components/ui/badge";
import {
  Target, Clock, Calendar, TrendingUp, Zap,
  ArrowRight, Sun, Moon, AlertTriangle
} from "lucide-react";
import {
  ResponsiveContainer, Tooltip, Cell,
  BarChart, Bar, XAxis, YAxis,
} from "recharts";

interface ProjectionsHourlyProps {
  originalMatrix: number[][];
  reconstructedMatrix: number[][];
  rowLabels: string[];  // days
  colLabels: string[];  // hours
  U: number[][];
  V: number[][];
  singularValues: number[];
  selectedK: number;
  varianceExplained: number;
}

function getIntensityColor(value: number, max: number): string {
  const intensity = value / max;
  if (intensity > 0.8) return "bg-red-500";
  if (intensity > 0.6) return "bg-orange-500";
  if (intensity > 0.4) return "bg-amber-500";
  if (intensity > 0.2) return "bg-emerald-500";
  return "bg-emerald-300";
}

function getErrorColor(error: number, maxError: number): string {
  const intensity = error / maxError;
  if (intensity > 0.5) return "bg-red-500";
  if (intensity > 0.3) return "bg-orange-400";
  if (intensity > 0.1) return "bg-amber-300";
  return "bg-emerald-400";
}

function MiniHeatmap({
  data,
  rowLabels,
  colLabels,
  colorFn,
  maxValue,
  title
}: {
  data: number[][];
  rowLabels: string[];
  colLabels: string[];
  colorFn: (val: number, max: number) => string;
  maxValue: number;
  title: string;
}) {
  return (
    <div>
      <div className="text-xs font-bold uppercase tracking-wider text-muted-foreground mb-2">
        {title}
      </div>
      <div className="overflow-x-auto">
        <div className="inline-block min-w-full">
          <div className="flex">
            <div className="w-14 shrink-0" />
            {colLabels.map(col => (
              <div key={col} className="w-8 text-center text-[9px] text-muted-foreground truncate">
                {col.replace("h", "")}
              </div>
            ))}
          </div>
          {data.map((row, i) => (
            <div key={rowLabels[i]} className="flex items-center">
              <div className="w-14 text-[10px] text-muted-foreground truncate pr-1">
                {rowLabels[i]?.substring(0, 3)}
              </div>
              {row.map((val, j) => (
                <div
                  key={j}
                  className={cn(
                    "w-8 h-5 flex items-center justify-center text-[8px] font-medium text-white rounded-sm m-0.5",
                    colorFn(val, maxValue)
                  )}
                  title={`${rowLabels[i]} × ${colLabels[j]}: ${val.toFixed(0)}`}
                >
                  {val.toFixed(0)}
                </div>
              ))}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

export function ProjectionsHourly({
  originalMatrix,
  reconstructedMatrix,
  rowLabels,
  colLabels,
  U,
  V,
  singularValues,
  selectedK,
  varianceExplained
}: ProjectionsHourlyProps) {
  // Calculate error matrix
  const errorMatrix = originalMatrix.map((row, i) =>
    row.map((val, j) => Math.abs(val - (reconstructedMatrix[i]?.[j] || 0)))
  );

  const maxOriginal = Math.max(...originalMatrix.flat());
  const maxReconstructed = Math.max(...reconstructedMatrix.flat());
  const maxError = Math.max(...errorMatrix.flat());

  // Hour load classifications based on V matrix
  const hourClassifications = colLabels.map((hour, idx) => {
    const contribution = singularValues.slice(0, selectedK).reduce((sum, sv, k) => {
      const vCoord = (V[idx]?.[k] || 0);
      return sum + Math.abs(sv * vCoord);
    }, 0);

    const maxContribution = Math.max(...colLabels.map((_, i) =>
      singularValues.slice(0, selectedK).reduce((sum, sv, k) =>
        sum + Math.abs(sv * (V[i]?.[k] || 0)), 0
      )
    ));

    const importance = (contribution / maxContribution) * 100;
    const totalLoad = originalMatrix.reduce((sum, row) => sum + (row[idx] || 0), 0);

    let level: "critical" | "high" | "moderate" | "low";
    if (importance > 80) level = "critical";
    else if (importance > 60) level = "high";
    else if (importance > 40) level = "moderate";
    else level = "low";

    return { hour, level, importance: Math.round(importance), totalLoad };
  });

  // Daily load aggregation
  const dailyLoads = rowLabels.map((day, idx) => {
    const reconTotal = reconstructedMatrix[idx]?.reduce((a, b) => a + b, 0) || 0;
    const origTotal = originalMatrix[idx]?.reduce((a, b) => a + b, 0) || 0;
    const variance = Math.abs(origTotal - reconTotal);

    return {
      day,
      expected: Math.round(reconTotal),
      actual: origTotal,
      variance: Math.round(variance),
      stability: variance < origTotal * 0.1 ? "Stable" : variance < origTotal * 0.25 ? "Moderate" : "Volatile"
    };
  });

  // Chart data for hour importance
  const hourImportanceData = hourClassifications.map(h => ({
    name: h.hour.replace("h", ""),
    importance: h.importance,
    load: h.totalLoad
  }));

  const levelConfig = {
    critical: { color: "#ef4444", bg: "bg-red-500/10", border: "border-red-500/30", icon: "🔴" },
    high: { color: "#f97316", bg: "bg-orange-500/10", border: "border-orange-500/30", icon: "🟠" },
    moderate: { color: "#eab308", bg: "bg-amber-500/10", border: "border-amber-500/30", icon: "🟡" },
    low: { color: "#22c55e", bg: "bg-emerald-500/10", border: "border-emerald-500/30", icon: "🟢" }
  };

  return (
    <div className="space-y-8">
      {/* Section Header */}
      <div className="text-center">
        <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-secondary/10 text-secondary text-sm font-medium mb-4">
          <Clock className="h-4 w-4" />
          SVD Projections & Load Estimation
        </div>
        <h2 className="text-2xl md:text-3xl font-bold mb-2">
          Temporal Load Predictions
        </h2>
        <p className="text-muted-foreground max-w-2xl mx-auto">
          Predictions derived from latent temporal patterns extracted via SVD decomposition.
        </p>
      </div>

      {/* Block 1: Expected Hourly Load */}
      <div className="rounded-2xl border-2 border-emerald-500/30 bg-gradient-to-br from-emerald-500/5 to-transparent p-6">
        <div className="flex items-center gap-3 mb-4">
          <div className="w-12 h-12 rounded-xl bg-emerald-500/10 flex items-center justify-center">
            <Target className="h-6 w-6 text-emerald-500" />
          </div>
          <div>
            <h3 className="text-lg font-bold flex items-center gap-2">
              🔵 Prediction 1 — Expected Hourly Load
              <Badge variant="outline" className="bg-emerald-500/10 text-emerald-500 border-emerald-500/30">
                k={selectedK}
              </Badge>
            </h3>
            <p className="text-sm text-muted-foreground">
              Reconstructed load matrix (Â = UₖΣₖVₖᵀ)
            </p>
          </div>
        </div>

        <div className="p-4 rounded-xl bg-background/50 border border-border/50 mb-4">
          <p className="text-sm">
            <span className="font-semibold text-emerald-500">What this means:</span> The reconstructed matrix shows the expected load per hour based on structural patterns. Differences highlight anomalies or special events.
          </p>
        </div>

        <div className="grid lg:grid-cols-3 gap-4">
          <MiniHeatmap
            data={originalMatrix}
            rowLabels={rowLabels}
            colLabels={colLabels}
            colorFn={getIntensityColor}
            maxValue={maxOriginal}
            title="📊 Original Load (A)"
          />
          <MiniHeatmap
            data={reconstructedMatrix}
            rowLabels={rowLabels}
            colLabels={colLabels}
            colorFn={getIntensityColor}
            maxValue={maxReconstructed}
            title="🎯 Expected Load (Â)"
          />
          <MiniHeatmap
            data={errorMatrix}
            rowLabels={rowLabels}
            colLabels={colLabels}
            colorFn={getErrorColor}
            maxValue={maxError}
            title="⚠️ Deviation |A - Â|"
          />
        </div>

        <div className="mt-4 grid sm:grid-cols-3 gap-3">
          <div className="p-3 rounded-lg bg-emerald-500/10 border border-emerald-500/30 text-center">
            <div className="text-2xl font-bold text-emerald-500">{varianceExplained.toFixed(1)}%</div>
            <div className="text-xs text-muted-foreground">Pattern Captured</div>
          </div>
          <div className="p-3 rounded-lg bg-blue-500/10 border border-blue-500/30 text-center">
            <div className="text-2xl font-bold text-blue-500">{maxError > 0 ? ((maxError / maxOriginal) * 100).toFixed(1) : 0}%</div>
            <div className="text-xs text-muted-foreground">Max Deviation</div>
          </div>
          <div className="p-3 rounded-lg bg-amber-500/10 border border-amber-500/30 text-center">
            <div className="text-2xl font-bold text-amber-500">{selectedK}</div>
            <div className="text-xs text-muted-foreground">Components Used</div>
          </div>
        </div>
      </div>

      {/* Block 2: Structural Peak Hours */}
      <div className="rounded-2xl border-2 border-orange-500/30 bg-gradient-to-br from-orange-500/5 to-transparent p-6">
        <div className="flex items-center gap-3 mb-4">
          <div className="w-12 h-12 rounded-xl bg-orange-500/10 flex items-center justify-center">
            <Zap className="h-6 w-6 text-orange-500" />
          </div>
          <div>
            <h3 className="text-lg font-bold">
              🟠 Prediction 2 — Structural Peak Hours
            </h3>
            <p className="text-sm text-muted-foreground">
              Hour classification based on VₖΣₖ contributions
            </p>
          </div>
        </div>

        <div className="p-4 rounded-xl bg-background/50 border border-border/50 mb-4">
          <p className="text-sm">
            <span className="font-semibold text-orange-500">What this means:</span> Hours with high structural importance in the SVD space consistently drive customer load. These are predicted as peak times regardless of daily variations.
          </p>
        </div>

        <div className="grid lg:grid-cols-2 gap-4 mb-4">
          {/* Importance Chart */}
          <div className="p-4 rounded-xl bg-background/50 border border-border/50">
            <div className="text-xs font-bold uppercase tracking-wider text-muted-foreground mb-3">
              Hour Structural Importance
            </div>
            <div className="h-48">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={hourImportanceData}>
                  <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fontSize: 10 }} />
                  <YAxis axisLine={false} tickLine={false} domain={[0, 100]} tick={{ fontSize: 10 }} />
                  <Tooltip
                    formatter={(value: number) => [`${value}%`, 'Importance']}
                    contentStyle={{
                      backgroundColor: 'var(--background)',
                      border: '1px solid var(--border)',
                      borderRadius: '8px',
                    }}
                  />
                  <Bar dataKey="importance" radius={[4, 4, 0, 0]}>
                    {hourImportanceData.map((entry) => {
                      const cls = hourClassifications.find(h => h.hour.replace("h", "") === entry.name);
                      return (
                        <Cell
                          key={entry.name}
                          fill={levelConfig[cls?.level || "low"].color}
                        />
                      );
                    })}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Hour Classifications */}
          <div className="space-y-2">
            <div className="text-xs font-bold uppercase tracking-wider text-muted-foreground mb-2">
              Peak Hour Classifications
            </div>
            <div className="grid grid-cols-2 gap-2 max-h-56 overflow-y-auto">
              {hourClassifications.map((h) => {
                const config = levelConfig[h.level];
                return (
                  <div
                    key={h.hour}
                    className={cn(
                      "flex items-center gap-2 p-2 rounded-lg border",
                      config.bg, config.border
                    )}
                  >
                    <span className="text-lg">{config.icon}</span>
                    <div className="flex-1">
                      <div className="font-semibold text-sm">{h.hour}</div>
                      <div className="text-[10px] text-muted-foreground">{h.totalLoad} covers</div>
                    </div>
                    <Badge variant="outline" className="text-xs capitalize">{h.level}</Badge>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        <div className="p-3 rounded-lg bg-orange-500/10 border border-orange-500/30 text-sm">
          <span className="font-medium">💡 Staffing insight:</span> {
            hourClassifications.filter(h => h.level === "critical" || h.level === "high").map(h => h.hour).join(", ") || "Peak hours"
          } are predicted as high-load times. Schedule maximum staff during these periods.
        </div>
      </div>

      {/* Block 3: Expected Daily Load */}
      <div className="rounded-2xl border-2 border-blue-500/30 bg-gradient-to-br from-blue-500/5 to-transparent p-6">
        <div className="flex items-center gap-3 mb-4">
          <div className="w-12 h-12 rounded-xl bg-blue-500/10 flex items-center justify-center">
            <Calendar className="h-6 w-6 text-blue-500" />
          </div>
          <div>
            <h3 className="text-lg font-bold">
              🔵 Prediction 3 — Expected Daily Load Profile
            </h3>
            <p className="text-sm text-muted-foreground">
              Daily aggregation from reconstructed matrix
            </p>
          </div>
        </div>

        <div className="p-4 rounded-xl bg-background/50 border border-border/50 mb-4">
          <p className="text-sm">
            <span className="font-semibold text-blue-500">What this means:</span> Aggregating the reconstructed matrix per day reveals expected busy days and stability. Volatile days may need flexible staffing.
          </p>
        </div>

        <div className="space-y-2">
          {dailyLoads.map((d) => (
            <div key={d.day} className="flex items-center gap-3 p-3 rounded-lg bg-background/50 border border-border/50">
              <div className={cn(
                "w-12 h-12 rounded-xl flex items-center justify-center text-sm font-bold text-white shrink-0",
                d.expected > (dailyLoads.reduce((sum, x) => sum + x.expected, 0) / dailyLoads.length) * 1.2
                  ? "bg-gradient-to-br from-blue-500 to-blue-600"
                  : d.expected < (dailyLoads.reduce((sum, x) => sum + x.expected, 0) / dailyLoads.length) * 0.8
                    ? "bg-gradient-to-br from-gray-400 to-gray-500"
                    : "bg-gradient-to-br from-emerald-500 to-emerald-600"
              )}>
                {d.day.substring(0, 2)}
              </div>
              <div className="flex-1">
                <div className="font-semibold">{d.day}</div>
                <div className="text-xs text-muted-foreground">
                  Expected: {d.expected} • Actual: {d.actual} • Deviation: {d.variance}
                </div>
              </div>
              <Badge variant="outline" className={cn(
                d.stability === "Stable" ? "bg-emerald-500/10 text-emerald-500 border-emerald-500/30" :
                  d.stability === "Moderate" ? "bg-amber-500/10 text-amber-500 border-amber-500/30" :
                    "bg-red-500/10 text-red-500 border-red-500/30"
              )}>
                {d.stability}
              </Badge>
            </div>
          ))}
        </div>

        <div className="mt-4 p-3 rounded-lg bg-blue-500/10 border border-blue-500/30 text-sm">
          <span className="font-medium">💡 Planning insight:</span> {
            dailyLoads.filter(d => d.stability === "Volatile").map(d => d.day).join(", ") || "Volatile days"
          } show high variance - consider flexible scheduling or reservations.
        </div>
      </div>
    </div>
  );
}
