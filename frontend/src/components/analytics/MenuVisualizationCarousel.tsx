import { useState } from "react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import {
  ChevronLeft, ChevronRight, Grid3X3, Users,
  UtensilsCrossed, TrendingUp, Layers, Star
} from "lucide-react";
import {
  BarChart, Bar, ResponsiveContainer, XAxis, YAxis, Tooltip, Cell,
  ScatterChart, Scatter as RechartsScatter, ZAxis,
  RadarChart, Radar, PolarGrid, PolarAngleAxis, PolarRadiusAxis,
  PieChart, Pie, AreaChart, Area, LineChart, Line,
} from "recharts";
import { HeatmapChart } from "./HeatmapChart";

interface VisualizationSlide {
  id: string;
  title: string;
  subtitle: string;
  icon: React.ReactNode;
  component: React.ReactNode;
}

interface MenuVisualizationCarouselProps {
  data: number[][];
  rowLabels: string[];  // dishes
  colLabels: string[];  // clients
  U: number[][];
  V: number[][];
  singularValues: number[];
  profilsClients: { client: string; profil: string; emoji: string; plats_preferes: string[] }[];
}

const profileColors: { [key: string]: string } = {
  "Carnivore": "#ef4444",
  "Healthy": "#22c55e",
  "Gourmand": "#ec4899",
  "Pizza Lover": "#eab308",
  "Traditionnel": "#f97316",
  "Classique": "#6b7280",
  "Classic": "#6b7280" // Fallback
};

