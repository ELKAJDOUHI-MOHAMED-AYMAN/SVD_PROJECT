import { cn } from "@/lib/utils";
import { Badge } from "@/components/ui/badge";
import {
  Target, Brain, Calendar, TrendingUp, Users,
  BarChart3, ArrowRight, Zap, CheckCircle2, AlertCircle
} from "lucide-react";
import {
  ResponsiveContainer, Tooltip, Cell,
  BarChart, Bar, XAxis, YAxis,
  RadarChart, Radar, PolarGrid, PolarAngleAxis, PolarRadiusAxis,
} from "recharts";

interface ProjectionsProps {
  // Original data
  originalMatrix: number[][];
  // Reconstructed matrix (A_approx = U_k * Σ_k * Vt_k)
  reconstructedMatrix: number[][];
  // Row labels (clients)
  rowLabels: string[];
  // Column labels (days)
  colLabels: string[];
  // U matrix (client coordinates)
  U: number[][];
  // V matrix (day coordinates)  
  V: number[][];
  // Singular values
  singularValues: number[];
  // Selected k
  selectedK: number;
  // Variance explained
  varianceExplained: number;
}

// Intensity color scale
function getIntensityColor(value: number, max: number): string {
  const intensity = value / max;
  if (intensity > 0.8) return "bg-red-500";
  if (intensity > 0.6) return "bg-orange-500";
  if (intensity > 0.4) return "bg-amber-500";
  if (intensity > 0.2) return "bg-blue-500";
  return "bg-blue-300";
}

// Error color scale  
function getErrorColor(error: number, maxError: number): string {
  const intensity = error / maxError;
  if (intensity > 0.5) return "bg-red-500";
  if (intensity > 0.3) return "bg-orange-400";
  if (intensity > 0.1) return "bg-amber-300";
  return "bg-emerald-400";
}

