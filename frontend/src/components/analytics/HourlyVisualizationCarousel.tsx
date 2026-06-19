import { useState } from "react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import {
  ChevronLeft, ChevronRight, Grid3X3, Clock,
  BarChart3, TrendingUp, Layers, Sun, Moon
} from "lucide-react";
import {
  BarChart, Bar, ResponsiveContainer, XAxis, YAxis, Tooltip, Cell,
  ScatterChart, Scatter as RechartsScatter, ZAxis,
  RadarChart, Radar, PolarGrid, PolarAngleAxis, PolarRadiusAxis,
  LineChart, Line, Area, AreaChart,
} from "recharts";
import { HeatmapChart } from "./HeatmapChart";

interface VisualizationSlide {
  id: string;
  title: string;
  subtitle: string;
  icon: React.ReactNode;
  component: React.ReactNode;
}

interface HourlyVisualizationCarouselProps {
  data: number[][];
  rowLabels: string[];  // days
  colLabels: string[];  // hours
  U: number[][];
  V: number[][];
  singularValues: number[];
}

export function HourlyVisualizationCarousel({
  data,
  rowLabels,
  colLabels,
  U,
  V,
  singularValues
}: HourlyVisualizationCarouselProps) {
  const [currentSlide, setCurrentSlide] = useState(0);

  // Aggregate by hour
  const hourTotals = colLabels.map((hour, idx) => ({
    name: hour.replace("h", ""),
    hour,
    visits: data.reduce((sum, row) => sum + (row[idx] || 0), 0),
    avg: data.reduce((sum, row) => sum + (row[idx] || 0), 0) / rowLabels.length
  })).sort((a, b) => b.visits - a.visits);

  // Aggregate by day
  const dayTotals = rowLabels.map((day, idx) => ({
    name: day,
    visits: data[idx]?.reduce((a, b) => a + b, 0) || 0
  }));

  // Time of day distribution (morning/lunch/afternoon/evening)
  const timeBlocks = [
    { name: "Morning", hours: ["10h", "11h"], emoji: "🌅" },
    { name: "Lunch", hours: ["12h", "13h", "14h"], emoji: "☀️" },
    { name: "Afternoon", hours: ["15h", "16h", "17h"], emoji: "🌤️" },
    { name: "Dinner", hours: ["18h", "19h", "20h", "21h"], emoji: "🌙" },
    { name: "Late", hours: ["22h", "23h"], emoji: "🌃" }
  ].map(block => {
    const total = block.hours.reduce((sum, hour) => {
      const idx = colLabels.indexOf(hour);
      if (idx === -1) return sum;
      return sum + data.reduce((s, row) => s + (row[idx] || 0), 0);
    }, 0);
    return { ...block, total };
  });

  // Day scatter data
  const dayScatterData = rowLabels.map((day, idx) => ({
    name: day,
    x: U[idx]?.[0] || 0,
    y: U[idx]?.[1] || 0,
    load: data[idx]?.reduce((a, b) => a + b, 0) || 0
  }));

  // Hour scatter data
  const hourScatterData = colLabels.map((hour, idx) => ({
    name: hour,
    x: V[idx]?.[0] || 0,
    y: V[idx]?.[1] || 0,
    load: data.reduce((sum, row) => sum + (row[idx] || 0), 0)
  }));

  // Radar data for daily patterns
  const radarData = rowLabels.map((day, idx) => {
    const total = data[idx]?.reduce((a, b) => a + b, 0) || 0;
    const max = Math.max(...rowLabels.map((_, i) => data[i]?.reduce((a, b) => a + b, 0) || 0));
    return {
      day: day.substring(0, 3),
      value: max > 0 ? (total / max) * 100 : 0,
      fullDay: day
    };
  });

  // Variance curve
  const varianceData = singularValues.map((sv, idx) => {
    const total = singularValues.reduce((a, b) => a + b * b, 0);
    const cumulative = singularValues.slice(0, idx + 1).reduce((a, b) => a + b * b, 0);
    return {
      k: idx + 1,
      individual: (sv * sv) / total * 100,
      cumulative: (cumulative / total) * 100
    };
  });

  // Lunch vs Dinner comparison
  const lunchVsDinner = rowLabels.map((day, dayIdx) => {
    const lunchHours = ["12h", "13h", "14h"];
    const dinnerHours = ["19h", "20h", "21h"];

    const lunch = lunchHours.reduce((sum, hour) => {
      const idx = colLabels.indexOf(hour);
      return idx >= 0 ? sum + (data[dayIdx]?.[idx] || 0) : sum;
    }, 0);

    const dinner = dinnerHours.reduce((sum, hour) => {
      const idx = colLabels.indexOf(hour);
      return idx >= 0 ? sum + (data[dayIdx]?.[idx] || 0) : sum;
    }, 0);

    return { day: day.substring(0, 3), lunch, dinner };
  });

  const slides: VisualizationSlide[] = [
    {
      id: "heatmap",
      title: "Load Heatmap",
      subtitle: "Day × Hour intensity matrix",
      icon: <Grid3X3 className="h-5 w-5" />,
      component: (
        <HeatmapChart
          data={data}
          rowLabels={rowLabels}
          colLabels={colLabels}
          title=""
          colorScheme="green"
        />
      )
    },
    {
      id: "hour-ranking",
      title: "Peak Hours Ranking",
      subtitle: "Hours sorted by total traffic",
      icon: <Clock className="h-5 w-5" />,
      component: (
        <div className="h-80">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={hourTotals} layout="vertical" margin={{ left: 50 }}>
              <XAxis type="number" axisLine={false} tickLine={false} />
              <YAxis type="category" dataKey="hour" axisLine={false} tickLine={false} />
              <Tooltip
                contentStyle={{
                  backgroundColor: 'var(--background)',
                  border: '1px solid var(--border)',
                  borderRadius: '8px',
                }}
                formatter={(value: number) => [`${value} covers`, 'Total']}
              />
              <Bar dataKey="visits" radius={[0, 4, 4, 0]}>
                {hourTotals.map((_, index) => (
                  <Cell
                    key={`cell-${index}`}
                    fill={index < 3 ? '#f97316' : index < 6 ? '#10b981' : '#6b7280'}
                  />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
      )
    },
    {
      id: "day-space",
      title: "Day Temporal Map",
      subtitle: "Days projected into SVD latent space",
      icon: <Layers className="h-5 w-5" />,
      component: (
        <div className="space-y-4">
          <div className="h-80">
            <ResponsiveContainer width="100%" height="100%">
              <ScatterChart margin={{ top: 20, right: 20, bottom: 40, left: 20 }}>
                <XAxis
                  type="number"
                  dataKey="x"
                  axisLine={false}
                  tickLine={false}
                  label={{ value: '→ Evening pattern', position: 'bottom', fontSize: 11 }}
                />
                <YAxis
                  type="number"
                  dataKey="y"
                  axisLine={false}
                  tickLine={false}
                />
                <ZAxis type="number" dataKey="load" range={[100, 500]} />
                <Tooltip
                  cursor={{ strokeDasharray: '3 3' }}
                  contentStyle={{
                    backgroundColor: 'var(--background)',
                    border: '1px solid var(--border)',
                    borderRadius: '8px',
                  }}
                />
                <RechartsScatter
                  name="Days"
                  data={dayScatterData}
                  shape={(props: any) => {
                    const { cx, cy, payload } = props;
                    const isWeekend = ['Samedi', 'Dimanche', 'Saturday', 'Sunday'].some(w =>
                      payload.name.toLowerCase().includes(w.toLowerCase())
                    );
                    return (
                      <g>
                        <rect
                          x={cx - 25}
                          y={cy - 15}
                          width={50}
                          height={30}
                          rx={6}
                          fill={isWeekend ? "#f97316" : "#10b981"}
                          fillOpacity={0.8}
                        />
                        <text
                          x={cx}
                          y={cy}
                          textAnchor="middle"
                          dominantBaseline="middle"
                          fontSize={11}
                          fontWeight="bold"
                          fill="white"
                        >
                          {payload.name.substring(0, 3)}
                        </text>
                      </g>
                    );
                  }}
                />
              </ScatterChart>
            </ResponsiveContainer>
          </div>
          <div className="flex justify-center gap-8">
            <div className="flex items-center gap-2">
              <div className="w-4 h-4 rounded bg-emerald-500" />
              <span className="text-sm">Weekday</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-4 h-4 rounded bg-orange-500" />
              <span className="text-sm">Weekend</span>
            </div>
          </div>
        </div>
      )
    },
    {
      id: "hour-space",
      title: "Hour Temporal Map",
      subtitle: "Hours projected into SVD latent space",
      icon: <Clock className="h-5 w-5" />,
      component: (
        <div className="space-y-4">
          <div className="h-80">
            <ResponsiveContainer width="100%" height="100%">
              <ScatterChart margin={{ top: 20, right: 20, bottom: 40, left: 20 }}>
                <XAxis
                  type="number"
                  dataKey="x"
                  axisLine={false}
                  tickLine={false}
                />
                <YAxis
                  type="number"
                  dataKey="y"
                  axisLine={false}
                  tickLine={false}
                />
                <ZAxis type="number" dataKey="load" range={[50, 300]} />
                <Tooltip
                  cursor={{ strokeDasharray: '3 3' }}
                  contentStyle={{
                    backgroundColor: 'var(--background)',
                    border: '1px solid var(--border)',
                    borderRadius: '8px',
                  }}
                />
                <RechartsScatter
                  name="Hours"
                  data={hourScatterData}
                  shape={(props: any) => {
                    const { cx, cy, payload } = props;
                    const hourNum = parseInt(payload.name.replace("h", ""));
                    const isEvening = hourNum >= 18;
                    const isLunch = hourNum >= 11 && hourNum <= 14;
                    return (
                      <g>
                        <circle
                          cx={cx}
                          cy={cy}
                          r={Math.sqrt(payload.load) * 1.5 + 10}
                          fill={isEvening ? "#8b5cf6" : isLunch ? "#f59e0b" : "#3b82f6"}
                          fillOpacity={0.7}
                        />
                        <text
                          x={cx}
                          y={cy}
                          textAnchor="middle"
                          dominantBaseline="middle"
                          fontSize={10}
                          fontWeight="bold"
                          fill="white"
                        >
                          {payload.name}
                        </text>
                      </g>
                    );
                  }}
                />
              </ScatterChart>
            </ResponsiveContainer>
          </div>
          <div className="flex justify-center gap-8">
            <div className="flex items-center gap-2">
              <Sun className="h-4 w-4 text-amber-500" />
              <span className="text-sm">Lunch (11h-14h)</span>
            </div>
            <div className="flex items-center gap-2">
              <Moon className="h-4 w-4 text-purple-500" />
              <span className="text-sm">Dinner (18h+)</span>
            </div>
          </div>
        </div>
      )
    },
    {
      id: "lunch-dinner",
      title: "Lunch vs Dinner",
      subtitle: "Service comparison by day",
      icon: <BarChart3 className="h-5 w-5" />,
      component: (
        <div className="h-80">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={lunchVsDinner}>
              <XAxis dataKey="day" axisLine={false} tickLine={false} />
              <YAxis axisLine={false} tickLine={false} />
              <Tooltip
                contentStyle={{
                  backgroundColor: 'var(--background)',
                  border: '1px solid var(--border)',
                  borderRadius: '8px',
                }}
              />
              <Bar dataKey="lunch" fill="#f59e0b" name="Lunch ☀️" radius={[4, 4, 0, 0]} />
              <Bar dataKey="dinner" fill="#8b5cf6" name="Dinner 🌙" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      )
    },
    {
      id: "daily-radar",
      title: "Weekly Load Radar",
      subtitle: "Relative load across days",
      icon: <TrendingUp className="h-5 w-5" />,
      component: (
        <div className="h-80">
          <ResponsiveContainer width="100%" height="100%">
            <RadarChart cx="50%" cy="50%" outerRadius="75%" data={radarData}>
              <PolarGrid strokeDasharray="3 3" />
              <PolarAngleAxis dataKey="day" tick={{ fontSize: 11 }} />
              <PolarRadiusAxis angle={30} domain={[0, 100]} tick={{ fontSize: 9 }} />
              <Radar
                name="Load"
                dataKey="value"
                stroke="#10b981"
                fill="#10b981"
                fillOpacity={0.5}
                strokeWidth={2}
              />
              <Tooltip
                contentStyle={{
                  backgroundColor: 'var(--background)',
                  border: '1px solid var(--border)',
                  borderRadius: '8px',
                }}
                formatter={(value: number) => [`${value.toFixed(0)}%`, 'Activity']}
              />
            </RadarChart>
          </ResponsiveContainer>
        </div>
      )
    },
    {
      id: "time-blocks",
      title: "Time Block Distribution",
      subtitle: "Traffic by time of day",
      icon: <Sun className="h-5 w-5" />,
      component: (
        <div className="space-y-4">
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={timeBlocks}>
                <XAxis dataKey="name" axisLine={false} tickLine={false} />
                <YAxis axisLine={false} tickLine={false} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: 'var(--background)',
                    border: '1px solid var(--border)',
                    borderRadius: '8px',
                  }}
                  formatter={(value: number) => [`${value} covers`, 'Total']}
                />
                <Bar dataKey="total" radius={[4, 4, 0, 0]}>
                  {timeBlocks.map((_, index) => (
                    <Cell
                      key={`cell-${index}`}
                      fill={['#fbbf24', '#f59e0b', '#22c55e', '#8b5cf6', '#6366f1'][index]}
                    />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
          <div className="flex justify-center gap-4 flex-wrap">
            {timeBlocks.map(block => (
              <div key={block.name} className="flex items-center gap-1 text-sm">
                <span>{block.emoji}</span>
                <span className="text-muted-foreground">{block.name}: <strong>{block.total}</strong></span>
              </div>
            ))}
          </div>
        </div>
      )
    },
    {
      id: "variance",
      title: "SVD Variance Curve",
      subtitle: "Cumulative variance explained",
      icon: <TrendingUp className="h-5 w-5" />,
      component: (
        <div className="space-y-4">
          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={varianceData} margin={{ top: 10, right: 30, bottom: 30, left: 10 }}>
                <defs>
                  <linearGradient id="colorCumulative2" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#10b981" stopOpacity={0.4} />
                    <stop offset="95%" stopColor="#10b981" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <XAxis
                  dataKey="k"
                  axisLine={false}
                  tickLine={false}
                  label={{ value: 'Number of components (k)', position: 'bottom', fontSize: 11 }}
                />
                <YAxis
                  axisLine={false}
                  tickLine={false}
                  domain={[0, 100]}
                  tickFormatter={(v) => `${v}%`}
                />
                <Tooltip
                  contentStyle={{
                    backgroundColor: 'var(--background)',
                    border: '1px solid var(--border)',
                    borderRadius: '8px',
                  }}
                  formatter={(value: number, name: string) => [
                    `${value.toFixed(1)}%`,
                    name === 'cumulative' ? 'Cumulative' : 'Individual'
                  ]}
                />
                <Area
                  type="monotone"
                  dataKey="cumulative"
                  stroke="#10b981"
                  strokeWidth={2}
                  fill="url(#colorCumulative2)"
                />
                <Line
                  type="monotone"
                  dataKey="individual"
                  stroke="#f59e0b"
                  strokeWidth={2}
                  dot={{ fill: '#f59e0b', r: 4 }}
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
          <div className="flex justify-center gap-8">
            <div className="flex items-center gap-2">
              <div className="w-4 h-1 bg-emerald-500 rounded" />
              <span className="text-sm">Cumulative</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-4 h-1 bg-amber-500 rounded" />
              <span className="text-sm">Individual</span>
            </div>
          </div>
        </div>
      )
    }
  ];

  const nextSlide = () => setCurrentSlide((prev) => (prev + 1) % slides.length);
  const prevSlide = () => setCurrentSlide((prev) => (prev - 1 + slides.length) % slides.length);

  return (
    <div className="space-y-6">
      <div className="relative">
        <div className="glass-card p-6 rounded-xl border overflow-hidden">
          <div className="flex items-center gap-3 mb-4">
            <div className="w-10 h-10 rounded-lg bg-secondary/10 flex items-center justify-center">
              {slides[currentSlide].icon}
            </div>
            <div>
              <h3 className="font-bold text-lg">{slides[currentSlide].title}</h3>
              <p className="text-sm text-muted-foreground">{slides[currentSlide].subtitle}</p>
            </div>
          </div>
          <div className="min-h-[350px]">
            {slides[currentSlide].component}
          </div>
        </div>
        <Button
          variant="outline"
          size="icon"
          className="absolute left-0 top-1/2 -translate-y-1/2 -translate-x-1/2 rounded-full shadow-lg"
          onClick={prevSlide}
        >
          <ChevronLeft className="h-5 w-5" />
        </Button>
        <Button
          variant="outline"
          size="icon"
          className="absolute right-0 top-1/2 -translate-y-1/2 translate-x-1/2 rounded-full shadow-lg"
          onClick={nextSlide}
        >
          <ChevronRight className="h-5 w-5" />
        </Button>
      </div>

      <div className="flex justify-center gap-2">
        {slides.map((slide, idx) => (
          <button
            key={slide.id}
            onClick={() => setCurrentSlide(idx)}
            className={cn(
              "flex items-center gap-2 px-3 py-2 rounded-lg transition-all",
              idx === currentSlide
                ? "bg-secondary/10 border-2 border-secondary"
                : "bg-muted/50 border-2 border-transparent hover:bg-muted"
            )}
          >
            {slide.icon}
            <span className={cn(
              "text-xs font-medium hidden sm:inline",
              idx === currentSlide ? "text-secondary" : "text-muted-foreground"
            )}>
              {slide.title.split(' ')[0]}
            </span>
          </button>
        ))}
      </div>
    </div>
  );
}
