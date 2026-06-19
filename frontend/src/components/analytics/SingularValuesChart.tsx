import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell } from "recharts";

interface SingularValuesChartProps {
  singularValues: number[];
  selectedK?: number;
}

export function SingularValuesChart({ singularValues, selectedK }: SingularValuesChartProps) {
  const data = singularValues.map((value, index) => ({
    name: `σ${index + 1}`,
    value: Number(value.toFixed(3)),
    index: index + 1,
  }));

  return (
    <div className="space-y-2">
      <h3 className="font-semibold text-lg">Valeurs Singulières (σᵢ)</h3>
      <p className="text-sm text-muted-foreground">
        Les valeurs singulières représentent l'importance de chaque pattern découvert
      </p>
      <div className="h-64">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={data} margin={{ top: 20, right: 30, left: 20, bottom: 5 }}>
            <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
            <XAxis dataKey="name" className="text-muted-foreground" />
            <YAxis className="text-muted-foreground" />
            <Tooltip
              contentStyle={{
                backgroundColor: "hsl(var(--card))",
                border: "1px solid hsl(var(--border))",
                borderRadius: "0.5rem",
              }}
              labelStyle={{ color: "hsl(var(--foreground))" }}
            />
            <Bar dataKey="value" radius={[4, 4, 0, 0]}>
              {data.map((entry, index) => (
                <Cell
                  key={`cell-${index}`}
                  fill={
                    selectedK && entry.index <= selectedK
                      ? "hsl(var(--primary))"
                      : "hsl(var(--muted-foreground) / 0.3)"
                  }
                />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
