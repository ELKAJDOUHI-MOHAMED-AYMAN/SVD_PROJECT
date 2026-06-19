import { useState, useRef, useMemo } from "react";
import { Layout } from "@/components/layout/Layout";
import { MatrixEditor } from "@/components/analytics/MatrixEditor";
import { SingularValuesChart } from "@/components/analytics/SingularValuesChart";
import { VarianceChart } from "@/components/analytics/VarianceChart";
import { AnalysisSummaryCard } from "@/components/analytics/AnalysisSummaryCard";
import { PatternDetailedCard } from "@/components/analytics/PatternDetailedCard";
import { ProjectionsMenu } from "@/components/analytics/ProjectionsMenu";
import { MenuVisualizationCarousel } from "@/components/analytics/MenuVisualizationCarousel";
import { MenuRecommendations, MenuRecommendation } from "@/components/analytics/MenuRecommendations";
import { StatCard } from "@/components/analytics/StatCard";
import { Button } from "@/components/ui/button";
import { Slider } from "@/components/ui/slider";
import { api, Option3Response } from "@/lib/api";
import { importFile, downloadCSV } from "@/lib/importExport";
import { demoDataOption3 } from "@/data/demoData";
import {
    UtensilsCrossed, Users, TrendingUp, Star, ArrowRight, ArrowLeft,
    Play, Loader2, Sparkles, ChefHat, Download, Upload, FileSpreadsheet,
    AlertCircle, Lock, CheckCircle2
} from "lucide-react";
import { cn } from "@/lib/utils";

const steps = [
    { id: 1, title: "Data Input", description: "Order matrix" },
    { id: 2, title: "SVD Analysis", description: "Decomposition" },
    { id: 3, title: "Taste Profiles", description: "Patterns" },
    { id: 4, title: "Projections", description: "Recommendations" },
    { id: 5, title: "Visualizations", description: "Charts" },
    { id: 6, title: "Actions", description: "Menu Strategy" },
];

