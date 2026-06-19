import { useState, useRef, useMemo } from "react";
import { Layout } from "@/components/layout/Layout";
import { MatrixEditor } from "@/components/analytics/MatrixEditor";
import { SingularValuesChart } from "@/components/analytics/SingularValuesChart";
import { VarianceChart } from "@/components/analytics/VarianceChart";
import { PatternDetailedCard } from "@/components/analytics/PatternDetailedCard";
import { LoyaltyAnalysis } from "@/components/analytics/LoyaltyAnalysis";
import { ProjectionsEstimations } from "@/components/analytics/ProjectionsEstimations";
import { VisualizationCarousel } from "@/components/analytics/VisualizationCarousel";
import { RecommendationsPro, RecommendationProItem } from "@/components/analytics/RecommendationsPro";
import { AnalysisSummaryCard } from "@/components/analytics/AnalysisSummaryCard";
import { Button } from "@/components/ui/button";
import { Slider } from "@/components/ui/slider";
import { api, Option1Response } from "@/lib/api";
import { importFile, downloadCSV } from "@/lib/importExport";
import { demoDataOption1 } from "@/data/demoData";
import {
  Users, Calendar, TrendingUp, ArrowRight, ArrowLeft,
  Play, Loader2, Download, Upload, FileSpreadsheet, AlertCircle,
  Lock, CheckCircle2, Brain, Eye, Target, Sparkles
} from "lucide-react";
import { cn } from "@/lib/utils";

const steps = [
  { id: 1, title: "Data Input", description: "Import your data", icon: Upload },
  { id: 2, title: "SVD Analysis", description: "Run decomposition", icon: Brain },
  { id: 3, title: "Patterns", description: "Discover insights", icon: Users },
  { id: 4, title: "Projections", description: "Predictions", icon: Target },
  { id: 5, title: "Visualizations", description: "Explore charts", icon: Eye },
  { id: 6, title: "Actions", description: "Recommendations", icon: Sparkles },
];

