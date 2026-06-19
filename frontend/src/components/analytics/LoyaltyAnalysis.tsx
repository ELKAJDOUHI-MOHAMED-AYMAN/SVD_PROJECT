import { cn } from "@/lib/utils";
import { Badge } from "@/components/ui/badge";
import {
  Trophy, Star, Medal, TrendingUp, Users, Heart,
  Crown, Award, Sparkles
} from "lucide-react";
import {
  BarChart, Bar, ResponsiveContainer, XAxis, YAxis, Tooltip, Cell,
  PieChart, Pie, LineChart, Line, Area, AreaChart,
  RadialBarChart, RadialBar, Legend
} from "recharts";

interface LoyaltyClient {
  client: string;
  visites: number;
  categorie: string;
  emoji: string;
  loyaltyScore?: number;
  trend?: "up" | "down" | "stable";
  avgVisitsPerDay?: number;
}

interface LoyaltyAnalysisProps {
  clients: LoyaltyClient[];
  totalVisits: number;
  title?: string;
}

const categoryConfig = {
  "Fidèle": {
    color: "#10b981",
    bgColor: "bg-emerald-500/10",
    borderColor: "border-emerald-500/30",
    textColor: "text-emerald-500",
    icon: Crown,
    label: "Loyal"
  },
  "Régulier": {
    color: "#3b82f6",
    bgColor: "bg-blue-500/10",
    borderColor: "border-blue-500/30",
    textColor: "text-blue-500",
    icon: Star,
    label: "Regular"
  },
  "Occasionnel": {
    color: "#f59e0b",
    bgColor: "bg-amber-500/10",
    borderColor: "border-amber-500/30",
    textColor: "text-amber-500",
    icon: Users,
    label: "Occasional"
  },
  "Rare": {
    color: "#6b7280",
    bgColor: "bg-gray-500/10",
    borderColor: "border-gray-500/30",
    textColor: "text-gray-500",
    icon: Users,
    label: "Rare"
  },
};

// Helper to determine if a category represents a loyal customer
function isLoyalCategory(categorie: string): boolean {
  const loyalKeywords = ["fidèle", "fidele", "loyal", "vip", "regular", "régulier"];
  return loyalKeywords.some(keyword => categorie?.toLowerCase().includes(keyword));
}

// Helper to determine if a category represents an occasional customer
function isOccasionalCategory(categorie: string): boolean {
  const occasionalKeywords = ["occasionnel", "occasional", "rare", "nouveau", "new"];
  return occasionalKeywords.some(keyword => categorie?.toLowerCase().includes(keyword));
}

// Get the appropriate config for a category
function getCategoryConfig(categorie: string) {
  // Try exact match first
  if (categoryConfig[categorie as keyof typeof categoryConfig]) {
    return categoryConfig[categorie as keyof typeof categoryConfig];
  }
  // Try partial match
  if (isLoyalCategory(categorie)) {
    return categoryConfig["Fidèle"];
  }
  if (isOccasionalCategory(categorie)) {
    return categoryConfig["Occasionnel"];
  }
  return categoryConfig["Rare"];
}