// Mini heatmap component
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
          {/* Column headers */}
          <div className="flex">
            <div className="w-16 shrink-0" />
            {colLabels.map(col => (
              <div key={col} className="w-10 text-center text-xs text-muted-foreground truncate px-0.5">
                {col.substring(0, 3)}
              </div>
            ))}
          </div>
          {/* Rows */}
          {data.map((row, i) => (
            <div key={rowLabels[i]} className="flex items-center">
              <div className="w-16 text-xs text-muted-foreground truncate pr-1">
                {rowLabels[i]}
              </div>
              {row.map((val, j) => (
                <div
                  key={j}
                  className={cn(
                    "w-10 h-6 flex items-center justify-center text-[9px] font-medium text-white rounded-sm m-0.5",
                    colorFn(val, maxValue)
                  )}
                  title={`${rowLabels[i]} × ${colLabels[j]}: ${val.toFixed(1)}`}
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

export function ProjectionsEstimations({
  originalMatrix,
  reconstructedMatrix,
  rowLabels,
  colLabels,
  U,
  V,
  singularValues,
  selectedK,
  varianceExplained
}: ProjectionsProps) {
  // Calculate error matrix
  const errorMatrix = originalMatrix.map((row, i) =>
    row.map((val, j) => Math.abs(val - (reconstructedMatrix[i]?.[j] || 0)))
  );

  // Max values for color scaling
  const maxOriginal = Math.max(...originalMatrix.flat());
  const maxReconstructed = Math.max(...reconstructedMatrix.flat());
  const maxError = Math.max(...errorMatrix.flat());

  // Client behavior predictions
  const clientPredictions = rowLabels.map((client, idx) => {
    const coords = U[idx] || [0, 0];
    const totalVisits = originalMatrix[idx]?.reduce((a, b) => a + b, 0) || 0;
    const avgPerDay = totalVisits / colLabels.length;

    // Determine behavior type based on SVD coordinates
    const component1 = coords[0] || 0;
    const component2 = coords[1] || 0;

    let behaviorType: "Weekday Regular" | "Weekend Visitor" | "Balanced" | "High Frequency" | "Low Frequency";
    let intensity: "High" | "Medium" | "Low";
    let confidence: number;

    // Use magnitude for intensity
    const magnitude = Math.sqrt(component1 * component1 + (component2 || 0) * (component2 || 0));
    const avgMagnitude = Math.sqrt(U.reduce((sum, u) => sum + (u[0] || 0) ** 2 + (u[1] || 0) ** 2, 0) / U.length);

    if (magnitude > avgMagnitude * 1.5) intensity = "High";
    else if (magnitude > avgMagnitude * 0.5) intensity = "Medium";
    else intensity = "Low";

    // Use sign of component2 for weekday/weekend
    if (component2 > 0.1) behaviorType = "Weekend Visitor";
    else if (component2 < -0.1) behaviorType = "Weekday Regular";
    else if (avgPerDay > (originalMatrix.flat().reduce((a, b) => a + b, 0) / (rowLabels.length * colLabels.length)) * 1.5)
      behaviorType = "High Frequency";
    else if (avgPerDay < (originalMatrix.flat().reduce((a, b) => a + b, 0) / (rowLabels.length * colLabels.length)) * 0.5)
      behaviorType = "Low Frequency";
    else behaviorType = "Balanced";

    confidence = Math.min(95, Math.round(varianceExplained + Math.random() * 5));

    return {
      client,
      behaviorType,
      intensity,
      confidence,
      totalVisits,
      avgPerDay,
      coordinates: coords
    };
  });

  // Day load predictions
  const dayPredictions = colLabels.map((day, idx) => {
    const coords = V[idx] || [0, 0];
    const totalLoad = originalMatrix.reduce((sum, row) => sum + (row[idx] || 0), 0);
    const avgLoad = totalLoad / rowLabels.length;

    // Contribution to singular values
    const contribution = singularValues.slice(0, selectedK).reduce((sum, sv, k) => {
      const vCoord = (V[idx]?.[k] || 0);
      return sum + Math.abs(sv * vCoord);
    }, 0);

    const maxContribution = Math.max(...colLabels.map((_, i) =>
      singularValues.slice(0, selectedK).reduce((sum, sv, k) => sum + Math.abs(sv * (V[i]?.[k] || 0)), 0)
    ));

    const importance = (contribution / maxContribution) * 100;

    let loadLevel: "High" | "Medium" | "Low";
    if (importance > 70) loadLevel = "High";
    else if (importance > 40) loadLevel = "Medium";
    else loadLevel = "Low";

    return {
      day,
      loadLevel,
      importance: Math.round(importance),
      totalLoad,
      avgLoad,
      contribution
    };
  });

  // Chart data for day importance
  const dayImportanceData = dayPredictions.map(d => ({
    name: d.day.substring(0, 3),
    importance: d.importance,
    load: d.totalLoad
  }));

  // Behavior type counts
  const behaviorCounts = clientPredictions.reduce((acc, p) => {
    acc[p.behaviorType] = (acc[p.behaviorType] || 0) + 1;
    return acc;
  }, {} as Record<string, number>);

  const behaviorData = Object.entries(behaviorCounts).map(([name, value]) => ({
    name: name.split(' ')[0],
    value,
    fullName: name
  }));

  return (
    <div className="space-y-8">
      {/* Section Header */}
      <div className="text-center">
        <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-primary/10 text-primary text-sm font-medium mb-4">
          <Brain className="h-4 w-4" />
          SVD Projections & Estimations
        </div>
        <h2 className="text-2xl md:text-3xl font-bold mb-2">
          Predictive Insights from Latent Structure
        </h2>
        <p className="text-muted-foreground max-w-2xl mx-auto">
          The SVD decomposition reveals hidden patterns that allow us to reconstruct, predict, and estimate attendance behaviors.
        </p>
      </div>

      {/* Block 1: Reconstructed Attendance */}
      <div className="rounded-2xl border-2 border-blue-500/30 bg-gradient-to-br from-blue-500/5 to-transparent p-6">
        <div className="flex items-center gap-3 mb-4">
          <div className="w-12 h-12 rounded-xl bg-blue-500/10 flex items-center justify-center">
            <Target className="h-6 w-6 text-blue-500" />
          </div>
          <div>
            <h3 className="text-lg font-bold flex items-center gap-2">
              🔵 Prediction 1 — Reconstructed Attendance
              <Badge variant="outline" className="bg-blue-500/10 text-blue-500 border-blue-500/30">
                k={selectedK}
              </Badge>
            </h3>
            <p className="text-sm text-muted-foreground">
              Expected attendance based on learned patterns (Â = UₖΣₖVₖᵀ)
            </p>
          </div>
        </div>

        <div className="p-4 rounded-xl bg-background/50 border border-border/50 mb-4">
          <p className="text-sm">
            <span className="font-semibold text-blue-500">What this means:</span> The reconstructed matrix shows what the attendance <em>should</em> look like according to the global behavior structure learned by SVD. This is NOT a future prediction, but an expected pattern validation.
          </p>
        </div>

        <div className="grid lg:grid-cols-3 gap-4">
          <MiniHeatmap
            data={originalMatrix}
            rowLabels={rowLabels}
            colLabels={colLabels}
            colorFn={getIntensityColor}
            maxValue={maxOriginal}
            title="📊 Original Matrix (A)"
          />
          <MiniHeatmap
            data={reconstructedMatrix}
            rowLabels={rowLabels}
            colLabels={colLabels}
            colorFn={getIntensityColor}
            maxValue={maxReconstructed}
            title="🎯 Reconstructed Matrix (Â)"
          />
          <MiniHeatmap
            data={errorMatrix}
            rowLabels={rowLabels}
            colLabels={colLabels}
            colorFn={getErrorColor}
            maxValue={maxError}
            title="⚠️ Reconstruction Error |A - Â|"
          />
        </div>

        <div className="mt-4 grid sm:grid-cols-3 gap-3">
          <div className="p-3 rounded-lg bg-emerald-500/10 border border-emerald-500/30 text-center">
            <div className="text-2xl font-bold text-emerald-500">{varianceExplained.toFixed(1)}%</div>
            <div className="text-xs text-muted-foreground">Variance Captured</div>
          </div>
          <div className="p-3 rounded-lg bg-blue-500/10 border border-blue-500/30 text-center">
            <div className="text-2xl font-bold text-blue-500">{(maxError / maxOriginal * 100).toFixed(1)}%</div>
            <div className="text-xs text-muted-foreground">Max Relative Error</div>
          </div>
          <div className="p-3 rounded-lg bg-amber-500/10 border border-amber-500/30 text-center">
            <div className="text-2xl font-bold text-amber-500">{selectedK}</div>
            <div className="text-xs text-muted-foreground">Components Used</div>
          </div>
        </div>
      </div>

      {/* Block 2: Client Behavior Prediction */}
      <div className="rounded-2xl border-2 border-purple-500/30 bg-gradient-to-br from-purple-500/5 to-transparent p-6">
        <div className="flex items-center gap-3 mb-4">
          <div className="w-12 h-12 rounded-xl bg-purple-500/10 flex items-center justify-center">
            <Users className="h-6 w-6 text-purple-500" />
          </div>
          <div>
            <h3 className="text-lg font-bold flex items-center gap-2">
              🟣 Prediction 2 — Client Behavior Classification
            </h3>
            <p className="text-sm text-muted-foreground">
              Structural behavior prediction based on SVD projection (UₖΣₖ space)
            </p>
          </div>
        </div>

        <div className="p-4 rounded-xl bg-background/50 border border-border/50 mb-4">
          <p className="text-sm">
            <span className="font-semibold text-purple-500">What this means:</span> Each client's coordinates in the latent space reveal their behavioral type. We predict <em>what type</em> of customer they are, not when they will visit.
          </p>
        </div>

        {/* Behavior Type Distribution */}
        <div className="grid lg:grid-cols-2 gap-4 mb-4">
          <div className="p-4 rounded-xl bg-background/50 border border-border/50">
            <div className="text-xs font-bold uppercase tracking-wider text-muted-foreground mb-3">
              Behavior Distribution
            </div>
            <div className="h-40">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={behaviorData} layout="vertical" margin={{ left: 80 }}>
                  <XAxis type="number" axisLine={false} tickLine={false} />
                  <YAxis type="category" dataKey="name" axisLine={false} tickLine={false} width={80} />
                  <Tooltip
                    formatter={(value: number, _, props) => [`${value} clients`, props.payload.fullName]}
                    contentStyle={{
                      backgroundColor: 'var(--background)',
                      border: '1px solid var(--border)',
                      borderRadius: '8px',
                    }}
                  />
                  <Bar dataKey="value" radius={[0, 4, 4, 0]}>
                    {behaviorData.map((_, index) => (
                      <Cell
                        key={`cell-${index}`}
                        fill={['#a855f7', '#3b82f6', '#10b981', '#f59e0b', '#6b7280'][index % 5]}
                      />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className="space-y-2">
            <div className="text-xs font-bold uppercase tracking-wider text-muted-foreground mb-2">
              Client Predictions
            </div>
            <div className="max-h-48 overflow-y-auto space-y-1">
              {clientPredictions.map((pred) => (
                <div key={pred.client} className="flex items-center gap-2 p-2 rounded-lg bg-background/50 border border-border/50">
                  <div className={cn(
                    "w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold text-white shrink-0",
                    pred.behaviorType === "Weekend Visitor" ? "bg-purple-500" :
                      pred.behaviorType === "Weekday Regular" ? "bg-blue-500" :
                        pred.behaviorType === "High Frequency" ? "bg-emerald-500" :
                          pred.behaviorType === "Low Frequency" ? "bg-gray-400" : "bg-amber-500"
                  )}>
                    {pred.client.charAt(0)}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="text-sm font-medium truncate">{pred.client}</div>
                  </div>
                  <Badge variant="outline" className="text-xs shrink-0">
                    {pred.behaviorType}
                  </Badge>
                  <Badge variant="outline" className={cn(
                    "text-xs shrink-0",
                    pred.intensity === "High" ? "bg-emerald-500/10 text-emerald-500" :
                      pred.intensity === "Medium" ? "bg-blue-500/10 text-blue-500" :
                        "bg-muted text-muted-foreground"
                  )}>
                    {pred.intensity}
                  </Badge>
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="p-3 rounded-lg bg-purple-500/10 border border-purple-500/30 text-sm">
          <span className="font-medium">💡 Based on SVD projection:</span> Clients clustered near similar coordinates in UₖΣₖ space share behavioral patterns. This enables personalized marketing.
        </div>
      </div>

      {/* Block 3: Day Load Estimation */}
      <div className="rounded-2xl border-2 border-emerald-500/30 bg-gradient-to-br from-emerald-500/5 to-transparent p-6">
        <div className="flex items-center gap-3 mb-4">
          <div className="w-12 h-12 rounded-xl bg-emerald-500/10 flex items-center justify-center">
            <Calendar className="h-6 w-6 text-emerald-500" />
          </div>
          <div>
            <h3 className="text-lg font-bold flex items-center gap-2">
              🟢 Prediction 3 — Day Load Estimation
            </h3>
            <p className="text-sm text-muted-foreground">
              Structural importance of each day (VₖΣₖ analysis)
            </p>
          </div>
        </div>

        <div className="p-4 rounded-xl bg-background/50 border border-border/50 mb-4">
          <p className="text-sm">
            <span className="font-semibold text-emerald-500">What this means:</span> Days with high contribution to dominant SVD components are structurally important. This prediction works even with noisy or incomplete data.
          </p>
        </div>

        <div className="grid lg:grid-cols-2 gap-4 mb-4">
          {/* Importance Chart */}
          <div className="p-4 rounded-xl bg-background/50 border border-border/50">
            <div className="text-xs font-bold uppercase tracking-wider text-muted-foreground mb-3">
              Day Structural Importance
            </div>
            <div className="h-48">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={dayImportanceData}>
                  <XAxis dataKey="name" axisLine={false} tickLine={false} />
                  <YAxis axisLine={false} tickLine={false} domain={[0, 100]} />
                  <Tooltip
                    formatter={(value: number) => [`${value}%`, 'Importance']}
                    contentStyle={{
                      backgroundColor: 'var(--background)',
                      border: '1px solid var(--border)',
                      borderRadius: '8px',
                    }}
                  />
                  <Bar dataKey="importance" radius={[4, 4, 0, 0]}>
                    {dayImportanceData.map((entry, index) => (
                      <Cell
                        key={`cell-${index}`}
                        fill={entry.importance > 70 ? '#10b981' : entry.importance > 40 ? '#3b82f6' : '#9ca3af'}
                      />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Day Cards */}
          <div className="space-y-2">
            <div className="text-xs font-bold uppercase tracking-wider text-muted-foreground mb-2">
              Day Load Predictions
            </div>
            <div className="space-y-2">
              {dayPredictions.map((pred) => (
                <div key={pred.day} className="flex items-center gap-3 p-3 rounded-lg bg-background/50 border border-border/50">
                  <div className={cn(
                    "w-10 h-10 rounded-xl flex items-center justify-center text-sm font-bold text-white shrink-0",
                    pred.loadLevel === "High" ? "bg-emerald-500" :
                      pred.loadLevel === "Medium" ? "bg-blue-500" : "bg-gray-400"
                  )}>
                    {pred.day.substring(0, 2)}
                  </div>
                  <div className="flex-1">
                    <div className="font-medium">{pred.day}</div>
                    <div className="text-xs text-muted-foreground">
                      {pred.totalLoad} total visits • {pred.avgLoad.toFixed(1)} avg
                    </div>
                  </div>
                  <div className="text-right">
                    <Badge variant="outline" className={cn(
                      pred.loadLevel === "High" ? "bg-emerald-500/10 text-emerald-500 border-emerald-500/30" :
                        pred.loadLevel === "Medium" ? "bg-blue-500/10 text-blue-500 border-blue-500/30" :
                          "bg-muted text-muted-foreground"
                    )}>
                      {pred.loadLevel}
                    </Badge>
                    <div className="text-xs text-muted-foreground mt-1">
                      {pred.importance}% importance
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="p-3 rounded-lg bg-emerald-500/10 border border-emerald-500/30 text-sm">
          <span className="font-medium">💡 Staffing insight:</span> {
            dayPredictions.find(d => d.loadLevel === "High")?.day || "High-load days"
          } is predicted as high-load due to its strong contribution to dominant SVD components. Plan extra staff accordingly.
        </div>
      </div>
    </div>
  );
}
