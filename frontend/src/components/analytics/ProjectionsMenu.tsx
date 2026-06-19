import { cn } from "@/lib/utils";
import { Badge } from "@/components/ui/badge";
import { useState } from "react";
import {
  Target, UtensilsCrossed, Users, Sparkles,
  ChefHat, Star, Heart, ChevronDown, ChevronUp
} from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  ResponsiveContainer, Tooltip,
  BarChart, Bar, XAxis, YAxis, Cell,
  RadarChart, Radar, PolarGrid, PolarAngleAxis,
} from "recharts";

interface ClientProfile {
  client: string;
  profil: string;
  emoji: string;
  plats_preferes: string[];
}

interface ProjectionsMenuProps {
  originalMatrix: number[][];
  reconstructedMatrix: number[][];
  rowLabels: string[];  // plats
  colLabels: string[];  // clients
  U: number[][];
  V: number[][];
  singularValues: number[];
  selectedK: number;
  varianceExplained: number;
  profilsClients: ClientProfile[];
}

// Profile colors from backend categories
const profileColors: { [key: string]: { color: string; emoji: string } } = {
  "Carnivore": { color: "#ef4444", emoji: "🥩" },
  "Healthy": { color: "#22c55e", emoji: "🥗" },
  "Gourmand": { color: "#ec4899", emoji: "🍰" },
  "Pizza Lover": { color: "#eab308", emoji: "🍕" },
  "Traditionnel": { color: "#f97316", emoji: "🍲" },
  "Classique": { color: "#6b7280", emoji: "🍽️" },
  "Classic": { color: "#6b7280", emoji: "🍽️" },
};

// All taste categories for radar
const tasteCategories = ["Traditionnel", "Healthy", "Gourmand", "Carnivore", "Pizza Lover"];