export function LoyaltyAnalysis({ clients, totalVisits, title = "Customer Loyalty Analysis" }: LoyaltyAnalysisProps) {
  // Calculate statistics
  const sortedClients = [...clients].sort((a, b) => b.visites - a.visites);

  const categoryStats = Object.entries(
    clients.reduce((acc, c) => {
      acc[c.categorie] = (acc[c.categorie] || 0) + 1;
      return acc;
    }, {} as Record<string, number>)
  ).map(([name, value]) => ({
    name,
    value,
    percentage: ((value / clients.length) * 100).toFixed(1),
    color: categoryConfig[name as keyof typeof categoryConfig]?.color || "#6b7280"
  }));

  // Visits distribution histogram data
  const maxVisits = Math.max(...clients.map(c => c.visites));
  const bucketSize = Math.max(1, Math.ceil(maxVisits / 5));
  const histogram = Array.from({ length: 5 }, (_, i) => {
    const min = i * bucketSize;
    const max = (i + 1) * bucketSize;
    const count = clients.filter(c => c.visites >= min && c.visites < max).length;
    return {
      range: `${min}-${max - 1}`,
      count,
      percentage: ((count / clients.length) * 100).toFixed(0)
    };
  });

  // Loyalty score distribution for radial chart
  const loyaltyDistribution = [
    { name: "Loyal (80%+)", value: clients.filter(c => (c.visites / (totalVisits / clients.length)) * 100 >= 80).length, fill: "#10b981" },
    {
      name: "Regular (50-80%)", value: clients.filter(c => {
        const score = (c.visites / (totalVisits / clients.length)) * 100;
        return score >= 50 && score < 80;
      }).length, fill: "#3b82f6"
    },
    { name: "Occasional (<50%)", value: clients.filter(c => (c.visites / (totalVisits / clients.length)) * 100 < 50).length, fill: "#f59e0b" },
  ];

  // Top performers with cumulative visits
  const topPerformers = sortedClients.slice(0, 5);
  let cumulative = 0;
  const cumulativeData = topPerformers.map(c => {
    cumulative += c.visites;
    return {
      name: c.client,
      visits: c.visites,
      cumulative,
      percentage: ((cumulative / totalVisits) * 100).toFixed(1)
    };
  });

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center gap-3 mb-2">
        <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-amber-500/20 to-amber-600/20 flex items-center justify-center">
          <Trophy className="h-6 w-6 text-amber-500" />
        </div>
        <div>
          <h3 className="text-xl font-bold">{title}</h3>
          <p className="text-sm text-muted-foreground">
            {clients.length} customers analyzed • {totalVisits.toLocaleString()} total visits
          </p>
        </div>
      </div>

      {/* Category Distribution Pie Chart */}
      <div className="grid lg:grid-cols-2 gap-6">
        <div className="p-5 rounded-2xl bg-gradient-to-br from-background to-muted/30 border border-border/50">
          <div className="text-xs font-bold uppercase tracking-wider text-muted-foreground mb-4">
            📊 Customer Segmentation
          </div>
          <div className="flex items-center gap-6">
            <div className="w-40 h-40">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={categoryStats}
                    cx="50%"
                    cy="50%"
                    innerRadius={40}
                    outerRadius={65}
                    paddingAngle={3}
                    dataKey="value"
                  >
                    {categoryStats.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip
                    contentStyle={{
                      backgroundColor: 'var(--background)',
                      border: '1px solid var(--border)',
                      borderRadius: '8px',
                    }}
                    formatter={(value: number, name: string) => [`${value} clients (${((value / clients.length) * 100).toFixed(0)}%)`, categoryConfig[name as keyof typeof categoryConfig]?.label || name]}
                  />
                </PieChart>
              </ResponsiveContainer>
            </div>
            <div className="flex-1 space-y-2">
              {categoryStats.map((cat) => {
                const config = categoryConfig[cat.name as keyof typeof categoryConfig];
                const Icon = config?.icon || Users;
                return (
                  <div key={cat.name} className={cn(
                    "flex items-center justify-between p-2 rounded-lg",
                    config?.bgColor, config?.borderColor, "border"
                  )}>
                    <div className="flex items-center gap-2">
                      <Icon className={cn("h-4 w-4", config?.textColor)} />
                      <span className="text-sm font-medium">{config?.label || cat.name}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="text-lg font-bold">{cat.value}</span>
                      <span className="text-xs text-muted-foreground">({cat.percentage}%)</span>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* Visits Histogram */}
        <div className="p-5 rounded-2xl bg-gradient-to-br from-background to-muted/30 border border-border/50">
          <div className="text-xs font-bold uppercase tracking-wider text-muted-foreground mb-4">
            📈 Visits Distribution Histogram
          </div>
          <div className="h-40">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={histogram} margin={{ top: 10, right: 10, bottom: 20, left: 10 }}>
                <XAxis
                  dataKey="range"
                  axisLine={false}
                  tickLine={false}
                  tick={{ fontSize: 10, fill: 'var(--muted-foreground)' }}
                  label={{ value: 'Visits Range', position: 'bottom', fontSize: 10, fill: 'var(--muted-foreground)' }}
                />
                <YAxis
                  axisLine={false}
                  tickLine={false}
                  tick={{ fontSize: 10, fill: 'var(--muted-foreground)' }}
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
                  {histogram.map((_, index) => (
                    <Cell
                      key={`cell-${index}`}
                      fill={`hsl(${200 + index * 20}, 70%, 50%)`}
                    />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
          <p className="text-xs text-muted-foreground text-center mt-2">
            Distribution of customers by number of visits
          </p>
        </div>
      </div>

      {/* Top Performers with Cumulative Impact */}
      <div className="p-5 rounded-2xl bg-gradient-to-br from-amber-500/5 to-amber-600/5 border border-amber-500/20">
        <div className="flex items-center gap-2 mb-4">
          <Medal className="h-5 w-5 text-amber-500" />
          <span className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
            Top 5 Customers & Cumulative Impact
          </span>
        </div>

        <div className="grid lg:grid-cols-2 gap-6">
          {/* Top 5 Cards */}
          <div className="space-y-2">
            {topPerformers.map((client, idx) => (
              <div
                key={client.client}
                className="flex items-center gap-3 p-3 rounded-xl bg-background/60 border border-border/50"
              >
                <div className={cn(
                  "w-10 h-10 rounded-full flex items-center justify-center text-white font-bold",
                  idx === 0 ? "bg-gradient-to-br from-amber-400 to-amber-600" :
                    idx === 1 ? "bg-gradient-to-br from-gray-300 to-gray-500" :
                      idx === 2 ? "bg-gradient-to-br from-orange-400 to-orange-600" :
                        "bg-gradient-to-br from-blue-400 to-blue-600"
                )}>
                  {idx + 1}
                </div>
                <div className="flex-1">
                  <div className="flex items-center gap-2">
                    <span className="font-semibold">{client.client}</span>
                    {idx === 0 && <Crown className="h-4 w-4 text-amber-500" />}
                    {idx === 1 && <Award className="h-4 w-4 text-gray-400" />}
                    {idx === 2 && <Medal className="h-4 w-4 text-orange-500" />}
                  </div>
                  <div className="text-xs text-muted-foreground">
                    {client.emoji} {client.categorie}
                  </div>
                </div>
                <div className="text-right">
                  <div className="text-xl font-bold">{client.visites}</div>
                  <div className="text-xs text-muted-foreground">
                    {((client.visites / totalVisits) * 100).toFixed(1)}% of total
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* Cumulative Impact Chart */}
          <div>
            <div className="text-xs text-muted-foreground mb-2">Cumulative Visits Impact</div>
            <div className="h-48">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={cumulativeData} margin={{ top: 10, right: 10, bottom: 20, left: 10 }}>
                  <defs>
                    <linearGradient id="cumulativeGradient" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#f59e0b" stopOpacity={0.4} />
                      <stop offset="95%" stopColor="#f59e0b" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <XAxis
                    dataKey="name"
                    axisLine={false}
                    tickLine={false}
                    tick={{ fontSize: 9, fill: 'var(--muted-foreground)' }}
                  />
                  <YAxis
                    axisLine={false}
                    tickLine={false}
                    tick={{ fontSize: 10, fill: 'var(--muted-foreground)' }}
                  />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: 'var(--background)',
                      border: '1px solid var(--border)',
                      borderRadius: '8px',
                    }}
                    formatter={(value: number, name: string) => [
                      name === 'cumulative' ? `${value} total (${((value / totalVisits) * 100).toFixed(0)}%)` : `${value} visits`,
                      name === 'cumulative' ? 'Cumulative' : 'Individual'
                    ]}
                  />
                  <Area
                    type="monotone"
                    dataKey="cumulative"
                    stroke="#f59e0b"
                    strokeWidth={2}
                    fill="url(#cumulativeGradient)"
                  />
                  <Line
                    type="monotone"
                    dataKey="visits"
                    stroke="#10b981"
                    strokeWidth={2}
                    dot={{ fill: '#10b981', strokeWidth: 0, r: 4 }}
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>
            <p className="text-xs text-center text-muted-foreground mt-2">
              Top 5 customers represent <span className="font-bold text-amber-500">
                {cumulativeData[cumulativeData.length - 1]?.percentage || 0}%
              </span> of total visits
            </p>
          </div>
        </div>
      </div>

      {/* All Clients Grid with Loyalty Scores */}
      <div className="p-5 rounded-2xl bg-gradient-to-br from-background to-muted/30 border border-border/50">
        <div className="flex items-center gap-2 mb-4">
          <Sparkles className="h-5 w-5 text-primary" />
          <span className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
            Complete Customer Roster ({clients.length} customers)
          </span>
        </div>
        <div className="grid sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-2">
          {sortedClients.map((client, idx) => {
            const config = categoryConfig[client.categorie as keyof typeof categoryConfig];
            const loyaltyScore = Math.min(100, Math.round((client.visites / (totalVisits / clients.length)) * 100));

            return (
              <div
                key={client.client}
                className={cn(
                  "flex items-center gap-2 p-2 rounded-lg border transition-all hover:shadow-md",
                  config?.bgColor, config?.borderColor
                )}
              >
                <div className={cn(
                  "w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold text-white shrink-0",
                  idx < 3 ? "bg-gradient-to-br from-amber-400 to-amber-600" :
                    config?.textColor?.replace("text-", "bg-") || "bg-gray-500"
                )}>
                  {client.client.charAt(0)}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="font-medium text-sm truncate">{client.client}</div>
                  <div className="flex items-center gap-1">
                    <span className="text-xs text-muted-foreground">{client.visites} visits</span>
                  </div>
                </div>
                <div className={cn(
                  "text-xs font-bold px-2 py-0.5 rounded-full shrink-0",
                  loyaltyScore >= 80 ? "bg-emerald-500/20 text-emerald-500" :
                    loyaltyScore >= 50 ? "bg-blue-500/20 text-blue-500" :
                      "bg-muted text-muted-foreground"
                )}>
                  {loyaltyScore}%
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Insight Box */}
      <div className="p-4 rounded-xl bg-gradient-to-r from-primary/10 to-primary/5 border border-primary/20">
        <div className="flex items-start gap-3">
          <Heart className="h-5 w-5 text-primary mt-0.5" />
          <div>
            <div className="font-semibold mb-1">💡 Loyalty Insight</div>
            <p className="text-sm text-muted-foreground">
              {(() => {
                // Count loyal customers using helper function OR high visit count
                const loyalCount = sortedClients.filter(c =>
                  isLoyalCategory(c.categorie) || c.visites >= Math.max(5, (totalVisits / clients.length) * 1.5)
                ).length;

                // Calculate their total visits
                const loyalVisits = sortedClients
                  .filter(c => isLoyalCategory(c.categorie) || c.visites >= Math.max(5, (totalVisits / clients.length) * 1.5))
                  .reduce((sum, c) => sum + c.visites, 0);

                // Count occasional customers
                const occasionalCount = sortedClients.filter(c =>
                  isOccasionalCategory(c.categorie) || (!isLoyalCategory(c.categorie) && c.visites < (totalVisits / clients.length) * 0.5)
                ).length;

                const loyalPercent = totalVisits > 0 ? ((loyalVisits / totalVisits) * 100).toFixed(0) : "0";

                return (
                  <>
                    <span className="font-bold text-emerald-500">{loyalCount}</span> loyal customers generate{" "}
                    <span className="font-bold text-primary">{loyalPercent}%</span>{" "}
                    of your total visits. Focus on retaining these VIP customers while converting{" "}
                    <span className="font-bold">{occasionalCount}</span> occasional visitors into regulars.
                  </>
                );
              })()}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
