import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, ReferenceLine, Area, AreaChart } from "recharts";

interface VarianceChartProps {
  cumulativeVariance: number[];
  selectedK?: number;
  threshold?: number;
}

export function VarianceChart({ cumulativeVariance, selectedK, threshold = 90 }: VarianceChartProps) {
  const data = cumulativeVariance.map((value, index) => ({
    name: `k=${index + 1}`,
    variance: Number(value.toFixed(2)),
    k: index + 1,
  }));

  const thresholdK = data.findIndex((d) => d.variance >= threshold) + 1;

  return (
    <div className="space-y-2">
      <h3 className="font-semibold text-lg">Variance Cumulée Expliquée</h3>
      <p className="text-sm text-muted-foreground">
        Pourcentage de l'information capturée en fonction du nombre de patterns (k)
      </p>
      <div className="h-64">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={data} margin={{ top: 20, right: 30, left: 20, bottom: 5 }}>
            <defs>
              <linearGradient id="varianceGradient" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="hsl(var(--primary))" stopOpacity={0.3} />
                <stop offset="95%" stopColor="hsl(var(--primary))" stopOpacity={0} />
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
            <XAxis dataKey="name" className="text-muted-foreground" />
            <YAxis domain={[0, 100]} unit="%" className="text-muted-foreground" />
            <Tooltip
              contentStyle={{
                backgroundColor: "hsl(var(--card))",
                border: "1px solid hsl(var(--border))",
                borderRadius: "0.5rem",
              }}
              labelStyle={{ color: "hsl(var(--foreground))" }}
              formatter={(value: number) => [`${value}%`, "Variance"]}
            />
            <ReferenceLine
              y={threshold}
              stroke="hsl(var(--secondary))"
              strokeDasharray="5 5"
              label={{
                value: `Seuil ${threshold}%`,
                position: "right",
                fill: "hsl(var(--secondary))",
                fontSize: 12,
              }}
            />
            {selectedK && (
              <ReferenceLine
                x={`k=${selectedK}`}
                stroke="hsl(var(--accent))"
                strokeWidth={2}
                label={{
                  value: `k=${selectedK}`,
                  position: "top",
                  fill: "hsl(var(--accent))",
                  fontSize: 12,
                }}
              />
            )}
            <Area
              type="monotone"
              dataKey="variance"
              stroke="hsl(var(--primary))"
              strokeWidth={2}
              fill="url(#varianceGradient)"
              dot={{ fill: "hsl(var(--primary))", strokeWidth: 2, r: 4 }}
              activeDot={{ r: 6, fill: "hsl(var(--primary))" }}
            />
          </AreaChart>
        </ResponsiveContainer>
      </div>
      <p className="text-sm text-muted-foreground text-center">
        {thresholdK > 0 && (
          <>
            Pour atteindre {threshold}% de variance, utilisez{" "}
            <span className="font-semibold text-secondary">k = {thresholdK}</span> patterns
          </>
        )}
      </p>
    </div>
  );
}
