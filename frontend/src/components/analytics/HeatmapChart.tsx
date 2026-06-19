import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { cn } from "@/lib/utils";

interface HeatmapChartProps {
  data: number[][];
  rowLabels: string[];
  colLabels: string[];
  title?: string;
  colorScheme?: "blue" | "green" | "orange";
}

const colorSchemes = {
  blue: ["#EFF6FF", "#BFDBFE", "#60A5FA", "#3B82F6", "#1D4ED8"],
  green: ["#ECFDF5", "#A7F3D0", "#34D399", "#10B981", "#047857"],
  orange: ["#FFF7ED", "#FED7AA", "#FB923C", "#F59E0B", "#B45309"],
};

export function HeatmapChart({
  data,
  rowLabels,
  colLabels,
  title,
  colorScheme = "blue",
}: HeatmapChartProps) {
  const colors = colorSchemes[colorScheme];
  const maxValue = Math.max(...data.flat());
  const minValue = Math.min(...data.flat());

  const getColor = (value: number) => {
    if (maxValue === minValue) return colors[2];
    const normalized = (value - minValue) / (maxValue - minValue);
    const index = Math.min(Math.floor(normalized * colors.length), colors.length - 1);
    return colors[index];
  };

  return (
    <div className="space-y-4">
      {title && <h3 className="font-semibold text-lg">{title}</h3>}

      <div className="overflow-x-auto">
        <div className="inline-block min-w-full">
          {/* Column headers */}
          <div className="flex">
            <div className="w-24 flex-shrink-0" />
            {colLabels.map((label, i) => (
              <div
                key={i}
                className="w-16 h-10 flex items-center justify-center text-xs font-medium text-muted-foreground px-1 text-center"
              >
                {label}
              </div>
            ))}
          </div>

          {/* Rows */}
          {data.map((row, rowIndex) => (
            <div key={rowIndex} className="flex">
              <div className="w-24 flex-shrink-0 h-12 flex items-center text-sm font-medium text-muted-foreground pr-2 truncate">
                {rowLabels[rowIndex]}
              </div>
              {row.map((value, colIndex) => (
                <Tooltip key={colIndex}>
                  <TooltipTrigger asChild>
                    <div
                      className={cn(
                        "w-16 h-12 flex items-center justify-center text-sm font-medium border border-background/50 transition-all hover:scale-105 cursor-default rounded-sm m-0.5",
                        value > (maxValue - minValue) / 2 + minValue
                          ? "text-primary-foreground"
                          : "text-foreground"
                      )}
                      style={{ backgroundColor: getColor(value) }}
                    >
                      {typeof value === 'number' ? (Number.isInteger(value) ? value : value.toFixed(2)) : value}
                    </div>
                  </TooltipTrigger>
                  <TooltipContent>
                    <p className="font-medium">{rowLabels[rowIndex]} × {colLabels[colIndex]}</p>
                    <p className="text-muted-foreground">Valeur: {typeof value === 'number' ? (Number.isInteger(value) ? value : value.toFixed(2)) : value}</p>
                  </TooltipContent>
                </Tooltip>
              ))}
            </div>
          ))}
        </div>
      </div>

      {/* Legend */}
      <div className="flex items-center gap-2 text-xs text-muted-foreground">
        <span>Min ({typeof minValue === 'number' ? minValue.toFixed(2) : minValue})</span>
        <div className="flex">
          {colors.map((color, i) => (
            <div
              key={i}
              className="w-8 h-4"
              style={{ backgroundColor: color }}
            />
          ))}
        </div>
        <span>Max ({typeof maxValue === 'number' ? maxValue.toFixed(2) : maxValue})</span>
      </div>
    </div>
  );
}