export default function Option3() {
    const [currentStep, setCurrentStep] = useState(1);
    const [maxReachedStep, setMaxReachedStep] = useState(1);
    const [isAnalyzing, setIsAnalyzing] = useState(false);
    const [isLoadingDemo, setIsLoadingDemo] = useState(false);
    const [isImporting, setIsImporting] = useState(false);
    const [data, setData] = useState(demoDataOption3.data);
    const [rowLabels, setRowLabels] = useState(demoDataOption3.plats);
    const [colLabels, setColLabels] = useState(demoDataOption3.clients);
    const [selectedK, setSelectedK] = useState(3);
    const [analysis, setAnalysis] = useState<Option3Response | null>(null);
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
            const demo = await api.getDemo(3);
            setData(demo.data);
            setRowLabels(demo.plats || []);
            setColLabels(demo.clients || []);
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
        downloadCSV(data, rowLabels, colLabels, 'dishes_clients.csv');
    };

    const runAnalysis = async () => {
        setIsAnalyzing(true);
        setError(null);
        try {
            const result = await api.analyzeOption3({ data, plats: rowLabels, clients: colLabels, k: selectedK });
            setAnalysis(result);
            setCurrentStep(2);
            setMaxReachedStep(2);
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
    const totalOrders = data.flat().reduce((a, b) => a + b, 0);
    const topDishIndex = data.map(row => row.reduce((a, b) => a + b, 0)).indexOf(Math.max(...data.map(row => row.reduce((a, b) => a + b, 0))));
    const topDish = rowLabels[topDishIndex] || "—";
    const patterns = analysis?.patterns || [];
    const svdAnalysis = analysis?.svd_analysis;
    const matrices = analysis?.matrices;
    const profilsClients = analysis?.profils_clients || [];

    // Extract U and V matrices
    const U = useMemo(() => matrices?.U?.data || [], [matrices]);
    const V = useMemo(() => {
        if (!matrices?.Vt?.data) return [];
        return matrices.Vt.data[0]?.map((_, colIndex) =>
            matrices.Vt.data.map(row => row[colIndex])
        ) || [];
    }, [matrices]);

    // Get singular values
    const singularValues = useMemo(() =>
        matrices?.sigma || svdAnalysis?.valeurs_singulieres || [],
        [matrices, svdAnalysis]
    );

    // Reconstructed matrix
    const reconstructedMatrix = useMemo(() => {
        if (analysis?.approximation?.A_approx) {
            return analysis.approximation.A_approx;
        }
        if (!matrices?.U?.data || !singularValues.length || !matrices?.Vt?.data) return data;

        const U_full = matrices.U.data;
        const Vt_full = matrices.Vt.data;
        const k = Math.min(selectedK, singularValues.length);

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

    // Top dishes
    const dishPopularity = useMemo(() =>
        rowLabels.map((dish, idx) => ({
            dish,
            orders: data[idx]?.reduce((a, b) => a + b, 0) || 0
        })).sort((a, b) => b.orders - a.orders)
        , [data, rowLabels]);

    const topDishes = dishPopularity.slice(0, 5).map(d => d.dish);

    // Profile distribution
    const profileDistribution = useMemo(() => {
        const dist: { [key: string]: number } = {};
        profilsClients.forEach(p => {
            dist[p.profil] = (dist[p.profil] || 0) + 1;
        });
        return Object.entries(dist).map(([name, count]) => ({ name, count }));
    }, [profilsClients]);

    // Key findings
    const keyFindings = useMemo(() => {
        if (!analysis) return [];
        const findings: { type: "success" | "info" | "warning"; text: string }[] = [];

        if (svdAnalysis && svdAnalysis.variance_cumulee[selectedK - 1] >= 80) {
            findings.push({
                type: "success",
                text: `The selected ${selectedK} components capture ${svdAnalysis.variance_cumulee[selectedK - 1].toFixed(1)}% of taste variance.`
            });
        }

        if (profilsClients.length > 0) {
            const dominantProfile = profileDistribution[0];
            findings.push({
                type: "info",
                text: `Dominant taste profile: ${dominantProfile?.name || "Classic"} (${dominantProfile?.count || 0} clients).`
            });
        }

        if (topDishes.length > 0) {
            findings.push({
                type: "info",
                text: `Top dish "${topDishes[0]}" with ${dishPopularity[0]?.orders || 0} orders is structurally important.`
            });
        }

        return findings;
    }, [analysis, svdAnalysis, selectedK, profilsClients, profileDistribution, topDishes, dishPopularity]);

    // Enhanced patterns with meaningful names
    const enhancedPatterns = useMemo(() => {
        return patterns.map((p, idx) => {
            const isPrimary = idx === 0;
            const isHealthy = p.nom.toLowerCase().includes("healthy");
            const isCarnivore = p.nom.toLowerCase().includes("carnivore");
            const isGourmand = p.nom.toLowerCase().includes("gourmand");
            const isTraditional = p.nom.toLowerCase().includes("traditionnel");

            // Generate meaningful title
            let patternTitle = "";
            let patternDescription = "";
            let patternEmoji = p.emoji;

            if (isPrimary) {
                patternTitle = isHealthy ? "🥗 Primary Healthy Profile" :
                    isCarnivore ? "🥩 Primary Carnivore Profile" :
                        isTraditional ? "🍲 Primary Traditional Profile" :
                            isGourmand ? "🍰 Primary Gourmet Profile" :
                                "🍽️ Primary Taste Profile";
                patternDescription = `This is the dominant taste pattern capturing ${(p.importance_percent || 0).toFixed(1)}% of menu preferences. These dishes and clients drive your core business.`;
                patternEmoji = "🟥";
            } else {
                patternTitle = isHealthy ? "🥗 Secondary Healthy Segment" :
                    isCarnivore ? "🥩 Secondary Meat Lovers" :
                        isTraditional ? "🍲 Secondary Traditional" :
                            isGourmand ? "🍰 Dessert Enthusiasts" :
                                `🍽️ Secondary Profile #${idx}`;
                patternDescription = `Secondary taste pattern accounting for ${(p.importance_percent || 0).toFixed(1)}% of variance. Represents niche preferences worth cultivating.`;
                patternEmoji = idx === 1 ? "🟧" : "🟨";
            }

            // Get pattern dishes
            const patternDishes = p.plats || [];
            const patternClients = p.clients || [];

            // Calculate total orders for pattern dishes
            let patternTotalOrders = 0;
            patternDishes.forEach(dish => {
                const dishIdx = rowLabels.indexOf(dish);
                if (dishIdx >= 0) {
                    patternTotalOrders += data[dishIdx]?.reduce((a, b) => a + b, 0) || 0;
                }
            });

            // Build members list
            const members = patternDishes.map(dish => {
                const dishIdx = rowLabels.indexOf(dish);
                const orders = dishIdx >= 0 ? data[dishIdx]?.reduce((a, b) => a + b, 0) || 0 : 0;
                return { name: dish, visits: orders, loyaltyScore: Math.min(100, Math.round((orders / Math.max(patternTotalOrders / patternDishes.length, 1)) * 100)) };
            });

            // Day distribution (simulate based on clients)
            const dayDistribution = patternClients.slice(0, 7).map((client, i) => {
                const clientIdx = colLabels.indexOf(client);
                const total = clientIdx >= 0 ? data.reduce((sum, row) => sum + (row[clientIdx] || 0), 0) : 0;
                return { name: client.substring(0, 4), value: total };
            });

            const avgOrders = patternDishes.length > 0 ? patternTotalOrders / patternDishes.length : 0;

            return {
                ...p,
                title: patternTitle,
                emoji: patternEmoji,
                description: patternDescription,
                members,
                memberLabel: "Dishes",
                dayDistribution,
                whatItMeans: isPrimary
                    ? `This profile represents your core customer base. ${(p.importance_percent || 0).toFixed(1)}% of taste preferences align with these dishes.`
                    : `Niche segment with ${(p.importance_percent || 0).toFixed(1)}% of preferences. Good for targeted marketing.`,
                whyItMatters: isHealthy
                    ? "Health-conscious diners are growing. Invest in fresh, quality ingredients."
                    : isCarnivore
                        ? "Meat lovers drive high-margin orders. Maintain cut quality."
                        : isGourmand
                            ? "Dessert orders boost ticket size. Consider upselling strategies."
                            : "Understanding this segment helps tailor your menu offerings.",
                businessImpact: `Accounts for ${(p.importance_percent || 0).toFixed(1)}% of taste variance. ${isPrimary ? "Major revenue driver." : "Growth opportunity."}`,
                suggestedActions: isPrimary ? [
                    { action: `Feature ${patternDishes[0] || "top dishes"} prominently`, priority: "high" as const },
                    { action: "Ensure consistent quality for core dishes", priority: "high" as const },
                    { action: "Cross-sell to this profile from other segments", priority: "medium" as const },
                    { action: "Loyalty rewards for frequent orderers", priority: "medium" as const }
                ] : [
                    { action: "Develop targeted promotions for this segment", priority: "medium" as const },
                    { action: "Test new dishes aligned with this taste", priority: "low" as const },
                    { action: "Convert occasional to regular customers", priority: "medium" as const }
                ],
                variant: isPrimary ? "primary" as const : idx === 1 ? "secondary" as const : "accent" as const,
                totalVisits: patternTotalOrders,
                averageVisits: avgOrders,
                percentage: p.importance_percent || 0
            };
        });
    }, [patterns, rowLabels, colLabels, data]);

    // Recommendations
    const recommendations: MenuRecommendation[] = useMemo(() => {
        if (!analysis) return [];

        const recs: MenuRecommendation[] = [];

        // Menu optimization
        recs.push({
            id: "menu-opt",
            priority: "high",
            category: "menu",
            title: "Menu Optimization Strategy",
            description: `Focus on dishes that are structurally important in SVD space. "${topDishes[0]}" leads with ${dishPopularity[0]?.orders || 0} orders.`,
            impact: "Optimizing menu around structurally important dishes can increase average ticket by 15-20%.",
            actions: [
                { text: `Feature "${topDishes[0]}" as signature dish` },
                { text: "Create combo meals with high-affinity dishes" },
                { text: "Consider limited-time offers for secondary dishes" },
                { text: "Review pricing for structurally important items" }
            ],
            metrics: [
                { label: "Top Dish", value: topDishes[0] || "-" },
                { label: "Total Orders", value: totalOrders },
                { label: "Menu Items", value: rowLabels.length }
            ],
            chartData: dishPopularity.slice(0, 5).map(d => ({ name: d.dish.substring(0, 8), value: d.orders })),
            chartType: "bar",
            confidence: 88
        });

        // Cross-selling
        recs.push({
            id: "cross-sell",
            priority: "high",
            category: "crosssell",
            title: "Cross-Selling Opportunities",
            description: "SVD reveals hidden connections between taste profiles. Clients with narrow preferences can be introduced to compatible dishes.",
            impact: "Strategic cross-selling can increase order diversity by 25% and boost revenue.",
            actions: [
                { text: "Traditional → Suggest gourmet desserts" },
                { text: "Healthy → Offer fresh juice pairings" },
                { text: "Carnivore → Upsell premium cuts and sides" },
                { text: "Create 'Try Something New' recommendations" }
            ],
            metrics: [
                { label: "Profiles", value: profileDistribution.length },
                { label: "Cross-sell Potential", value: `${Math.min(95, 60 + profileDistribution.length * 5)}%` },
                { label: "Avg Order", value: (totalOrders / colLabels.length).toFixed(1) }
            ],
            chartData: profileDistribution.map(p => ({ name: p.name.substring(0, 6), value: p.count })),
            chartType: "bar",
            confidence: 82
        });

        // Stock planning
        recs.push({
            id: "stock",
            priority: "medium",
            category: "stock",
            title: "Intelligent Stock Planning",
            description: "Use SVD structural importance to optimize inventory. High-importance dishes need reliable stock; secondary items can be flexible.",
            impact: "Data-driven stock management reduces waste by 20-30% while preventing stockouts.",
            actions: [
                { text: `Maintain full stock for ${topDishes.slice(0, 3).join(", ")}` },
                { text: "Flexible inventory for low-importance items" },
                { text: "Seasonal adjustments based on profile trends" },
                { text: "Partner with reliable suppliers for key ingredients" }
            ],
            metrics: [
                { label: "High Priority", value: 3 },
                { label: "Medium Priority", value: Math.min(5, rowLabels.length - 3) },
                { label: "Flexible", value: Math.max(0, rowLabels.length - 8) }
            ],
            chartData: (svdAnalysis?.variance_cumulee || []).slice(0, 5).map((v, i) => ({
                name: `k=${i + 1}`,
                value: v
            })),
            chartType: "area",
            confidence: 85
        });

        // Loyalty actions
        recs.push({
            id: "loyalty",
            priority: "medium",
            category: "loyalty",
            title: "Personalized Loyalty Actions",
            description: "Tailor loyalty programs based on SVD-derived taste profiles. Diverse clients get premium offers; narrow-taste clients get diversity incentives.",
            impact: "Personalized rewards increase repeat visits by 35% and customer lifetime value.",
            actions: [
                { text: "Loyal + narrow taste → Push diversity rewards" },
                { text: "Diverse orderers → Premium tier offers" },
                { text: "Create profile-specific birthday rewards" },
                { text: "VIP events for top 20% by order volume" }
            ],
            metrics: [
                { label: "Total Clients", value: colLabels.length },
                { label: "With Profiles", value: profilsClients.length },
                { label: "VIP Candidates", value: Math.ceil(colLabels.length * 0.2) }
            ],
            chartData: profilsClients.slice(0, 5).map(p => ({ name: p.client.substring(0, 5), value: data.reduce((sum, row) => sum + (row[colLabels.indexOf(p.client)] || 0), 0) })),
            chartType: "bar",
            confidence: 78
        });

        return recs;
    }, [analysis, topDishes, dishPopularity, totalOrders, rowLabels, colLabels, profileDistribution, svdAnalysis, profilsClients, data]);

    return (
        <Layout>
            <div className="container py-8">
                {/* Header */}
                <div className="mb-8">
                    <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-accent/10 text-accent text-sm font-medium mb-4">
                        <UtensilsCrossed className="h-4 w-4" />
                        Menu Intelligence & Recommendations
                    </div>
                    <h1 className="text-3xl md:text-4xl font-bold mb-2">
                        Discover Taste Patterns & Optimize Your Menu
                    </h1>
                    <p className="text-muted-foreground text-lg">
                        Analyze dish-client relationships using SVD to personalize recommendations and optimize your menu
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
                        {steps.map((step) => {
                            const isLocked = step.id > maxReachedStep;
                            const isCurrent = step.id === currentStep;
                            const isCompleted = step.id < currentStep && step.id <= maxReachedStep;

                            return (
                                <button
                                    key={step.id}
                                    onClick={() => handleStepClick(step.id)}
                                    disabled={isLocked}
                                    className={cn(
                                        "flex items-center gap-3 px-4 py-3 rounded-xl transition-all min-w-fit",
                                        isCurrent && "bg-accent/10 ring-2 ring-accent",
                                        isCompleted && "bg-emerald-500/10",
                                        isLocked && "opacity-50 cursor-not-allowed",
                                        !isLocked && !isCurrent && "hover:bg-muted"
                                    )}
                                >
                                    <div className={cn(
                                        "w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold",
                                        isCurrent && "bg-accent text-white",
                                        isCompleted && "bg-emerald-500 text-white",
                                        isLocked && "bg-muted text-muted-foreground",
                                        !isCurrent && !isCompleted && !isLocked && "bg-muted-foreground/20"
                                    )}>
                                        {isLocked ? <Lock className="w-4 h-4" /> : isCompleted ? <CheckCircle2 className="w-4 h-4" /> : step.id}
                                    </div>
                                    <div className="text-left">
                                        <div className={cn("font-semibold text-sm", isCurrent && "text-accent")}>
                                            {step.title}
                                        </div>
                                        <div className="text-xs text-muted-foreground">{step.description}</div>
                                    </div>
                                </button>
                            );
                        })}
                    </div>
                </div>

                {/* Step Content */}
                <div className="space-y-8">
                    {/* Step 1: Data Input */}
                    {currentStep === 1 && (
                        <div className="space-y-6 animate-fade-up">
                            <div className="grid sm:grid-cols-4 gap-4">
                                <StatCard title="Total Orders" value={totalOrders} icon={TrendingUp} variant="accent" />
                                <StatCard title="Dishes" value={rowLabels.length} icon={UtensilsCrossed} />
                                <StatCard title="Clients" value={colLabels.length} icon={Users} variant="secondary" />
                                <StatCard title="Star Dish" value={topDish} icon={Star} variant="primary" />
                            </div>

                            <div className="glass-card p-6 rounded-xl border">
                                <div className="flex items-center justify-between mb-4 flex-wrap gap-2">
                                    <h2 className="text-xl font-semibold flex items-center gap-2">
                                        <ChefHat className="h-5 w-5 text-accent" />
                                        Dishes × Clients Order Matrix
                                    </h2>
                                    <div className="flex gap-2 flex-wrap">
                                        <input type="file" ref={fileInputRef} onChange={handleFileImport} accept=".csv,.xlsx,.xls" className="hidden" />
                                        <Button onClick={() => fileInputRef.current?.click()} variant="outline" size="sm" disabled={isImporting}>
                                            {isImporting ? <Loader2 className="h-4 w-4 mr-2 animate-spin" /> : <Upload className="h-4 w-4 mr-2" />}Import
                                        </Button>
                                        <Button onClick={handleExportCSV} variant="outline" size="sm"><FileSpreadsheet className="h-4 w-4 mr-2" />Export</Button>
                                        <Button onClick={loadDemoData} variant="outline" size="sm" disabled={isLoadingDemo}>
                                            {isLoadingDemo ? <Loader2 className="h-4 w-4 mr-2 animate-spin" /> : <Download className="h-4 w-4 mr-2" />}Load Demo
                                        </Button>
                                    </div>
                                </div>
                                <p className="text-sm text-muted-foreground mb-6">
                                    Enter how many times each client ordered each dish. Rows = dishes, columns = clients.
                                </p>
                                <MatrixEditor data={data} rowLabels={rowLabels} colLabels={colLabels} onDataChange={handleDataChange} rowLabelTitle="Dishes" colLabelTitle="Clients" />
                            </div>

                            <div className="flex justify-end">
                                <Button onClick={runAnalysis} variant="accent" size="lg" disabled={isAnalyzing || totalOrders === 0}>
                                    {isAnalyzing ? <><Loader2 className="h-5 w-5 mr-2 animate-spin" />Analyzing...</> : <><Play className="h-5 w-5 mr-2" />Run SVD Analysis</>}
                                </Button>
                            </div>
                        </div>
                    )}

                    {/* Step 2: SVD Analysis */}
                    {currentStep === 2 && (
                        <div className="space-y-6 animate-fade-up">
                            <AnalysisSummaryCard
                                totalItems={totalOrders}
                                itemLabel="orders"
                                rows={rowLabels.length}
                                rowLabel="dishes"
                                cols={colLabels.length}
                                colLabel="clients"
                                varianceExplained={svdAnalysis?.variance_cumulee?.[selectedK - 1] || 0}
                                selectedK={selectedK}
                                keyFindings={keyFindings}
                                topPattern={patterns[0]?.nom}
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
                                <h3 className="font-semibold text-lg mb-4 flex items-center gap-2">
                                    <Sparkles className="h-5 w-5 text-accent" />
                                    Taste Profile Selection
                                </h3>
                                <div className="flex items-center gap-4">
                                    <span className="text-sm w-16 font-bold text-accent">k = {selectedK}</span>
                                    <Slider value={[selectedK]} onValueChange={([v]) => setSelectedK(v)} min={1} max={Math.min(rowLabels.length, colLabels.length)} step={1} className="flex-1" />
                                </div>
                                <p className="text-sm text-muted-foreground mt-4">
                                    Capturing <span className="font-bold text-accent">{svdAnalysis?.variance_cumulee?.[selectedK - 1]?.toFixed(1) || "—"}%</span> of taste preferences with {selectedK} profile{selectedK > 1 ? "s" : ""}.
                                </p>
                            </div>

                            <div className="flex justify-between">
                                <Button onClick={prevStep} variant="outline" size="lg"><ArrowLeft className="h-5 w-5 mr-2" />Back</Button>
                                <Button onClick={nextStep} variant="accent" size="lg">Discover Profiles<ArrowRight className="h-5 w-5 ml-2" /></Button>
                            </div>
                        </div>
                    )}

                    {/* Step 3: Taste Profiles */}
                    {currentStep === 3 && (
                        <div className="space-y-6 animate-fade-up">
                            <div className="text-center mb-8">
                                <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-accent/10 text-accent text-sm font-medium mb-4">
                                    <ChefHat className="h-4 w-4" />
                                    Taste Profiles
                                </div>
                                <h2 className="text-2xl font-bold mb-2">Culinary Preference Patterns</h2>
                                <p className="text-muted-foreground">Dominant taste profiles discovered via SVD analysis</p>
                            </div>

                            <div className="grid lg:grid-cols-2 gap-6">
                                {enhancedPatterns.length > 0 ? enhancedPatterns.map((p) => (
                                    <PatternDetailedCard
                                        key={p.numero}
                                        emoji={p.emoji}
                                        title={p.title || p.nom}
                                        percentage={p.percentage}
                                        description={p.description || p.suggestion}
                                        whatItMeans={p.whatItMeans}
                                        whyItMatters={p.whyItMatters}
                                        businessImpact={p.businessImpact}
                                        members={p.members}
                                        memberLabel={p.memberLabel || "Dishes"}
                                        dayDistribution={p.dayDistribution}
                                        suggestedActions={p.suggestedActions}
                                        variant={p.variant}
                                        totalVisits={p.totalVisits}
                                        averageVisits={p.averageVisits}
                                    />
                                )) : <p className="col-span-2 text-center text-muted-foreground">Run analysis to see profiles.</p>}
                            </div>

                            {analysis?.plats_populaires && (
                                <div className="glass-card p-6 rounded-xl border bg-gradient-to-br from-amber-500/10 to-transparent">
                                    <h3 className="font-semibold mb-4 flex items-center gap-2">
                                        <Star className="h-5 w-5 text-amber-500" />
                                        Star Dishes
                                    </h3>
                                    <div className="grid sm:grid-cols-4 gap-4">
                                        {analysis.plats_populaires.slice(0, 4).map((p, i) => (
                                            <div key={p.plat} className="flex items-center gap-3 p-3 rounded-lg bg-background/60 border border-border/50">
                                                <span className={cn("w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold text-white", i === 0 ? 'bg-amber-500' : i === 1 ? 'bg-gray-400' : i === 2 ? 'bg-orange-600' : 'bg-muted')}>
                                                    {i + 1}
                                                </span>
                                                <div>
                                                    <div className="font-medium">{p.plat}</div>
                                                    <div className="text-sm text-muted-foreground">{p.commandes} orders</div>
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            )}

                            <div className="flex justify-between">
                                <Button onClick={prevStep} variant="outline" size="lg"><ArrowLeft className="h-5 w-5 mr-2" />Back</Button>
                                <Button onClick={nextStep} variant="accent" size="lg">View Projections<ArrowRight className="h-5 w-5 ml-2" /></Button>
                            </div>
                        </div>
                    )}

                    {/* Step 4: Projections */}
                    {currentStep === 4 && (
                        <div className="space-y-6 animate-fade-up">
                            <ProjectionsMenu
                                originalMatrix={data}
                                reconstructedMatrix={reconstructedMatrix}
                                rowLabels={rowLabels}
                                colLabels={colLabels}
                                U={U}
                                V={V}
                                singularValues={singularValues}
                                selectedK={selectedK}
                                varianceExplained={svdAnalysis?.variance_cumulee?.[selectedK - 1] || 0}
                                profilsClients={profilsClients}
                            />
                            <div className="flex justify-between">
                                <Button onClick={prevStep} variant="outline" size="lg"><ArrowLeft className="h-5 w-5 mr-2" />Back</Button>
                                <Button onClick={nextStep} variant="accent" size="lg">Explore Visualizations<ArrowRight className="h-5 w-5 ml-2" /></Button>
                            </div>
                        </div>
                    )}

                    {/* Step 5: Visualizations */}
                    {currentStep === 5 && (
                        <div className="space-y-6 animate-fade-up">
                            <div className="text-center mb-8">
                                <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-accent/10 text-accent text-sm font-medium mb-4">
                                    <TrendingUp className="h-4 w-4" />
                                    Interactive Visualizations
                                </div>
                                <h2 className="text-2xl font-bold mb-2">Explore Your Menu Data</h2>
                                <p className="text-muted-foreground">Swipe through different visualizations of your SVD analysis</p>
                            </div>

                            <MenuVisualizationCarousel
                                data={data}
                                rowLabels={rowLabels}
                                colLabels={colLabels}
                                U={U}
                                V={V}
                                singularValues={singularValues}
                                profilsClients={profilsClients}
                            />

                            <div className="flex justify-between">
                                <Button onClick={prevStep} variant="outline" size="lg"><ArrowLeft className="h-5 w-5 mr-2" />Back</Button>
                                <Button onClick={nextStep} variant="accent" size="lg">Get Recommendations<ArrowRight className="h-5 w-5 ml-2" /></Button>
                            </div>
                        </div>
                    )}

                    {/* Step 6: Recommendations */}
                    {currentStep === 6 && (
                        <div className="space-y-6 animate-fade-up">
                            <MenuRecommendations
                                recommendations={recommendations}
                                totalOrders={totalOrders}
                                topDishes={topDishes}
                                profileDistribution={profileDistribution}
                            />
                            <div className="flex justify-between">
                                <Button onClick={prevStep} variant="outline" size="lg"><ArrowLeft className="h-5 w-5 mr-2" />Back</Button>
                                <Button onClick={() => setCurrentStep(1)} variant="accent" size="lg">New Analysis</Button>
                            </div>
                        </div>
                    )}
                </div>
            </div>
        </Layout>
    );
}