export function ProjectionsMenu({
  originalMatrix,
  reconstructedMatrix,
  rowLabels,
  colLabels,
  U,
  V,
  singularValues,
  selectedK,
  varianceExplained,
  profilsClients
}: ProjectionsMenuProps) {
  const [showAllClients1, setShowAllClients1] = useState(false);
  const [showAllClients2, setShowAllClients2] = useState(false);
  const [showAllDishes, setShowAllDishes] = useState(false);

  // Build recommendations for ALL clients using real SVD reconstruction
  const clientRecommendations = colLabels.map((client, cIdx) => {
    // Get all dishes with predicted scores from reconstructed matrix
    const allDishes = rowLabels.map((dish, dIdx) => ({
      dish,
      predicted: reconstructedMatrix[dIdx]?.[cIdx] || 0,
      actual: originalMatrix[dIdx]?.[cIdx] || 0,
      isNew: (originalMatrix[dIdx]?.[cIdx] || 0) === 0 && (reconstructedMatrix[dIdx]?.[cIdx] || 0) > 0.5,
      score: Math.max(0, (reconstructedMatrix[dIdx]?.[cIdx] || 0) - (originalMatrix[dIdx]?.[cIdx] || 0))
    }));

    // Sort by predicted - actual to find best new recommendations
    const recommendations = allDishes
      .filter(r => r.score > 0 || r.isNew)
      .sort((a, b) => b.predicted - a.predicted)
      .slice(0, 5);

    // Get profile from BACKEND data (real SVD)
    const backendProfile = profilsClients.find(p => p.client === client);
    const profileName = backendProfile?.profil || "Classique";
    const profileConfig = profileColors[profileName] || profileColors["Classique"];

    // Calculate taste scores from actual order data (not random!)
    const orderPatterns = {
      Traditionnel: 0, Healthy: 0, Gourmand: 0, Carnivore: 0, "Pizza Lover": 0
    };

    rowLabels.forEach((dish, dIdx) => {
      const orders = originalMatrix[dIdx]?.[cIdx] || 0;
      const dishLower = dish.toLowerCase();

      if (dishLower.includes("couscous") || dishLower.includes("tajine") || dishLower.includes("riz") || dishLower.includes("cantonais")) {
        orderPatterns.Traditionnel += orders;
      }
      if (dishLower.includes("salade") || dishLower.includes("légume") || dishLower.includes("poisson") || dishLower.includes("grillé") || dishLower.includes("saumon")) {
        orderPatterns.Healthy += orders;
      }
      if (dishLower.includes("dessert") || dishLower.includes("gâteau") || dishLower.includes("glace") || dishLower.includes("mousse") || dishLower.includes("chocolat")) {
        orderPatterns.Gourmand += orders;
      }
      if (dishLower.includes("viande") || dishLower.includes("steak") || dishLower.includes("burger") || dishLower.includes("boeuf") || dishLower.includes("poulet")) {
        orderPatterns.Carnivore += orders;
      }
      if (dishLower.includes("pizza") || dishLower.includes("pâtes") || dishLower.includes("lasagne") || dishLower.includes("spaghetti")) {
        orderPatterns["Pizza Lover"] += orders;
      }
    });

    // Normalize to 0-100
    const maxOrders = Math.max(...Object.values(orderPatterns), 1);
    const tasteScores = tasteCategories.map(cat => ({
      name: cat,
      value: Math.round((orderPatterns[cat as keyof typeof orderPatterns] / maxOrders) * 100)
    }));

    // Find primary and secondary from REAL data
    const sortedTastes = [...tasteScores].sort((a, b) => b.value - a.value);
    const totalOrders = originalMatrix.reduce((sum, row) => sum + (row[cIdx] || 0), 0);

    // Calculate diversity based on how spread out their orders are
    const nonZeroTastes = tasteScores.filter(t => t.value > 10).length;
    const diversity: "Low" | "Medium" | "High" = nonZeroTastes >= 4 ? "High" : nonZeroTastes >= 2 ? "Medium" : "Low";

    return {
      client,
      emoji: backendProfile?.emoji || profileConfig.emoji,
      profileName,
      profileColor: profileConfig.color,
      recommendations,
      tasteScores,
      primaryTaste: sortedTastes[0] || { name: "Classique", value: 0 },
      secondaryTaste: sortedTastes[1] || { name: "Classique", value: 0 },
      diversity,
      totalOrders,
      preferredDishes: backendProfile?.plats_preferes || []
    };
  });

  // Build dish affinity for ALL dishes using real SVD
  const dishAffinity = rowLabels.map((dish, dIdx) => {
    const dishCoords = U[dIdx] || [];

    // Calculate affinity with each client using SVD dot product
    const clientScores = colLabels.map((client, cIdx) => {
      const clientCoords = V[cIdx] || [];
      // Real SVD-based affinity calculation
      let affinity = 0;
      for (let k = 0; k < Math.min(selectedK, dishCoords.length, clientCoords.length); k++) {
        affinity += (dishCoords[k] || 0) * singularValues[k] * (clientCoords[k] || 0);
      }
      const actualOrders = originalMatrix[dIdx]?.[cIdx] || 0;
      const predictedOrders = reconstructedMatrix[dIdx]?.[cIdx] || 0;
      const clientProfile = profilsClients.find(p => p.client === client);

      return {
        client,
        affinity: Math.abs(affinity),
        actualOrders,
        predictedOrders,
        emoji: clientProfile?.emoji || "👤",
        profil: clientProfile?.profil || "Classique"
      };
    }).sort((a, b) => b.affinity - a.affinity);

    const totalOrders = originalMatrix[dIdx]?.reduce((a, b) => a + b, 0) || 0;

    return {
      dish,
      totalOrders,
      targetClients: clientScores.slice(0, 8)
    };
  });

  const displayClients1 = showAllClients1 ? clientRecommendations : clientRecommendations.slice(0, 6);
  const displayClients2 = showAllClients2 ? clientRecommendations : clientRecommendations.slice(0, 6);
  const displayDishes = showAllDishes ? dishAffinity : dishAffinity.slice(0, 6);

  const diversityColors = {
    "Low": "text-amber-500 bg-amber-500/10 border-amber-500/30",
    "Medium": "text-blue-500 bg-blue-500/10 border-blue-500/30",
    "High": "text-emerald-500 bg-emerald-500/10 border-emerald-500/30"
  };

  return (
    <div className="space-y-8">
      {/* Section Header */}
      <div className="text-center">
        <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-accent/10 text-accent text-sm font-medium mb-4">
          <Sparkles className="h-4 w-4" />
          SVD Projections & Predictions
        </div>
        <h2 className="text-2xl md:text-3xl font-bold mb-2">
          Menu Intelligence & Recommendations
        </h2>
        <p className="text-muted-foreground max-w-2xl mx-auto">
          Predictions derived from real SVD calculations (Â = UₖΣₖVₖᵀ). Showing {colLabels.length} clients and {rowLabels.length} dishes.
        </p>
      </div>

      {/* Block 1: Recommended Dishes (SVD-based) */}
      <div className="rounded-2xl border-2 border-emerald-500/30 bg-gradient-to-br from-emerald-500/5 to-transparent p-6">
        <div className="flex items-center gap-3 mb-4">
          <div className="w-12 h-12 rounded-xl bg-emerald-500/10 flex items-center justify-center">
            <Target className="h-6 w-6 text-emerald-500" />
          </div>
          <div className="flex-1">
            <h3 className="text-lg font-bold flex items-center gap-2 flex-wrap">
              🔵 Prediction 1 — Recommended Dishes (SVD-based)
              <Badge variant="outline" className="bg-emerald-500/10 text-emerald-500 border-emerald-500/30">
                k={selectedK} | {varianceExplained.toFixed(1)}% variance
              </Badge>
            </h3>
            <p className="text-sm text-muted-foreground">
              Dishes predicted via matrix reconstruction — {colLabels.length} clients analyzed
            </p>
          </div>
        </div>

        <div className="p-4 rounded-xl bg-background/50 border border-border/50 mb-4">
          <p className="text-sm">
            <span className="font-semibold text-emerald-500">What this means:</span> These are dishes each client hasn't ordered yet but are predicted to match their taste profile based on SVD latent structure. Scores show predicted affinity.
          </p>
        </div>

        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
          {displayClients1.map((cr) => (
            <div key={cr.client} className="p-4 rounded-xl bg-background/60 border border-border/50">
              <div className="flex items-center gap-3 mb-3">
                <div className="w-10 h-10 rounded-full flex items-center justify-center text-xl" style={{ backgroundColor: `${cr.profileColor}20` }}>
                  {cr.emoji}
                </div>
                <div className="flex-1">
                  <div className="font-bold">{cr.client}</div>
                  <div className="text-xs flex items-center gap-1.5">
                    <span style={{ color: cr.profileColor }}>{cr.profileName}</span>
                    <span className="text-muted-foreground">• {cr.totalOrders} orders</span>
                  </div>
                </div>
              </div>
              <div className="space-y-2">
                {cr.recommendations.length > 0 ? cr.recommendations.map((rec, idx) => (
                  <div key={rec.dish} className="flex items-center gap-2 p-2 rounded-lg bg-emerald-500/5 border border-emerald-500/20">
                    <Star className={cn("h-4 w-4", idx === 0 ? "text-amber-500 fill-amber-500" : "text-muted-foreground")} />
                    <span className="text-sm font-medium flex-1 truncate">{rec.dish}</span>
                    <Badge variant="outline" className="text-xs bg-emerald-500/10 text-emerald-600">
                      {rec.predicted.toFixed(1)}
                    </Badge>
                  </div>
                )) : (
                  <div className="text-sm text-muted-foreground text-center py-2">
                    Already tried most dishes! Top: {cr.preferredDishes.slice(0, 2).join(", ") || "—"}
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>

        {clientRecommendations.length > 6 && (
          <div className="mt-4 text-center">
            <Button variant="outline" onClick={() => setShowAllClients1(!showAllClients1)}>
              {showAllClients1 ? <><ChevronUp className="h-4 w-4 mr-2" />Show Less</> : <><ChevronDown className="h-4 w-4 mr-2" />Show All {clientRecommendations.length} Clients</>}
            </Button>
          </div>
        )}
      </div>

      {/* Block 2: Client Taste Profiles (Real Backend Data) */}
      <div className="rounded-2xl border-2 border-purple-500/30 bg-gradient-to-br from-purple-500/5 to-transparent p-6">
        <div className="flex items-center gap-3 mb-4">
          <div className="w-12 h-12 rounded-xl bg-purple-500/10 flex items-center justify-center">
            <Users className="h-6 w-6 text-purple-500" />
          </div>
          <div className="flex-1">
            <h3 className="text-lg font-bold">
              🟣 Prediction 2 — Client Taste Profiles (Latent Analysis)
            </h3>
            <p className="text-sm text-muted-foreground">
              Profiles derived from actual order data — {colLabels.length} clients with {Object.keys(profileColors).length} taste categories
            </p>
          </div>
        </div>

        <div className="p-4 rounded-xl bg-background/50 border border-border/50 mb-4">
          <p className="text-sm">
            <span className="font-semibold text-purple-500">What this means:</span> Each client's taste profile is calculated from their actual order history. Primary/secondary tastes and diversity scores are real metrics.
          </p>
        </div>

        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
          {displayClients2.map((cr) => {
            const primaryConfig = profileColors[cr.primaryTaste.name] || profileColors["Classique"];
            const secondaryConfig = profileColors[cr.secondaryTaste.name] || profileColors["Classique"];

            return (
              <div key={cr.client} className="p-4 rounded-xl bg-background/60 border border-border/50">
                <div className="flex items-center justify-between mb-3">
                  <div className="flex items-center gap-2">
                    <div className="w-10 h-10 rounded-full flex items-center justify-center text-xl" style={{ backgroundColor: `${cr.profileColor}20` }}>
                      {cr.emoji}
                    </div>
                    <div>
                      <div className="font-bold">{cr.client}</div>
                      <div className="text-xs text-muted-foreground">{cr.totalOrders} total orders</div>
                    </div>
                  </div>
                  <Badge variant="outline" className={diversityColors[cr.diversity]}>
                    {cr.diversity}
                  </Badge>
                </div>

                <div className="space-y-2 mb-3">
                  <div className="flex items-center gap-2">
                    <span className="text-lg">{primaryConfig.emoji}</span>
                    <div className="flex-1">
                      <div className="text-xs text-muted-foreground">Primary taste</div>
                      <div className="font-semibold text-sm">{cr.primaryTaste.name}</div>
                    </div>
                    <div className="text-lg font-bold" style={{ color: primaryConfig.color }}>
                      {cr.primaryTaste.value}%
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="text-lg">{secondaryConfig.emoji}</span>
                    <div className="flex-1">
                      <div className="text-xs text-muted-foreground">Secondary taste</div>
                      <div className="font-medium text-sm">{cr.secondaryTaste.name}</div>
                    </div>
                    <div className="text-sm font-medium text-muted-foreground">
                      {cr.secondaryTaste.value}%
                    </div>
                  </div>
                </div>

                {/* Mini Radar with real data */}
                <div className="h-28">
                  <ResponsiveContainer width="100%" height="100%">
                    <RadarChart cx="50%" cy="50%" outerRadius="65%" data={cr.tasteScores}>
                      <PolarGrid strokeDasharray="3 3" stroke="var(--border)" />
                      <PolarAngleAxis dataKey="name" tick={{ fontSize: 8 }} />
                      <Radar
                        dataKey="value"
                        stroke={cr.profileColor}
                        fill={cr.profileColor}
                        fillOpacity={0.3}
                      />
                    </RadarChart>
                  </ResponsiveContainer>
                </div>
              </div>
            );
          })}
        </div>

        {clientRecommendations.length > 6 && (
          <div className="mt-4 text-center">
            <Button variant="outline" onClick={() => setShowAllClients2(!showAllClients2)}>
              {showAllClients2 ? <><ChevronUp className="h-4 w-4 mr-2" />Show Less</> : <><ChevronDown className="h-4 w-4 mr-2" />Show All {clientRecommendations.length} Clients</>}
            </Button>
          </div>
        )}
      </div>

      {/* Block 3: Dish Affinity (Target Clients) */}
      <div className="rounded-2xl border-2 border-orange-500/30 bg-gradient-to-br from-orange-500/5 to-transparent p-6">
        <div className="flex items-center gap-3 mb-4">
          <div className="w-12 h-12 rounded-xl bg-orange-500/10 flex items-center justify-center">
            <ChefHat className="h-6 w-6 text-orange-500" />
          </div>
          <div className="flex-1">
            <h3 className="text-lg font-bold">
              🟠 Prediction 3 — Dish Affinity (Target Clients)
            </h3>
            <p className="text-sm text-muted-foreground">
              Which clients will like each dish? — {rowLabels.length} dishes analyzed via VΣ
            </p>
          </div>
        </div>

        <div className="p-4 rounded-xl bg-background/50 border border-border/50 mb-4">
          <p className="text-sm">
            <span className="font-semibold text-orange-500">Business insight:</span> For each dish, we calculate client affinity using SVD dot product (dish_coords · σ · client_coords). ❤️ = already orders regularly.
          </p>
        </div>

        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
          {displayDishes.map((dish) => (
            <div key={dish.dish} className="p-4 rounded-xl bg-background/60 border border-border/50">
              <div className="flex items-center justify-between mb-3">
                <div className="font-bold text-lg truncate flex-1">{dish.dish}</div>
                <Badge variant="outline" className="bg-orange-500/10 text-orange-500 border-orange-500/30 shrink-0">
                  {dish.totalOrders} orders
                </Badge>
              </div>
              <div className="text-xs font-bold uppercase tracking-wider text-muted-foreground mb-2">
                Target Clients (by SVD affinity)
              </div>
              <div className="space-y-1">
                {dish.targetClients.slice(0, 5).map((tc, idx) => {
                  const clientProfile = profileColors[tc.profil] || profileColors["Classique"];
                  return (
                    <div key={tc.client} className="flex items-center gap-2 p-2 rounded-lg bg-orange-500/5">
                      <div className="w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold text-white" style={{ backgroundColor: clientProfile.color }}>
                        {idx + 1}
                      </div>
                      <span className="text-sm flex-1">{tc.client}</span>
                      <span className="text-xs text-muted-foreground">{tc.affinity.toFixed(1)}</span>
                      {tc.actualOrders > 0 && (
                        <Heart className="h-3 w-3 text-red-500 fill-red-500" />
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          ))}
        </div>

        {dishAffinity.length > 6 && (
          <div className="mt-4 text-center">
            <Button variant="outline" onClick={() => setShowAllDishes(!showAllDishes)}>
              {showAllDishes ? <><ChevronUp className="h-4 w-4 mr-2" />Show Less</> : <><ChevronDown className="h-4 w-4 mr-2" />Show All {dishAffinity.length} Dishes</>}
            </Button>
          </div>
        )}

        <div className="mt-4 p-3 rounded-lg bg-orange-500/10 border border-orange-500/30 text-sm">
          <span className="font-medium">💡 Marketing tip:</span> Use affinity scores for targeted promotions. Higher scores = higher predicted preference based on SVD latent structure.
        </div>
      </div>
    </div>
  );
}