export default function Option1() {
  const [currentStep, setCurrentStep] = useState(1);
  const [maxReachedStep, setMaxReachedStep] = useState(1);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [isLoadingDemo, setIsLoadingDemo] = useState(false);
  const [isImporting, setIsImporting] = useState(false);
  const [data, setData] = useState(demoDataOption1.data);
  const [rowLabels, setRowLabels] = useState(demoDataOption1.clients);
  const [colLabels, setColLabels] = useState(demoDataOption1.jours);
  const [selectedK, setSelectedK] = useState(2);
  const [analysis, setAnalysis] = useState<Option1Response | null>(null);
  const [error, setError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleDataChange = (newData: number[][], newRowLabels: string[], newColLabels: string[]) => {
    setData(newData);
    setRowLabels(newRowLabels);
    setColLabels(newColLabels);
    setAnalysis(null);
    setMaxReachedStep(1);
  };

  const loadDemoData = async () => {
    setIsLoadingDemo(true);
    setError(null);
    try {
      const demo = await api.getDemo(1);
      setData(demo.data);
      setRowLabels(demo.clients || []);
      setColLabels(demo.jours || []);
      setAnalysis(null);
      setMaxReachedStep(1);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Error loading demo");
    } finally {
      setIsLoadingDemo(false);
    }
  };

  const handleFileImport = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    setIsImporting(true);
    setError(null);
    try {
      const parsed = await importFile(file);
      setData(parsed.data);
      setRowLabels(parsed.rowLabels);
      setColLabels(parsed.colLabels);
      setAnalysis(null);
      setMaxReachedStep(1);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Import error");
    } finally {
      setIsImporting(false);
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  const handleExportCSV = () => {
    downloadCSV(data, rowLabels, colLabels, 'customer_attendance.csv');
  };

  const runAnalysis = async () => {
    setIsAnalyzing(true);
    setError(null);
    try {
      const result = await api.analyzeOption1({
        data,
        clients: rowLabels,
        jours: colLabels,
        k: selectedK
      });
      setAnalysis(result);
      setCurrentStep(2);
      setMaxReachedStep(Math.max(maxReachedStep, 2));
    } catch (err) {
      setError(err instanceof Error ? err.message : "Analysis error");
    } finally {
      setIsAnalyzing(false);
    }
  };

  const nextStep = () => {
    const next = Math.min(currentStep + 1, steps.length);
    setCurrentStep(next);
    setMaxReachedStep(Math.max(maxReachedStep, next));
  };

  const prevStep = () => setCurrentStep((s) => Math.max(s - 1, 1));

  const handleStepClick = (stepId: number) => {
    if (stepId <= maxReachedStep) {
      setCurrentStep(stepId);
    }
  };

  // Computed values
  const totalVisits = data.flat().reduce((a, b) => a + b, 0);
  const patterns = analysis?.patterns || [];
  const svdAnalysis = analysis?.svd_analysis;
  const matrices = analysis?.matrices;

  // Extract U and V matrices
  const U = useMemo(() => matrices?.U?.data || [], [matrices]);
  const V = useMemo(() => {
    if (!matrices?.Vt?.data) return [];
    return matrices.Vt.data[0]?.map((_, colIndex) =>
      matrices.Vt.data.map(row => row[colIndex])
    ) || [];
  }, [matrices]);

  // Get singular values from the correct field
  const singularValues = useMemo(() =>
    matrices?.sigma || svdAnalysis?.valeurs_singulieres || [],
    [matrices, svdAnalysis]
  );

  // Use the backend's approximation matrix directly for accuracy
  // Or calculate if not available
  const reconstructedMatrix = useMemo(() => {
    // First try to use backend's pre-calculated A_approx
    if (analysis?.approximation?.A_approx) {
      return analysis.approximation.A_approx;
    }

    // Fallback: calculate manually if we have the matrices
    if (!matrices?.U?.data || !singularValues.length || !matrices?.Vt?.data) return data;

    const U_full = matrices.U.data;
    const Vt_full = matrices.Vt.data;
    const k = Math.min(selectedK, singularValues.length);

    // A_approx = U_k * diag(S_k) * Vt_k
    const result: number[][] = [];
    for (let i = 0; i < U_full.length; i++) {
      const row: number[] = [];
      for (let j = 0; j < (Vt_full[0]?.length || 0); j++) {
        let sum = 0;
        for (let ki = 0; ki < k; ki++) {
          sum += (U_full[i]?.[ki] || 0) * singularValues[ki] * (Vt_full[ki]?.[j] || 0);
        }
        row.push(Math.max(0, Math.round(sum * 10) / 10));
      }
      result.push(row);
    }
    return result;
  }, [analysis, matrices, singularValues, selectedK, data]);

  // Client visits for charts
  const clientVisits = useMemo(() => {
    return rowLabels.map((client, idx) => ({
      name: client,
      visits: data[idx].reduce((a, b) => a + b, 0)
    }));
  }, [data, rowLabels]);

  // Weekday vs Weekend calculation
  const weekdayVsWeekend = useMemo(() => {
    const weekdays = ["Lundi", "Mardi", "Mercredi", "Jeudi", "Vendredi", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday"];
    const weekends = ["Samedi", "Dimanche", "Saturday", "Sunday"];

    let weekdayVisits = 0;
    let weekendVisits = 0;
    const weekdayClientsSet = new Set<string>();
    const weekendClientsSet = new Set<string>();

    colLabels.forEach((day, dayIdx) => {
      const isWeekday = weekdays.some(w => day.toLowerCase().includes(w.toLowerCase()));
      const isWeekend = weekends.some(w => day.toLowerCase().includes(w.toLowerCase()));

      rowLabels.forEach((client, clientIdx) => {
        const visits = data[clientIdx][dayIdx];
        if (isWeekday) {
          weekdayVisits += visits;
          if (visits > 0) weekdayClientsSet.add(client);
        } else if (isWeekend) {
          weekendVisits += visits;
          if (visits > 0) weekendClientsSet.add(client);
        }
      });
    });

    return {
      weekdayVisits,
      weekendVisits,
      weekdayClients: Array.from(weekdayClientsSet),
      weekendClients: Array.from(weekendClientsSet)
    };
  }, [data, rowLabels, colLabels]);

  // Key findings for analysis summary
  const keyFindings = useMemo(() => {
    if (!analysis) return [];

    const findings: { type: "success" | "info" | "warning"; text: string }[] = [];

    if (svdAnalysis && svdAnalysis.variance_cumulee[selectedK - 1] >= 80) {
      findings.push({
        type: "success",
        text: `The selected ${selectedK} components capture ${svdAnalysis.variance_cumulee[selectedK - 1].toFixed(1)}% of variance - excellent coverage!`
      });
    }

    if (analysis.fidelite_clients?.length > 0) {
      // Check multiple possible category names for loyal customers
      const loyalCategories = ["Fidèle", "Fidele", "Loyal", "VIP", "Très fidèle", "fidèle"];
      const fideles = analysis.fidelite_clients.filter(c =>
        loyalCategories.some(cat => c.categorie?.toLowerCase() === cat.toLowerCase()) ||
        c.categorie?.toLowerCase().includes('fidèle') ||
        c.categorie?.toLowerCase().includes('loyal')
      ).length;
      // If no explicit loyal category, count high-visit clients as loyal
      const adjustedFideles = fideles > 0 ? fideles :
        analysis.fidelite_clients.filter(c => c.visites >= 5).length;
      findings.push({
        type: "info",
        text: `${adjustedFideles} loyal customers identified out of ${rowLabels.length} total clients.`
      });
    }

    if (patterns.length > 0) {
      findings.push({
        type: "info",
        text: `${patterns.length} distinct behavior patterns discovered.`
      });
    }

    if (weekdayVsWeekend.weekdayVisits > weekdayVsWeekend.weekendVisits * 2) {
      findings.push({
        type: "warning",
        text: "Strong weekday preference detected - consider weekend promotions."
      });
    }

    return findings;
  }, [analysis, svdAnalysis, selectedK, patterns, weekdayVsWeekend, rowLabels]);

  // Enhanced patterns for PatternDetailedCard
  const enhancedPatterns = useMemo(() => {
    return patterns.map((p, idx) => {
      const isWeekday = p.nom.toLowerCase().includes("semaine") || p.nom.toLowerCase().includes("weekday");
      const isWeekend = p.nom.toLowerCase().includes("weekend");

      // Get member details with visits
      const members = (p.clients || []).map(clientName => {
        const clientIdx = rowLabels.indexOf(clientName);
        const visits = clientIdx >= 0 ? data[clientIdx].reduce((a, b) => a + b, 0) : 0;
        const avgVisits = totalVisits / rowLabels.length;
        return {
          name: clientName,
          visits,
          loyaltyScore: Math.min(100, Math.round((visits / avgVisits) * 100))
        };
      });

      // Calculate chart data for this pattern
      const dayDistribution = colLabels.map((day, dayIdx) => {
        const patternClients = p.clients || [];
        let total = 0;
        patternClients.forEach(client => {
          const clientIdx = rowLabels.indexOf(client);
          if (clientIdx >= 0) {
            total += data[clientIdx][dayIdx];
          }
        });
        return { name: day.substring(0, 3), value: total };
      });

      const patternTotalVisits = members.reduce((sum, m) => sum + m.visits, 0);
      const avgVisitsPerMember = members.length > 0 ? patternTotalVisits / members.length : 0;

      return {
        ...p,
        members,
        dayDistribution,
        totalVisits: patternTotalVisits,
        averageVisits: avgVisitsPerMember,
        description: p.description || `Pattern representing ${p.importance_percent.toFixed(1)}% of total variance`,
        whatItMeans: isWeekday
          ? "These clients visit predominantly during weekdays, typically between Monday and Friday. They likely represent working professionals, business lunches, or regular commuters who rely on your establishment during their work week."
          : isWeekend
            ? "These clients prefer weekend visits, typically on Saturday and Sunday. They seek leisure experiences, family outings, brunch specials, and relaxed dining atmospheres."
            : p.suggestion || "This pattern represents a distinct visiting behavior among your customers that doesn't follow a strict weekday/weekend division.",
        whyItMatters: isWeekday
          ? "Weekday customers represent stable, predictable revenue. They form the backbone of your consistent weekly income and respond well to efficiency-focused services."
          : isWeekend
            ? "Weekend customers often have higher average spend per visit and bring families or groups. They're crucial for high-margin periods and special events."
            : "Understanding diverse patterns helps tailor your services to maximize satisfaction across all customer types.",
        businessImpact: isWeekday
          ? `This segment contributes approximately ${((patternTotalVisits / totalVisits) * 100).toFixed(0)}% of your total revenue. Efficient service and loyalty programs will maximize their lifetime value.`
          : isWeekend
            ? `Weekend visitors drive ${((patternTotalVisits / totalVisits) * 100).toFixed(0)}% of total visits. Focus on experiential dining and group accommodations.`
            : `This segment represents ${((patternTotalVisits / totalVisits) * 100).toFixed(0)}% of traffic. Analyze their specific needs for targeted improvements.`,
        suggestedActions: isWeekday
          ? [
            { action: "Create express lunch menus (30-min guarantee)", priority: "high" as const },
            { action: "Launch loyalty card with weekday visit rewards", priority: "high" as const },
            { action: "Offer business catering packages", priority: "medium" as const },
            { action: "Set up quick payment options (tap-to-pay)", priority: "medium" as const },
            { action: "Consider early bird dinner specials", priority: "low" as const }
          ]
          : isWeekend
            ? [
              { action: "Design weekend brunch specials", priority: "high" as const },
              { action: "Create family meal deals", priority: "high" as const },
              { action: "Add entertainment/live music options", priority: "medium" as const },
              { action: "Extend weekend operating hours", priority: "medium" as const },
              { action: "Develop group reservation packages", priority: "low" as const }
            ]
            : [
              { action: "Conduct customer surveys to understand preferences", priority: "high" as const },
              { action: "Create flexible menu options", priority: "medium" as const },
              { action: "Implement personalized marketing", priority: "medium" as const },
              { action: "Test different promotions to identify preferences", priority: "low" as const }
            ],
        variant: idx === 0 ? "primary" as const : idx === 1 ? "secondary" as const : idx === 2 ? "accent" as const : "success" as const
      };
    });
  }, [patterns, colLabels, rowLabels, data, totalVisits]);

  // Recommendation items for RecommendationsPro
  const recommendations: RecommendationProItem[] = useMemo(() => {
    if (!analysis) return [];

    const weekdayPattern = patterns.find(p =>
      p.nom.toLowerCase().includes("semaine") || p.nom.toLowerCase().includes("weekday")
    );
    const weekendPattern = patterns.find(p =>
      p.nom.toLowerCase().includes("weekend")
    );

    // Flexible loyal client detection - check multiple category names or use visit threshold
    const loyalKeywords = ["fidèle", "fidele", "loyal", "vip", "regular", "régulier"];
    const occasionalKeywords = ["occasionnel", "occasional", "rare", "nouveau"];

    const avgVisits = totalVisits / rowLabels.length;

    const loyalClients = analysis.fidelite_clients?.filter(c =>
      loyalKeywords.some(kw => c.categorie?.toLowerCase().includes(kw)) ||
      c.visites >= Math.max(5, avgVisits * 1.5)
    ).length || 0;

    const occasionalClients = analysis.fidelite_clients?.filter(c =>
      occasionalKeywords.some(kw => c.categorie?.toLowerCase().includes(kw)) ||
      (!loyalKeywords.some(kw => c.categorie?.toLowerCase().includes(kw)) && c.visites < avgVisits * 0.5)
    ).length || 0;

    const busyDays = analysis.jours_charges?.slice(0, 3) || [];
    const slowDays = analysis.jours_charges?.slice(-3) || [];

    const recs: RecommendationProItem[] = [];

    // Critical: Customer Segmentation
    recs.push({
      id: "segmentation",
      priority: "critical",
      category: "segmentation",
      title: "Implement Customer Segmentation Strategy",
      description: `Your SVD analysis reveals ${patterns.length} distinct customer segments. ${weekdayPattern ? `Weekday customers (${weekdayPattern.clients?.length || 0} clients) should receive different treatment than weekend visitors.` : "Segment-specific marketing will increase engagement."}`,
      impact: `Personalized marketing typically increases customer retention by 20-30%. With ${rowLabels.length} customers, this could mean ${Math.round(rowLabels.length * 0.25)} additional repeat customers.`,
      actions: [
        { text: "Create separate email lists for each customer segment" },
        { text: "Design segment-specific loyalty rewards" },
        { text: "Train staff to recognize and cater to different customer types" },
        { text: "Set up automated personalized promotions" }
      ],
      metrics: [
        { label: "Segments", value: patterns.length },
        { label: "Loyal Clients", value: loyalClients, trend: "up" },
        { label: "Conversion Potential", value: occasionalClients }
      ],
      chartData: [
        { name: "Weekday", value: weekdayVsWeekend.weekdayVisits },
        { name: "Weekend", value: weekdayVsWeekend.weekendVisits }
      ],
      chartType: "pie",
      confidence: Math.round(svdAnalysis?.variance_cumulee?.[selectedK - 1] || 75)
    });

    // High: Loyalty Program
    recs.push({
      id: "loyalty",
      priority: "high",
      category: "retention",
      title: "Launch VIP Loyalty Program",
      description: `${loyalClients} loyal customers drive disproportionate revenue. A structured loyalty program will strengthen these relationships while converting ${occasionalClients} occasional visitors.`,
      impact: `Top 20% of customers typically generate 80% of revenue. Protecting this segment while growing the occasional visitor base could increase monthly revenue by 15-25%.`,
      actions: [
        { text: "Design tiered rewards (Bronze, Silver, Gold, Platinum)" },
        { text: "Create exclusive VIP perks (priority seating, chef specials)" },
        { text: "Implement points system with meaningful redemptions" },
        { text: "Send personalized milestone celebrations" }
      ],
      metrics: [
        { label: "VIP Candidates", value: loyalClients },
        { label: "Conversion Target", value: occasionalClients },
        { label: "Avg Visits", value: (totalVisits / rowLabels.length).toFixed(1) }
      ],
      chartData: clientVisits.slice(0, 7).map(c => ({ name: c.name.substring(0, 3), value: c.visits })),
      chartType: "bar",
      confidence: 85
    });

    // Medium: Peak Day Optimization
    if (busyDays.length > 0) {
      recs.push({
        id: "peak-days",
        priority: "medium",
        category: "operations",
        title: "Optimize Peak Day Operations",
        description: `${busyDays.map(d => d.jour).join(", ")} show highest traffic. Prepare inventory, staffing, and table turnover strategies for these days.`,
        impact: `Better peak management can increase covers by 10-15% while maintaining quality. On your busiest days, this could mean ${Math.round(busyDays[0]?.total * 0.1 || 0)} additional covers.`,
        actions: [
          { text: `Schedule extra staff for ${busyDays[0]?.jour || 'peak days'}` },
          { text: "Pre-prep high-demand menu items" },
          { text: "Implement reservation management system" },
          { text: "Create waitlist notification system" }
        ],
        metrics: [
          { label: "Peak Day", value: busyDays[0]?.jour || "-" },
          { label: "Peak Visits", value: busyDays[0]?.total || 0 },
          { label: "Staff Needed", value: `+${Math.max(1, Math.round((busyDays[0]?.total || 0) / 15))}` }
        ],
        chartData: (analysis.jours_charges || []).slice(0, 7).map(j => ({
          name: j.jour.substring(0, 3),
          value: j.total
        })),
        chartType: "area",
        confidence: 80
      });
    }

    // Medium: Slow Day Promotions
    if (slowDays.length > 0) {
      recs.push({
        id: "slow-days",
        priority: "medium",
        category: "marketing",
        title: "Launch Slow Day Promotions",
        description: `${slowDays.map(d => d.jour).join(", ")} show lower traffic. Targeted promotions can redistribute demand and maximize capacity utilization.`,
        impact: `Increasing slow day traffic by 20% while maintaining margins can add 8-12% to monthly revenue without additional fixed costs.`,
        actions: [
          { text: `Create "${slowDays[0]?.jour || 'Slow Day'} Special" menu` },
          { text: "Launch happy hour promotions for off-peak times" },
          { text: "Partner with local businesses for mid-week deals" },
          { text: "Use social media flash sales to drive traffic" }
        ],
        metrics: [
          { label: "Slowest Day", value: slowDays[0]?.jour || "-" },
          { label: "Current Visits", value: slowDays[0]?.total || 0 },
          { label: "Target +%", value: "20%" }
        ],
        chartData: (analysis.jours_charges || []).slice(0, 7).map(j => ({
          name: j.jour.substring(0, 3),
          value: j.total
        })),
        chartType: "bar",
        confidence: 75
      });
    }

    // Low: Predictive Planning
    recs.push({
      id: "forecasting",
      priority: "low",
      category: "forecast",
      title: "Implement Predictive Demand Planning",
      description: `Use SVD patterns for weekly demand forecasting. The ${selectedK} components captured ${svdAnalysis?.variance_cumulee?.[selectedK - 1]?.toFixed(1) || 0}% of behavioral variance.`,
      impact: `Accurate forecasting reduces food waste by 15-20% and ensures optimal staffing, potentially saving 5-8% of operational costs.`,
      actions: [
        { text: "Set up automated weekly attendance predictions" },
        { text: "Create inventory ordering based on forecasts" },
        { text: "Implement staff scheduling from predictions" },
        { text: "Track forecast accuracy and continuously improve" }
      ],
      metrics: [
        { label: "Model Accuracy", value: `${svdAnalysis?.variance_cumulee?.[selectedK - 1]?.toFixed(0) || 0}%` },
        { label: "Components", value: selectedK },
        { label: "Data Points", value: rowLabels.length * colLabels.length }
      ],
      chartData: (svdAnalysis?.variance_cumulee || []).slice(0, 5).map((v, i) => ({
        name: `k=${i + 1}`,
        value: v
      })),
      chartType: "line",
      confidence: 70
    });

    return recs;
  }, [analysis, patterns, weekdayVsWeekend, svdAnalysis, selectedK, rowLabels, colLabels, clientVisits, totalVisits]);

  return (
    <Layout>
      <div className="container py-8">
        {/* Header */}
        <div className="mb-8">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-blue-500/10 text-blue-500 text-sm font-medium mb-4">
            <Users className="h-4 w-4" />
            Customer Attendance Analysis
          </div>
          <h1 className="text-3xl md:text-4xl font-bold mb-2">
            Discover Your Customers' Visit Patterns
          </h1>
          <p className="text-muted-foreground text-lg">
            Analyze customer behavior using SVD to boost loyalty and predict future visits
          </p>
        </div>

        {/* Error Alert */}
        {error && (
          <div className="mb-6 p-4 bg-destructive/10 border border-destructive/20 rounded-lg flex items-center gap-3 text-destructive">
            <AlertCircle className="h-5 w-5" />
            <span>{error}</span>
            <Button variant="ghost" size="sm" onClick={() => setError(null)}>×</Button>
          </div>
        )}

        {/* Step Wizard */}
        <div className="glass-card p-6 rounded-xl border mb-8">
          <div className="flex items-center gap-2 overflow-x-auto pb-2">
            {steps.map((step, idx) => {
              const isLocked = step.id > maxReachedStep;
              const isCurrent = step.id === currentStep;
              const isCompleted = step.id < currentStep;
              const StepIcon = step.icon;

              return (
                <div key={step.id} className="flex items-center">
                  <button
                    onClick={() => handleStepClick(step.id)}
                    disabled={isLocked}
                    className={cn(
                      "flex items-center gap-2 px-4 py-3 rounded-xl transition-all min-w-fit",
                      isCurrent && "bg-primary/10 border-2 border-primary",
                      isCompleted && !isCurrent && "bg-emerald-500/10 border-2 border-emerald-500/30",
                      isLocked && "opacity-50 cursor-not-allowed",
                      !isCurrent && !isCompleted && !isLocked && "hover:bg-muted border-2 border-transparent"
                    )}
                  >
                    <div className={cn(
                      "w-8 h-8 rounded-full flex items-center justify-center",
                      isCurrent && "bg-primary text-primary-foreground",
                      isCompleted && "bg-emerald-500 text-white",
                      isLocked && "bg-muted text-muted-foreground"
                    )}>
                      {isCompleted ? <CheckCircle2 className="h-4 w-4" /> : isLocked ? <Lock className="h-3 w-3" /> : <StepIcon className="h-4 w-4" />}
                    </div>
                    <div className="text-left hidden sm:block">
                      <div className={cn("font-semibold text-sm", isLocked && "text-muted-foreground")}>
                        {step.title}
                      </div>
                      <div className="text-xs text-muted-foreground">{step.description}</div>
                    </div>
                  </button>
                  {idx < steps.length - 1 && (
                    <ArrowRight className="h-4 w-4 text-muted-foreground mx-1 hidden md:block" />
                  )}
                </div>
              );
            })}
          </div>
        </div>

        {/* Step Content */}
        <div className="space-y-8">
          {/* Step 1: Data Input */}
          {currentStep === 1 && (
            <div className="space-y-6 animate-fade-up">
              <div className="glass-card p-6 rounded-xl border">
                <div className="flex items-center justify-between mb-4 flex-wrap gap-2">
                  <h2 className="text-xl font-semibold flex items-center gap-2">
                    <Calendar className="h-5 w-5 text-primary" />
                    Customer Attendance Data
                  </h2>
                  <div className="flex gap-2 flex-wrap">
                    <input
                      type="file"
                      ref={fileInputRef}
                      onChange={handleFileImport}
                      accept=".csv,.xlsx,.xls"
                      className="hidden"
                    />
                    <Button onClick={() => fileInputRef.current?.click()} variant="outline" size="sm" disabled={isImporting}>
                      {isImporting ? <Loader2 className="h-4 w-4 mr-2 animate-spin" /> : <Upload className="h-4 w-4 mr-2" />}
                      Import
                    </Button>
                    <Button onClick={handleExportCSV} variant="outline" size="sm">
                      <FileSpreadsheet className="h-4 w-4 mr-2" />Export
                    </Button>
                    <Button onClick={loadDemoData} variant="outline" size="sm" disabled={isLoadingDemo}>
                      {isLoadingDemo ? <Loader2 className="h-4 w-4 mr-2 animate-spin" /> : <Download className="h-4 w-4 mr-2" />}
                      Demo
                    </Button>
                  </div>
                </div>
                <MatrixEditor data={data} rowLabels={rowLabels} colLabels={colLabels} onDataChange={handleDataChange} rowLabelTitle="Clients" colLabelTitle="Days" />
              </div>

              <div className="grid sm:grid-cols-3 gap-4">
                <div className="p-4 rounded-xl bg-blue-500/10 border border-blue-500/30">
                  <div className="flex items-center gap-2 text-blue-500 text-sm mb-1"><Users className="h-4 w-4" />Clients</div>
                  <div className="text-3xl font-bold">{rowLabels.length}</div>
                </div>
                <div className="p-4 rounded-xl bg-emerald-500/10 border border-emerald-500/30">
                  <div className="flex items-center gap-2 text-emerald-500 text-sm mb-1"><Calendar className="h-4 w-4" />Days</div>
                  <div className="text-3xl font-bold">{colLabels.length}</div>
                </div>
                <div className="p-4 rounded-xl bg-orange-500/10 border border-orange-500/30">
                  <div className="flex items-center gap-2 text-orange-500 text-sm mb-1"><TrendingUp className="h-4 w-4" />Total Visits</div>
                  <div className="text-3xl font-bold">{totalVisits}</div>
                </div>
              </div>

              <div className="flex justify-end">
                <Button onClick={runAnalysis} size="lg" disabled={isAnalyzing || totalVisits === 0} className="bg-gradient-to-r from-blue-500 to-blue-600">
                  {isAnalyzing ? <><Loader2 className="h-5 w-5 mr-2 animate-spin" />Analyzing...</> : <><Play className="h-5 w-5 mr-2" />Run SVD Analysis</>}
                </Button>
              </div>
            </div>
          )}

          {/* Step 2: SVD Results */}
          {currentStep === 2 && (
            <div className="space-y-6 animate-fade-up">
              <AnalysisSummaryCard
                totalVisits={totalVisits}
                totalClients={rowLabels.length}
                totalDays={colLabels.length}
                varianceExplained={svdAnalysis?.variance_cumulee?.[selectedK - 1] || 0}
                selectedK={selectedK}
                keyFindings={keyFindings}
                topPattern={patterns.length > 0 ? { name: patterns[0].nom, percentage: patterns[0].importance_percent } : undefined}
              />

              <div className="grid lg:grid-cols-2 gap-6">
                <div className="glass-card p-6 rounded-xl border">
                  <SingularValuesChart singularValues={svdAnalysis?.valeurs_singulieres || []} selectedK={selectedK} />
                </div>
                <div className="glass-card p-6 rounded-xl border">
                  <VarianceChart cumulativeVariance={svdAnalysis?.variance_cumulee || []} selectedK={selectedK} />
                </div>
              </div>

              <div className="glass-card p-6 rounded-xl border">
                <h3 className="font-semibold text-lg mb-4">Select Number of Patterns (k)</h3>
                <div className="flex items-center gap-4">
                  <span className="text-sm text-muted-foreground w-16">k = {selectedK}</span>
                  <Slider value={[selectedK]} onValueChange={([v]) => setSelectedK(v)} min={1} max={Math.min(rowLabels.length, colLabels.length, 5)} step={1} className="flex-1" />
                </div>
                <p className="text-sm text-muted-foreground mt-4">
                  With k = {selectedK}, you capture <span className="font-semibold text-primary">{svdAnalysis?.variance_cumulee?.[selectedK - 1]?.toFixed(1) || "—"}%</span> of the variance.
                </p>
              </div>

              <div className="flex justify-between">
                <Button onClick={prevStep} variant="outline" size="lg"><ArrowLeft className="h-5 w-5 mr-2" />Back</Button>
                <Button onClick={nextStep} size="lg" className="bg-gradient-to-r from-blue-500 to-blue-600">View Patterns<ArrowRight className="h-5 w-5 ml-2" /></Button>
              </div>
            </div>
          )}

          {/* Step 3: Patterns */}
          {currentStep === 3 && (
            <div className="space-y-6 animate-fade-up">
              <div className="text-center mb-8">
                <h2 className="text-2xl md:text-3xl font-bold mb-2">Discovered Patterns</h2>
                <p className="text-muted-foreground text-lg">Detailed customer behaviors identified by SVD analysis</p>
              </div>

              {/* Pattern Cards */}
              <div className="space-y-6">
                {enhancedPatterns.length > 0 ? enhancedPatterns.map((p) => (
                  <PatternDetailedCard
                    key={p.numero}
                    emoji={p.emoji}
                    title={p.nom}
                    percentage={p.importance_percent}
                    description={p.description}
                    whatItMeans={p.whatItMeans}
                    members={p.members}
                    memberLabel="Clients"
                    dayDistribution={p.dayDistribution}
                    whyItMatters={p.whyItMatters}
                    businessImpact={p.businessImpact}
                    suggestedActions={p.suggestedActions}
                    averageVisits={p.averageVisits}
                    totalVisits={p.totalVisits}
                    variant={p.variant}
                  />
                )) : (
                  <p className="text-center text-muted-foreground">Run the analysis to see patterns.</p>
                )}
              </div>

              {/* Loyalty Analysis */}
              {analysis?.fidelite_clients && (
                <LoyaltyAnalysis
                  clients={analysis.fidelite_clients}
                  totalVisits={totalVisits}
                />
              )}

              <div className="flex justify-between">
                <Button onClick={prevStep} variant="outline" size="lg"><ArrowLeft className="h-5 w-5 mr-2" />Back</Button>
                <Button onClick={nextStep} size="lg" className="bg-gradient-to-r from-blue-500 to-blue-600">Projections<ArrowRight className="h-5 w-5 ml-2" /></Button>
              </div>
            </div>
          )}

          {/* Step 4: Projections & Estimations */}
          {currentStep === 4 && analysis && (
            <div className="space-y-6 animate-fade-up">
              <ProjectionsEstimations
                originalMatrix={data}
                reconstructedMatrix={reconstructedMatrix}
                rowLabels={rowLabels}
                colLabels={colLabels}
                U={U}
                V={V}
                singularValues={svdAnalysis?.valeurs_singulieres || []}
                selectedK={selectedK}
                varianceExplained={svdAnalysis?.variance_cumulee?.[selectedK - 1] || 0}
              />

              <div className="flex justify-between">
                <Button onClick={prevStep} variant="outline" size="lg"><ArrowLeft className="h-5 w-5 mr-2" />Back</Button>
                <Button onClick={nextStep} size="lg" className="bg-gradient-to-r from-blue-500 to-blue-600">Visualizations<ArrowRight className="h-5 w-5 ml-2" /></Button>
              </div>
            </div>
          )}

          {/* Step 5: Visualizations */}
          {currentStep === 5 && (
            <div className="space-y-6 animate-fade-up">
              <div className="text-center mb-8">
                <h2 className="text-2xl md:text-3xl font-bold mb-2">Visual Analytics</h2>
                <p className="text-muted-foreground text-lg">Swipe through interactive visualizations</p>
              </div>

              <VisualizationCarousel
                data={data}
                rowLabels={rowLabels}
                colLabels={colLabels}
                U={U}
                V={V}
                singularValues={svdAnalysis?.valeurs_singulieres || []}
              />

              <div className="flex justify-between">
                <Button onClick={prevStep} variant="outline" size="lg"><ArrowLeft className="h-5 w-5 mr-2" />Back</Button>
                <Button onClick={nextStep} size="lg" className="bg-gradient-to-r from-blue-500 to-blue-600">Actions<ArrowRight className="h-5 w-5 ml-2" /></Button>
              </div>
            </div>
          )}

          {/* Step 6: Recommendations */}
          {currentStep === 6 && (
            <div className="space-y-6 animate-fade-up">
              <RecommendationsPro
                recommendations={recommendations}
                totalClients={rowLabels.length}
                totalVisits={totalVisits}
              />

              <div className="flex justify-between">
                <Button onClick={prevStep} variant="outline" size="lg"><ArrowLeft className="h-5 w-5 mr-2" />Back</Button>
                <Button onClick={() => setCurrentStep(1)} variant="secondary" size="lg">New Analysis</Button>
              </div>
            </div>
          )}
        </div>
      </div>
    </Layout>
  );
}