export function MenuVisualizationCarousel({
  data,
  rowLabels,
  colLabels,
  U,
  V,
  singularValues,
  profilsClients
}: MenuVisualizationCarouselProps) {
  const [currentSlide, setCurrentSlide] = useState(0);

  // Dish popularity ranking
  const dishPopularity = rowLabels.map((dish, idx) => ({
    name: dish.length > 15 ? dish.substring(0, 15) + "..." : dish,
    fullName: dish,
    orders: data[idx]?.reduce((a, b) => a + b, 0) || 0
  })).sort((a, b) => b.orders - a.orders);

  // Client order totals
  const clientOrders = colLabels.map((client, idx) => ({
    name: client,
    orders: data.reduce((sum, row) => sum + (row[idx] || 0), 0)
  })).sort((a, b) => b.orders - a.orders);

  // Profile distribution
  const profileDist = profilsClients.reduce((acc, p) => {
    const profil = p.profil || "Classique";
    acc[profil] = (acc[profil] || 0) + 1;
    return acc;
  }, {} as { [key: string]: number });

  const profileChartData = Object.entries(profileDist).map(([name, value]) => ({
    name,
    value,
    fill: profileColors[name] || "#6b7280"
  }));

  // Dish scatter (SVD space)
  const dishScatterData = rowLabels.map((dish, idx) => ({
    name: dish,
    x: U[idx]?.[0] || 0,
    y: U[idx]?.[1] || 0,
    orders: data[idx]?.reduce((a, b) => a + b, 0) || 0
  }));

  // Client scatter
  const clientScatterData = colLabels.map((client, idx) => ({
    name: client,
    x: V[idx]?.[0] || 0,
    y: V[idx]?.[1] || 0,
    orders: data.reduce((sum, row) => sum + (row[idx] || 0), 0),
    profil: profilsClients.find(p => p.client === client)?.profil || "Classique"
  }));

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

  // Cross-order analysis (which profiles order which dishes most)
  const profileDishMatrix = Object.keys(profileColors).slice(0, 5).map(profile => {
    const profileClients = profilsClients.filter(p => p.profil === profile).map(p => p.client);
    const dishOrders = rowLabels.slice(0, 5).map(dish => {
      const dishIdx = rowLabels.indexOf(dish);
      return profileClients.reduce((sum, client) => {
        const clientIdx = colLabels.indexOf(client);
        return sum + (data[dishIdx]?.[clientIdx] || 0);
      }, 0);
    });
    return { profile, dishes: dishOrders };
  });

  // Order frequency distribution
  const orderFrequency = [0, 0, 0, 0, 0]; // 0, 1-2, 3-5, 6-10, 10+
  data.forEach(row => {
    row.forEach(val => {
      if (val === 0) orderFrequency[0]++;
      else if (val <= 2) orderFrequency[1]++;
      else if (val <= 5) orderFrequency[2]++;
      else if (val <= 10) orderFrequency[3]++;
      else orderFrequency[4]++;
    });
  });
  const freqData = [
    { name: "0", value: orderFrequency[0], label: "Never ordered" },
    { name: "1-2", value: orderFrequency[1], label: "Tried" },
    { name: "3-5", value: orderFrequency[2], label: "Regular" },
    { name: "6-10", value: orderFrequency[3], label: "Favorite" },
    { name: "10+", value: orderFrequency[4], label: "Super fan" }
  ];

  const slides: VisualizationSlide[] = [
    {
      id: "heatmap",
      title: "Order Matrix",
      subtitle: "Dishes × Clients heatmap",
      icon: <Grid3X3 className="h-5 w-5" />,
      component: (
        <HeatmapChart
          data={data}
          rowLabels={rowLabels}
          colLabels={colLabels}
          title=""
          colorScheme="orange"
        />
      )
    },
    {
      id: "dish-ranking",
      title: "Dish Popularity",
      subtitle: "Most ordered dishes",
      icon: <UtensilsCrossed className="h-5 w-5" />,
      component: (
        <div className="h-80">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={dishPopularity.slice(0, 10)} layout="vertical" margin={{ left: 100 }}>
              <XAxis type="number" axisLine={false} tickLine={false} />
              <YAxis type="category" dataKey="name" axisLine={false} tickLine={false} width={100} tick={{ fontSize: 11 }} />
              <Tooltip
                contentStyle={{
                  backgroundColor: 'var(--background)',
                  border: '1px solid var(--border)',
                  borderRadius: '8px',
                }}
                formatter={(value: number) => [`${value} orders`, 'Total']}
              />
              <Bar dataKey="orders" radius={[0, 4, 4, 0]}>
                {dishPopularity.slice(0, 10).map((_, index) => (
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
      id: "client-ranking",
      title: "Top Customers",
      subtitle: "Most active clients",
      icon: <Users className="h-5 w-5" />,
      component: (
        <div className="h-80">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={clientOrders.slice(0, 10)}>
              <XAxis dataKey="name" axisLine={false} tickLine={false} angle={-45} textAnchor="end" height={80} tick={{ fontSize: 10 }} />
              <YAxis axisLine={false} tickLine={false} />
              <Tooltip
                contentStyle={{
                  backgroundColor: 'var(--background)',
                  border: '1px solid var(--border)',
                  borderRadius: '8px',
                }}
              />
              <Bar dataKey="orders" fill="#8b5cf6" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      )
    },
    {
      id: "profile-dist",
      title: "Taste Profiles",
      subtitle: "Client profile distribution",
      icon: <Star className="h-5 w-5" />,
      component: (
        <div className="flex flex-col lg:flex-row items-center gap-6">
          <div className="h-64 w-full lg:w-1/2">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={profileChartData}
                  dataKey="value"
                  nameKey="name"
                  cx="50%"
                  cy="50%"
                  outerRadius={80}
                  label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                  labelLine={false}
                >
                  {profileChartData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.fill} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </div>
          <div className="space-y-2 w-full lg:w-1/2">
            {profileChartData.map(p => (
              <div key={p.name} className="flex items-center gap-3 p-2 rounded-lg bg-muted/50">
                <div className="w-4 h-4 rounded" style={{ backgroundColor: p.fill }} />
                <span className="font-medium flex-1">{p.name}</span>
                <span className="font-bold">{p.value} clients</span>
              </div>
            ))}
          </div>
        </div>
      )
    },
    {
      id: "dish-space",
      title: "Dish Taste Map",
      subtitle: "Dishes in SVD latent space",
      icon: <Layers className="h-5 w-5" />,
      component: (
        <div className="space-y-4">
          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <ScatterChart margin={{ top: 20, right: 20, bottom: 40, left: 20 }}>
                <XAxis
                  type="number"
                  dataKey="x"
                  axisLine={false}
                  tickLine={false}
                  label={{ value: '← Healthy | Gourmand →', position: 'bottom', fontSize: 11 }}
                />
                <YAxis
                  type="number"
                  dataKey="y"
                  axisLine={false}
                  tickLine={false}
                />
                <ZAxis type="number" dataKey="orders" range={[50, 400]} />
                <Tooltip
                  cursor={{ strokeDasharray: '3 3' }}
                  contentStyle={{
                    backgroundColor: 'var(--background)',
                    border: '1px solid var(--border)',
                    borderRadius: '8px',
                  }}
                  formatter={(value: any, name: string, props: any) => {
                    if (name === 'x') return [`${props.payload.name}`, 'Dish'];
                    return [value, name];
                  }}
                />
                <RechartsScatter
                  name="Dishes"
                  data={dishScatterData}
                  shape={(props: any) => {
                    const { cx, cy, payload } = props;
                    return (
                      <g>
                        <circle
                          cx={cx}
                          cy={cy}
                          r={Math.sqrt(payload.orders) * 2 + 8}
                          fill="#f97316"
                          fillOpacity={0.7}
                        />
                        <text
                          x={cx}
                          y={cy}
                          textAnchor="middle"
                          dominantBaseline="middle"
                          fontSize={8}
                          fontWeight="bold"
                          fill="white"
                        >
                          {payload.name.substring(0, 6)}
                        </text>
                      </g>
                    );
                  }}
                />
              </ScatterChart>
            </ResponsiveContainer>
          </div>
        </div>
      )
    },
    {
      id: "client-space",
      title: "Client Taste Map",
      subtitle: "Clients in SVD latent space",
      icon: <Users className="h-5 w-5" />,
      component: (
        <div className="space-y-4">
          <div className="h-72">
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
                <ZAxis type="number" dataKey="orders" range={[50, 300]} />
                <Tooltip
                  cursor={{ strokeDasharray: '3 3' }}
                  contentStyle={{
                    backgroundColor: 'var(--background)',
                    border: '1px solid var(--border)',
                    borderRadius: '8px',
                  }}
                />
                <RechartsScatter
                  name="Clients"
                  data={clientScatterData}
                  shape={(props: any) => {
                    const { cx, cy, payload } = props;
                    const color = profileColors[payload.profil] || "#6b7280";
                    return (
                      <g>
                        <circle
                          cx={cx}
                          cy={cy}
                          r={Math.sqrt(payload.orders) * 1.5 + 12}
                          fill={color}
                          fillOpacity={0.8}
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
                          {payload.name.substring(0, 5)}
                        </text>
                      </g>
                    );
                  }}
                />
              </ScatterChart>
            </ResponsiveContainer>
          </div>
          <div className="flex justify-center gap-4 flex-wrap">
            {/* Only show profiles that are actually present in the data */}
            {Object.entries(profileDist).map(([name]) => (
              <div key={name} className="flex items-center gap-2">
                <div className="w-3 h-3 rounded-full" style={{ backgroundColor: profileColors[name] || '#6b7280' }} />
                <span className="text-xs">{name}</span>
              </div>
            ))}
          </div>
        </div>
      )
    },
    {
      id: "order-freq",
      title: "Order Frequency",
      subtitle: "Distribution of order counts",
      icon: <TrendingUp className="h-5 w-5" />,
      component: (
        <div className="space-y-4">
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={freqData}>
                <XAxis dataKey="name" axisLine={false} tickLine={false} />
                <YAxis axisLine={false} tickLine={false} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: 'var(--background)',
                    border: '1px solid var(--border)',
                    borderRadius: '8px',
                  }}
                  formatter={(value: number, name: string, props: any) => [
                    `${value} combinations`,
                    props.payload.label
                  ]}
                />
                <Bar dataKey="value" radius={[4, 4, 0, 0]}>
                  {freqData.map((_, index) => (
                    <Cell
                      key={`cell-${index}`}
                      fill={['#6b7280', '#3b82f6', '#22c55e', '#f59e0b', '#ef4444'][index]}
                    />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
          <div className="flex justify-center gap-6 flex-wrap">
            {freqData.map((f, idx) => (
              <div key={f.name} className="text-center">
                <div className="font-bold">{f.value}</div>
                <div className="text-xs text-muted-foreground">{f.label}</div>
              </div>
            ))}
          </div>
        </div>
      )
    },
    {
      id: "variance",
      title: "SVD Variance",
      subtitle: "Cumulative variance explained",
      icon: <TrendingUp className="h-5 w-5" />,
      component: (
        <div className="space-y-4">
          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={varianceData} margin={{ top: 10, right: 30, bottom: 30, left: 10 }}>
                <defs>
                  <linearGradient id="colorCumulative3" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#f97316" stopOpacity={0.4} />
                    <stop offset="95%" stopColor="#f97316" stopOpacity={0} />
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
                  stroke="#f97316"
                  strokeWidth={2}
                  fill="url(#colorCumulative3)"
                />
                <Line
                  type="monotone"
                  dataKey="individual"
                  stroke="#a855f7"
                  strokeWidth={2}
                  dot={{ fill: '#a855f7', r: 4 }}
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
          <div className="flex justify-center gap-8">
            <div className="flex items-center gap-2">
              <div className="w-4 h-1 bg-orange-500 rounded" />
              <span className="text-sm">Cumulative</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-4 h-1 bg-purple-500 rounded" />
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
            <div className="w-10 h-10 rounded-lg bg-accent/10 flex items-center justify-center">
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
                ? "bg-accent/10 border-2 border-accent"
                : "bg-muted/50 border-2 border-transparent hover:bg-muted"
            )}
          >
            {slide.icon}
            <span className={cn(
              "text-xs font-medium hidden sm:inline",
              idx === currentSlide ? "text-accent" : "text-muted-foreground"
            )}>
              {slide.title.split(' ')[0]}
            </span>
          </button>
        ))}
      </div>
    </div>
  );
}
