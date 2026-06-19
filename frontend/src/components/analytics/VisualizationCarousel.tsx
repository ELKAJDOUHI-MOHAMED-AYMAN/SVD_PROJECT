import { useState } from "react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import {
  ChevronLeft, ChevronRight, Grid3X3, ScatterChart as ScatterIcon,
  BarChart3, PieChart, TrendingUp, Layers
} from "lucide-react";
import {
  BarChart, Bar, ResponsiveContainer, XAxis, YAxis, Tooltip, Cell,
  ScatterChart, Scatter as RechartsScatter, ZAxis,
  RadarChart, Radar, PolarGrid, PolarAngleAxis, PolarRadiusAxis,
  LineChart, Line, Area, AreaChart,
  PieChart as RechartsPieChart, Pie
} from "recharts";
import { HeatmapChart } from "./HeatmapChart";
import { ScatterPlotSVD } from "./ScatterPlotSVD";

interface VisualizationSlide {
  id: string;
  title: string;
  subtitle: string;
  icon: React.ReactNode;
  component: React.ReactNode;
}

interface VisualizationCarouselProps {
  data: number[][];
  rowLabels: string[];
  colLabels: string[];
  U: number[][];
  V: number[][];
  singularValues: number[];
}

export function VisualizationCarousel({
  data,
  rowLabels,
  colLabels,
  U,
  V,
  singularValues
}: VisualizationCarouselProps) {
  const [currentSlide, setCurrentSlide] = useState(0);

  // Calculate derived data
  const clientVisits = rowLabels.map((client, idx) => ({
    name: client,
    visits: data[idx].reduce((a, b) => a + b, 0)
  })).sort((a, b) => b.visits - a.visits);

  const dayTotals = colLabels.map((day, idx) => ({
    name: day,
    visits: data.reduce((sum, row) => sum + row[idx], 0)
  }));

  // Client distribution by visit frequency
  const visitBuckets = [
    { name: "1-5", min: 1, max: 5 },
    { name: "6-10", min: 6, max: 10 },
    { name: "11-20", min: 11, max: 20 },
    { name: "21-30", min: 21, max: 30 },
    { name: "30+", min: 31, max: Infinity }
  ].map(bucket => ({
    name: bucket.name,
    count: clientVisits.filter(c => c.visits >= bucket.min && c.visits <= bucket.max).length
  }));

  // Radar data for day patterns
  const radarData = colLabels.map((day, idx) => {
    const total = data.reduce((sum, row) => sum + row[idx], 0);
    const max = Math.max(...colLabels.map((_, i) => data.reduce((s, r) => s + r[i], 0)));
    return {
      day: day.substring(0, 3),
      value: (total / max) * 100,
      fullDay: day
    };
  });

  // Enhanced scatter data for clients
  const clientScatterData = rowLabels.map((client, idx) => ({
    name: client,
    x: U[idx]?.[0] || 0,
    y: U[idx]?.[1] || 0,
    visits: data[idx].reduce((a, b) => a + b, 0),
    type: (U[idx]?.[1] || 0) > 0 ? "Weekend" : "Weekday"
  }));

  // Day scatter data
  const dayScatterData = colLabels.map((day, idx) => ({
    name: day,
    x: V[idx]?.[0] || 0,
    y: V[idx]?.[1] || 0,
    load: data.reduce((sum, row) => sum + row[idx], 0)
  }));

  // Cumulative variance
  const varianceData = singularValues.map((sv, idx) => {
    const total = singularValues.reduce((a, b) => a + b * b, 0);
    const cumulative = singularValues.slice(0, idx + 1).reduce((a, b) => a + b * b, 0);
    return {
      k: idx + 1,
      individual: ((sv * sv) / total * 100),
      cumulative: (cumulative / total * 100)
    };
  });

  const slides: VisualizationSlide[] = [
    {
      id: "heatmap",
      title: "Attendance Heatmap",
      subtitle: "Client × Day attendance intensity matrix",
      icon: <Grid3X3 className="h-5 w-5" />,
      component: (
        <HeatmapChart
          data={data}
          rowLabels={rowLabels}
          colLabels={colLabels}
          title=""
          colorScheme="blue"
        />
      )
    },
    {
      id: "client-behavioral-map",
      title: "Client Behavioral Map",
      subtitle: "Each point represents a client projected into the latent attendance space",
      icon: <ScatterIcon className="h-5 w-5" />,
      component: (
        <div className="space-y-4">
          <div className="h-80">
            <ResponsiveContainer width="100%" height="100%">
              <ScatterChart margin={{ top: 20, right: 20, bottom: 40, left: 20 }}>
                <XAxis
                  type="number"
                  dataKey="x"
                  name="Component 1"
                  axisLine={false}
                  tickLine={false}
                  label={{ value: '→ High attendance intensity', position: 'bottom', fontSize: 11 }}
                />
                <YAxis
                  type="number"
                  dataKey="y"
                  name="Component 2"
                  axisLine={false}
                  tickLine={false}
                />
                <ZAxis type="number" dataKey="visits" range={[50, 400]} />
                <Tooltip
                  cursor={{ strokeDasharray: '3 3' }}
                  contentStyle={{
                    backgroundColor: 'var(--background)',
                    border: '1px solid var(--border)',
                    borderRadius: '8px',
                  }}
                  formatter={(value: number, name: string) => [
                    name === 'x' ? value.toFixed(2) : name === 'y' ? value.toFixed(2) : value,
                    name === 'x' ? 'Component 1' : name === 'y' ? 'Component 2' : name
                  ]}
                  labelFormatter={(_, payload) => payload[0]?.payload?.name || ''}
                />
                <RechartsScatter
                  name="Clients"
                  data={clientScatterData}
                  shape={(props: any) => {
                    const { cx, cy, payload } = props;
                    return (
                      <g>
                        <circle
                          cx={cx}
                          cy={cy}
                          r={Math.sqrt(payload.visits) * 2}
                          fill={payload.type === "Weekend" ? "#f97316" : "#3b82f6"}
                          fillOpacity={0.7}
                          stroke={payload.type === "Weekend" ? "#ea580c" : "#2563eb"}
                          strokeWidth={2}
                        />
                        <text
                          x={cx}
                          y={cy}
                          textAnchor="middle"
                          dominantBaseline="middle"
                          fontSize={9}
                          fontWeight="bold"
                          fill="white"
                        >
                          {payload.name.charAt(0)}
                        </text>
                      </g>
                    );
                  }}
                />
              </ScatterChart>
            </ResponsiveContainer>
          </div>
          {/* Legend */}
          <div className="flex justify-center gap-8">
            <div className="flex items-center gap-2">
              <div className="w-4 h-4 rounded-full bg-blue-500" />
              <span className="text-sm">↓ Weekday-oriented</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-4 h-4 rounded-full bg-orange-500" />
              <span className="text-sm">↑ Weekend-oriented</span>
            </div>
            <div className="text-sm text-muted-foreground">
              Size = total visits
            </div>
          </div>
        </div>
      )
    },
    {
      id: "day-structure-map",
      title: "Day Structure Map",
      subtitle: "Days projected into SVD space showing structural similarity",
      icon: <Layers className="h-5 w-5" />,
      component: (
        <div className="space-y-4">
          <div className="h-80">
            <ResponsiveContainer width="100%" height="100%">
              <ScatterChart margin={{ top: 20, right: 20, bottom: 40, left: 20 }}>
                <XAxis
                  type="number"
                  dataKey="x"
                  name="Component 1"
                  axisLine={false}
                  tickLine={false}
                  label={{ value: '→ Pattern strength', position: 'bottom', fontSize: 11 }}
                />
                <YAxis
                  type="number"
                  dataKey="y"
                  name="Component 2"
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
                  labelFormatter={(_, payload) => payload[0]?.payload?.name || ''}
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
                          x={cx - 20}
                          y={cy - 15}
                          width={40}
                          height={30}
                          rx={6}
                          fill={isWeekend ? "#f97316" : "#10b981"}
                          fillOpacity={0.8}
                          stroke={isWeekend ? "#ea580c" : "#059669"}
                          strokeWidth={2}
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
      id: "client-ranking",
      title: "Client Visit Ranking",
      subtitle: "Top clients by total attendance",
      icon: <BarChart3 className="h-5 w-5" />,
      component: (
        <div className="h-80">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart
              data={clientVisits.slice(0, 12)}
              layout="vertical"
              margin={{ left: 80, right: 20 }}
            >
              <XAxis type="number" axisLine={false} tickLine={false} />
              <YAxis
                type="category"
                dataKey="name"
                axisLine={false}
                tickLine={false}
                width={75}
                tick={{ fontSize: 11 }}
              />
              <Tooltip
                contentStyle={{
                  backgroundColor: 'var(--background)',
                  border: '1px solid var(--border)',
                  borderRadius: '8px',
                }}
                formatter={(value: number) => [`${value} visits`, 'Total']}
              />
              <Bar dataKey="visits" radius={[0, 4, 4, 0]}>
                {clientVisits.slice(0, 12).map((_, index) => (
                  <Cell
                    key={`cell-${index}`}
                    fill={index < 3 ? '#f59e0b' : '#3b82f6'}
                    fillOpacity={1 - index * 0.06}
                  />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
      )
    },
    {
      id: "day-radar",
      title: "Weekly Activity Radar",
      subtitle: "Relative activity level across days of the week",
      icon: <PieChart className="h-5 w-5" />,
      component: (
        <div className="h-80">
          <ResponsiveContainer width="100%" height="100%">
            <RadarChart cx="50%" cy="50%" outerRadius="75%" data={radarData}>
              <PolarGrid strokeDasharray="3 3" />
              <PolarAngleAxis dataKey="day" tick={{ fontSize: 11 }} />
              <PolarRadiusAxis angle={30} domain={[0, 100]} tick={{ fontSize: 9 }} />
              <Radar
                name="Activity"
                dataKey="value"
                stroke="#3b82f6"
                fill="#3b82f6"
                fillOpacity={0.5}
                strokeWidth={2}
              />
              <Tooltip
                contentStyle={{
                  backgroundColor: 'var(--background)',
                  border: '1px solid var(--border)',
                  borderRadius: '8px',
                }}
                formatter={(value: number) => [`${value.toFixed(0)}%`, 'Activity Level']}
                labelFormatter={(_, payload) => payload[0]?.payload?.fullDay || ''}
              />
            </RadarChart>
          </ResponsiveContainer>
        </div>
      )
    },
    {
      id: "variance-curve",
      title: "SVD Variance Curve",
      subtitle: "Cumulative variance explained by singular values",
      icon: <TrendingUp className="h-5 w-5" />,
      component: (
        <div className="space-y-4">
          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={varianceData} margin={{ top: 10, right: 30, bottom: 30, left: 10 }}>
                <defs>
                  <linearGradient id="colorCumulative" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.4} />
                    <stop offset="95%" stopColor="#3b82f6" stopOpacity={0} />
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
                  stroke="#3b82f6"
                  strokeWidth={2}
                  fill="url(#colorCumulative)"
                />
                <Line
                  type="monotone"
                  dataKey="individual"
                  stroke="#10b981"
                  strokeWidth={2}
                  dot={{ fill: '#10b981', r: 4 }}
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
          <div className="flex justify-center gap-8">
            <div className="flex items-center gap-2">
              <div className="w-4 h-1 bg-blue-500 rounded" />
              <span className="text-sm">Cumulative variance</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-4 h-1 bg-emerald-500 rounded" />
              <span className="text-sm">Individual contribution</span>
            </div>
          </div>
        </div>
      )
    },
    {
      id: "visit-distribution",
      title: "Visit Frequency Distribution",
      subtitle: "Number of clients by visit count ranges",
      icon: <BarChart3 className="h-5 w-5" />,
      component: (
        <div className="h-80">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={visitBuckets} margin={{ bottom: 30 }}>
              <XAxis
                dataKey="name"
                axisLine={false}
                tickLine={false}
                label={{ value: 'Visit range', position: 'bottom', fontSize: 11 }}
              />
              <YAxis
                axisLine={false}
                tickLine={false}
                label={{ value: 'Clients', angle: -90, position: 'insideLeft', fontSize: 11 }}
              />
              <Tooltip
                contentStyle={{
                  backgroundColor: 'var(--background)',
                  border: '1px solid var(--border)',
                  borderRadius: '8px',
                }}
                formatter={(value: number) => [`${value} clients`, 'Count']}
              />
              <Bar dataKey="count" radius={[4, 4, 0, 0]}>
                {visitBuckets.map((_, index) => (
                  <Cell
                    key={`cell-${index}`}
                    fill={['#60a5fa', '#3b82f6', '#2563eb', '#1d4ed8', '#1e40af'][index]}
                  />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
      )
    }
  ];

  const nextSlide = () => setCurrentSlide((prev) => (prev + 1) % slides.length);
  const prevSlide = () => setCurrentSlide((prev) => (prev - 1 + slides.length) % slides.length);

  return (
    <div className="space-y-6">
      {/* Carousel Container */}
      <div className="relative">
        <div className="glass-card p-6 rounded-xl border overflow-hidden">
          {/* Title */}
          <div className="flex items-center gap-3 mb-4">
            <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center">
              {slides[currentSlide].icon}
            </div>
            <div>
              <h3 className="font-bold text-lg">{slides[currentSlide].title}</h3>
              <p className="text-sm text-muted-foreground">{slides[currentSlide].subtitle}</p>
            </div>
          </div>

          {/* Visualization */}
          <div className="min-h-[350px]">
            {slides[currentSlide].component}
          </div>
        </div>

        {/* Navigation Arrows */}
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

      {/* Slide Indicators */}
      <div className="flex justify-center gap-2">
        {slides.map((slide, idx) => (
          <button
            key={slide.id}
            onClick={() => setCurrentSlide(idx)}
            className={cn(
              "flex items-center gap-2 px-3 py-2 rounded-lg transition-all",
              idx === currentSlide
                ? "bg-primary/10 border-2 border-primary"
                : "bg-muted/50 border-2 border-transparent hover:bg-muted"
            )}
          >
            {slide.icon}
            <span className={cn(
              "text-xs font-medium hidden sm:inline",
              idx === currentSlide ? "text-primary" : "text-muted-foreground"
            )}>
              {slide.title.split(' ')[0]}
            </span>
          </button>
        ))}
      </div>
    </div>
  );
}
