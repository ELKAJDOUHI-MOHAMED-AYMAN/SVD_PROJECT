import { useMemo, useState } from "react";

interface ScatterPlotSVDProps {
  data: number[][];
  labels: string[];
  title: string;
  xLabel?: string;
  yLabel?: string;
  xLabelPositive?: string;
  xLabelNegative?: string;
  yLabelPositive?: string;
  yLabelNegative?: string;
  colorScheme?: "primary" | "secondary" | "accent";
}

const colorMap = {
  primary: { fill: "#6366f1", stroke: "#4f46e5" },
  secondary: { fill: "#10b981", stroke: "#059669" },
  accent: { fill: "#f59e0b", stroke: "#d97706" },
};

export function ScatterPlotSVD({
  data,
  labels,
  title,
  xLabel = "Composante 1",
  yLabel = "Composante 2",
  xLabelPositive,
  xLabelNegative,
  yLabelPositive,
  yLabelNegative,
  colorScheme = "primary",
}: ScatterPlotSVDProps) {
  const [hoveredPoint, setHoveredPoint] = useState<number | null>(null);

  // Chart dimensions
  const width = 500;
  const height = 400;
  const margin = { top: 40, right: 60, bottom: 50, left: 60 };
  const plotWidth = width - margin.left - margin.right;
  const plotHeight = height - margin.top - margin.bottom;

  // Transform and calculate bounds
  const { points, bounds, ticks } = useMemo(() => {
    const pts = data.map((point, index) => ({
      x: point[0] || 0,
      y: point[1] || 0,
      label: labels[index] || `P${index + 1}`,
    }));

    if (pts.length === 0) {
      return {
        points: [],
        bounds: { minX: -1, maxX: 1, minY: -1, maxY: 1 },
        ticks: [-1, -0.5, 0, 0.5, 1]
      };
    }

    // Find max absolute value for symmetric bounds
    const allValues = pts.flatMap(p => [p.x, p.y]);
    const maxAbs = Math.max(...allValues.map(Math.abs), 0.1);
    const bound = Math.ceil(maxAbs * 10) / 10 + 0.1;

    // Generate nice tick values
    const step = bound / 2;
    const tickValues = [];
    for (let v = -bound; v <= bound + 0.001; v += step) {
      tickValues.push(Math.round(v * 100) / 100);
    }

    return {
      points: pts,
      bounds: { minX: -bound, maxX: bound, minY: -bound, maxY: bound },
      ticks: tickValues,
    };
  }, [data, labels]);

  // Scale functions
  const scaleX = (val: number) =>
    margin.left + ((val - bounds.minX) / (bounds.maxX - bounds.minX)) * plotWidth;
  const scaleY = (val: number) =>
    margin.top + ((bounds.maxY - val) / (bounds.maxY - bounds.minY)) * plotHeight;

  // Origin position
  const originX = scaleX(0);
  const originY = scaleY(0);

  const colors = colorMap[colorScheme];

  if (points.length === 0) {
    return (
      <div className="space-y-2">
        <h3 className="font-semibold text-lg">{title}</h3>
        <div className="h-[400px] flex items-center justify-center text-muted-foreground bg-muted/20 rounded-lg border border-dashed">
          Lancez l'analyse pour voir la projection SVD
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-2">
      <h3 className="font-semibold text-lg">{title}</h3>
      <p className="text-sm text-muted-foreground">
        Projection dans l'espace SVD (bornes: ±{bounds.maxX.toFixed(1)})
      </p>

      <div className="relative overflow-hidden rounded-lg border bg-background">
        <svg
          viewBox={`0 0 ${width} ${height}`}
          className="w-full h-auto"
          style={{ maxHeight: '400px' }}
        >
          {/* Background grid */}
          <defs>
            <pattern id={`grid-${colorScheme}`} width="40" height="40" patternUnits="userSpaceOnUse">
              <path d="M 40 0 L 0 0 0 40" fill="none" stroke="hsl(var(--muted))" strokeWidth="0.5" opacity="0.5" />
            </pattern>
          </defs>
          <rect
            x={margin.left}
            y={margin.top}
            width={plotWidth}
            height={plotHeight}
            fill={`url(#grid-${colorScheme})`}
          />

          {/* X-Axis (horizontal) */}
          <line
            x1={margin.left}
            y1={originY}
            x2={width - margin.right}
            y2={originY}
            stroke="hsl(var(--foreground))"
            strokeWidth="2"
          />
          {/* X-Axis arrow */}
          <polygon
            points={`${width - margin.right},${originY} ${width - margin.right - 8},${originY - 4} ${width - margin.right - 8},${originY + 4}`}
            fill="hsl(var(--foreground))"
          />

          {/* Y-Axis (vertical) */}
          <line
            x1={originX}
            y1={margin.top}
            x2={originX}
            y2={height - margin.bottom}
            stroke="hsl(var(--foreground))"
            strokeWidth="2"
          />
          {/* Y-Axis arrow */}
          <polygon
            points={`${originX},${margin.top} ${originX - 4},${margin.top + 8} ${originX + 4},${margin.top + 8}`}
            fill="hsl(var(--foreground))"
          />

          {/* X-Axis ticks and labels */}
          {ticks.map((tick) => {
            const x = scaleX(tick);
            if (x < margin.left || x > width - margin.right) return null;
            return (
              <g key={`x-${tick}`}>
                <line
                  x1={x}
                  y1={originY - 4}
                  x2={x}
                  y2={originY + 4}
                  stroke="hsl(var(--foreground))"
                  strokeWidth="1"
                />
                {tick !== 0 && (
                  <text
                    x={x}
                    y={originY + 18}
                    textAnchor="middle"
                    fontSize="11"
                    fill="hsl(var(--muted-foreground))"
                  >
                    {tick.toFixed(1)}
                  </text>
                )}
              </g>
            );
          })}

          {/* Y-Axis ticks and labels */}
          {ticks.map((tick) => {
            const y = scaleY(tick);
            if (y < margin.top || y > height - margin.bottom) return null;
            return (
              <g key={`y-${tick}`}>
                <line
                  x1={originX - 4}
                  y1={y}
                  x2={originX + 4}
                  y2={y}
                  stroke="hsl(var(--foreground))"
                  strokeWidth="1"
                />
                {tick !== 0 && (
                  <text
                    x={originX - 10}
                    y={y + 4}
                    textAnchor="end"
                    fontSize="11"
                    fill="hsl(var(--muted-foreground))"
                  >
                    {tick.toFixed(1)}
                  </text>
                )}
              </g>
            );
          })}

          {/* Origin label */}
          <text
            x={originX - 10}
            y={originY + 18}
            textAnchor="end"
            fontSize="11"
            fill="hsl(var(--muted-foreground))"
            fontWeight="500"
          >
            0
          </text>

          {/* Axis labels with pattern indicators */}
          {/* X-Axis label (right) */}
          <text
            x={width - margin.right + 5}
            y={originY + 5}
            textAnchor="start"
            fontSize="12"
            fill="hsl(var(--foreground))"
            fontWeight="500"
          >
            {xLabelPositive || xLabel}
          </text>
          {/* X-Axis label (left) */}
          {xLabelNegative && (
            <text
              x={margin.left - 5}
              y={originY + 5}
              textAnchor="end"
              fontSize="12"
              fill="hsl(var(--muted-foreground))"
            >
              {xLabelNegative}
            </text>
          )}

          {/* Y-Axis label (top) */}
          <text
            x={originX}
            y={margin.top - 15}
            textAnchor="middle"
            fontSize="12"
            fill="hsl(var(--foreground))"
            fontWeight="500"
          >
            {yLabelPositive || yLabel}
          </text>
          {/* Y-Axis label (bottom) */}
          {yLabelNegative && (
            <text
              x={originX}
              y={height - margin.bottom + 30}
              textAnchor="middle"
              fontSize="12"
              fill="hsl(var(--muted-foreground))"
            >
              {yLabelNegative}
            </text>
          )}

          {/* Data points */}
          {points.map((point, index) => {
            const cx = scaleX(point.x);
            const cy = scaleY(point.y);
            const isHovered = hoveredPoint === index;

            return (
              <g
                key={index}
                onMouseEnter={() => setHoveredPoint(index)}
                onMouseLeave={() => setHoveredPoint(null)}
                style={{ cursor: 'pointer' }}
              >
                {/* Point circle */}
                <circle
                  cx={cx}
                  cy={cy}
                  r={isHovered ? 8 : 6}
                  fill={colors.fill}
                  stroke={isHovered ? "hsl(var(--foreground))" : colors.stroke}
                  strokeWidth={isHovered ? 3 : 2}
                  opacity={isHovered ? 1 : 0.85}
                  className="transition-all duration-150"
                />

                {/* Point label */}
                <text
                  x={cx}
                  y={cy - 12}
                  textAnchor="middle"
                  fontSize="10"
                  fontWeight="500"
                  fill="hsl(var(--foreground))"
                  className="pointer-events-none"
                >
                  {point.label}
                </text>

                {/* Tooltip on hover */}
                {isHovered && (
                  <g>
                    <rect
                      x={cx + 10}
                      y={cy - 35}
                      width={100}
                      height={40}
                      rx={4}
                      fill="hsl(var(--card))"
                      stroke="hsl(var(--border))"
                      strokeWidth={1}
                    />
                    <text x={cx + 15} y={cy - 20} fontSize="10" fill="hsl(var(--foreground))" fontWeight="600">
                      {point.label}
                    </text>
                    <text x={cx + 15} y={cy - 5} fontSize="9" fill="hsl(var(--muted-foreground))">
                      x: {point.x.toFixed(3)}
                    </text>
                    <text x={cx + 60} y={cy - 5} fontSize="9" fill="hsl(var(--muted-foreground))">
                      y: {point.y.toFixed(3)}
                    </text>
                  </g>
                )}
              </g>
            );
          })}
        </svg>
      </div>

      {/* Legend */}
      <div className="flex justify-center gap-6 text-xs text-muted-foreground">
        <span className="flex items-center gap-1">
          <span
            className="w-3 h-3 rounded-full"
            style={{ backgroundColor: colors.fill }}
          />
          {points.length} points projetés
        </span>
        <span>Axes: {xLabel} / {yLabel}</span>
      </div>
    </div>
  );
}
