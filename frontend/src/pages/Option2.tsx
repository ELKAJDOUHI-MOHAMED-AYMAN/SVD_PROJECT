import { useState, useRef, useMemo } from "react";
import { Layout } from "@/components/layout/Layout";
import { MatrixEditor } from "@/components/analytics/MatrixEditor";
import { SingularValuesChart } from "@/components/analytics/SingularValuesChart";
import { VarianceChart } from "@/components/analytics/VarianceChart";
import { AnalysisSummaryCard } from "@/components/analytics/AnalysisSummaryCard";
import { PatternDetailedCard } from "@/components/analytics/PatternDetailedCard";
import { ProjectionsHourly } from "@/components/analytics/ProjectionsHourly";
import { HourlyVisualizationCarousel } from "@/components/analytics/HourlyVisualizationCarousel";
import { HourlyRecommendations, HourlyRecommendation } from "@/components/analytics/HourlyRecommendations";
import { StatCard } from "@/components/analytics/StatCard";
import { Button } from "@/components/ui/button";
import { Slider } from "@/components/ui/slider";
import { api, Option2Response } from "@/lib/api";
import { importFile, downloadCSV } from "@/lib/importExport";
import { demoDataOption2 } from "@/data/demoData";
import {
    Clock, Calendar, TrendingUp, Users, ArrowRight, ArrowLeft,
    Play, Loader2, Timer, Download, Upload, FileSpreadsheet,
    AlertCircle, Lock, CheckCircle2, Sun, Moon
} from "lucide-react";
import { cn } from "@/lib/utils";

const steps = [
    { id: 1, title: "Data Input", description: "Hourly attendance" },
    { id: 2, title: "SVD Analysis", description: "Decomposition" },
    { id: 3, title: "Patterns", description: "Rush hours" },
    { id: 4, title: "Projections", description: "Load predictions" },
    { id: 5, title: "Visualizations", description: "Charts" },
    { id: 6, title: "Actions", description: "Recommendations" },
];

export default function Option2() {
    const [currentStep, setCurrentStep] = useState(1);
    const [maxReachedStep, setMaxReachedStep] = useState(1);
    const [isAnalyzing, setIsAnalyzing] = useState(false);
    const [isLoadingDemo, setIsLoadingDemo] = useState(false);
    const [isImporting, setIsImporting] = useState(false);
    const [data, setData] = useState(demoDataOption2.data);
    const [rowLabels, setRowLabels] = useState(demoDataOption2.jours);
    const [colLabels, setColLabels] = useState(demoDataOption2.heures);
    const [selectedK, setSelectedK] = useState(2);
    const [analysis, setAnalysis] = useState<Option2Response | null>(null);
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
            const demo = await api.getDemo(2);
            setData(demo.data);
            setRowLabels(demo.jours || []);
            setColLabels(demo.heures || []);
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
        downloadCSV(data, rowLabels, colLabels, 'days_hours.csv');
    };

    const runAnalysis = async () => {
        setIsAnalyzing(true);
        setError(null);
        try {
            const result = await api.analyzeOption2({ data, jours: rowLabels, heures: colLabels, k: selectedK });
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
    const totalCovers = data.flat().reduce((a, b) => a + b, 0);
    const avgPerSlot = data.length && data[0].length ? (totalCovers / (data.length * data[0].length)).toFixed(0) : "0";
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

    // Hour totals
    const hourTotals = useMemo(() =>
        colLabels.map((hour, idx) => ({
            hour,
            total: data.reduce((sum, row) => sum + (row[idx] || 0), 0)
        })).sort((a, b) => b.total - a.total)
        , [data, colLabels]);

    const peakHours = hourTotals.slice(0, 3).map(h => h.hour);
    const slowHours = hourTotals.slice(-3).map(h => h.hour);

    // Key findings
    const keyFindings = useMemo(() => {
        if (!analysis) return [];
        const findings: { type: "success" | "info" | "warning"; text: string }[] = [];

        if (svdAnalysis && svdAnalysis.variance_cumulee[selectedK - 1] >= 80) {
            findings.push({
                type: "success",
                text: `The selected ${selectedK} components capture ${svdAnalysis.variance_cumulee[selectedK - 1].toFixed(1)}% of temporal variance.`
            });
        }

        if (peakHours.length > 0) {
            findings.push({
                type: "info",
                text: `Peak hours identified: ${peakHours.join(", ")} - optimize staffing here.`
            });
        }

        // Check for lunch vs dinner patterns
        const lunchTotal = ["12h", "13h", "14h"].reduce((sum, h) => {
            const idx = colLabels.indexOf(h);
            return idx >= 0 ? sum + data.reduce((s, row) => s + (row[idx] || 0), 0) : sum;
        }, 0);
        const dinnerTotal = ["19h", "20h", "21h"].reduce((sum, h) => {
            const idx = colLabels.indexOf(h);
            return idx >= 0 ? sum + data.reduce((s, row) => s + (row[idx] || 0), 0) : sum;
        }, 0);

        if (lunchTotal > dinnerTotal * 1.5) {
            findings.push({ type: "warning", text: "Strong lunch dominance - consider dinner promotions." });
        } else if (dinnerTotal > lunchTotal * 1.5) {
            findings.push({ type: "warning", text: "Strong dinner dominance - lunch may need attention." });
        }

        return findings;
    }, [analysis, svdAnalysis, selectedK, peakHours, colLabels, data]);

    // Enhanced patterns with meaningful names and real calculations
    const enhancedPatterns = useMemo(() => {
        return patterns.map((p, idx) => {
            const isLunch = p.nom.toLowerCase().includes("midi") || p.nom.toLowerCase().includes("lunch");
            const isDinner = p.nom.toLowerCase().includes("soir") || p.nom.toLowerCase().includes("dinner") || p.nom.toLowerCase().includes("evening");
            const isAfternoon = p.nom.toLowerCase().includes("creux") || p.nom.toLowerCase().includes("après") || p.nom.toLowerCase().includes("afternoon");
            const isPrimary = idx === 0;

            // Generate meaningful pattern title based on importance and type
            let patternTitle = "";
            let patternEmoji = p.emoji;
            let patternDescription = "";

            if (isPrimary) {
                patternTitle = isLunch ? "🔥 Main Lunch Rush Window" : isDinner ? "🔥 Main Dinner Rush Window" : "🔥 Main Rush Profile";
                patternDescription = isLunch
                    ? "High and recurring affluence concentrated around midday service. This represents your primary traffic driver."
                    : isDinner
                        ? "High and recurring affluence concentrated around evening service. This represents your primary traffic driver."
                        : "Primary high-traffic pattern identified via SVD decomposition.";
                patternEmoji = "🟥";
            } else {
                patternTitle = isLunch
                    ? "⏱️ Secondary Lunch Peak"
                    : isDinner
                        ? "⏱️ Secondary Evening Peak"
                        : isAfternoon
                            ? "😴 Low-Traffic Afternoon Window"
                            : `⏱️ Secondary Rush Profile #${idx}`;
                patternDescription = isPrimary
                    ? "High recurring load representing the structural rhythm of your restaurant."
                    : "Smaller, irregular peaks often linked to special days or events. Non-structural rush, should not drive permanent decisions.";
                patternEmoji = isAfternoon ? "🟨" : "🟧";
            }

            // Get pattern hours and calculate their metrics
            const patternHours = p.heures || [];
            const patternDays = p.jours || [];

            // Calculate total visits for this pattern's hours
            let patternTotalVisits = 0;
            patternHours.forEach(hour => {
                const hourIdx = colLabels.indexOf(hour);
                if (hourIdx >= 0) {
                    patternTotalVisits += data.reduce((sum, row) => sum + (row[hourIdx] || 0), 0);
                }
            });

            // Build members list from hours
            const members = patternHours.map(item => {
                const itemIdx = colLabels.indexOf(item);
                let visits = 0;
                if (itemIdx >= 0) {
                    visits = data.reduce((sum, row) => sum + (row[itemIdx] || 0), 0);
                }
                const avgVisitsInPattern = patternTotalVisits / Math.max(patternHours.length, 1);
                return {
                    name: item,
                    visits,
                    loyaltyScore: Math.min(100, Math.round((visits / Math.max(avgVisitsInPattern, 1)) * 100))
                };
            });

            // Calculate average visits per hour in this pattern
            const averageVisitsInPattern = patternHours.length > 0 ? patternTotalVisits / patternHours.length : 0;

            // Build day distribution chart
            const dayDistribution = rowLabels.map((day, dayIdx) => {
                let total = 0;
                patternHours.forEach(hour => {
                    const hourIdx = colLabels.indexOf(hour);
                    if (hourIdx >= 0) total += data[dayIdx]?.[hourIdx] || 0;
                });
                return { name: day.substring(0, 3), value: total };
            });

            // Identify key hours (top contributors)
            const keyHours = [...members].sort((a, b) => b.visits - a.visits).slice(0, 4).map(m => m.name);

            // Operational meaning based on pattern type
            const operationalMeaning = isPrimary
                ? "This pattern represents the structural load of your restaurant. Staffing and inventory decisions should be driven by this pattern."
                : isAfternoon
                    ? "Non-structural downtime window. Consider reduced staffing or promotional activities during these hours."
                    : "Secondary pattern with variable occurrence. Monitor but don't over-optimize for this pattern.";

            return {
                ...p,
                title: patternTitle,
                emoji: patternEmoji,
                description: patternDescription,
                members,
                memberLabel: "Hours",
                dayDistribution,
                keyHours,
                operationalMeaning,
                whatItMeans: isPrimary
                    ? `This is your restaurant's primary traffic driver, capturing ${(p.importance_percent || 0).toFixed(1)}% of temporal variance.`
                    : `Secondary pattern accounting for ${(p.importance_percent || 0).toFixed(1)}% of variance. Less critical for planning.`,
                whyItMatters: isLunch
                    ? "Quick service and table turnover are critical during lunch rush."
                    : isDinner
                        ? "Service quality and ambiance matter more during dinner service."
                        : isAfternoon
                            ? "This low-traffic period offers opportunities for prep work or promotions."
                            : "Understanding this pattern helps optimize off-peak operations.",
                businessImpact: `This pattern accounts for ${(p.importance_percent || 0).toFixed(1)}% of temporal variance. ${isPrimary ? "Major revenue driver." : "Minor impact on overall revenue."}`,
                suggestedActions: isPrimary
                    ? [
                        { action: `Staff reinforcement during ${keyHours.slice(0, 2).join(" - ")}`, priority: "high" as const },
                        { action: "Faster service flow and table management", priority: "high" as const },
                        { action: "Stock anticipation for peak items", priority: "medium" as const },
                        { action: "Queue management system", priority: "medium" as const }
                    ]
                    : isAfternoon
                        ? [
                            { action: "Reduce staffing during slow hours", priority: "medium" as const },
                            { action: "Consider happy hour promotions", priority: "low" as const },
                            { action: "Use for prep work and training", priority: "medium" as const }
                        ]
                        : [
                            { action: "Monitor for emerging patterns", priority: "low" as const },
                            { action: "Keep flexible staffing available", priority: "medium" as const },
                            { action: "Track if pattern grows in importance", priority: "low" as const }
                        ],
                variant: isPrimary ? "primary" as const : isAfternoon ? "accent" as const : "secondary" as const,
                totalVisits: patternTotalVisits,
                averageVisits: averageVisitsInPattern,
                percentage: p.importance_percent || 0
            };
        });
    }, [patterns, colLabels, rowLabels, data]);

    // Recommendations
    const recommendations: HourlyRecommendation[] = useMemo(() => {
        if (!analysis) return [];

        const recs: HourlyRecommendation[] = [];

        // Critical: Peak Hour Staffing
        recs.push({
            id: "peak-staff",
            priority: "critical",
            category: "workforce",
            title: "Reinforce Staff During Peak Hours",
            description: `SVD analysis identifies ${peakHours.join(", ")} as structural peak hours. These periods require maximum staffing to maintain service quality.`,
            impact: "Proper staffing during peaks can reduce wait times by 30-40% and increase customer satisfaction scores significantly.",
            actions: [
                { text: `Schedule maximum staff during ${peakHours[0] || "peak hours"}` },
                { text: "Assign experienced servers to high-traffic periods" },
                { text: "Pre-position kitchen staff 30 minutes before rush" },
                { text: "Have backup staff on-call for unexpectedly busy periods" }
            ],
            metrics: [
                { label: "Peak Hours", value: peakHours.length },
                { label: "Peak Traffic", value: hourTotals[0]?.total || 0 },
                { label: "Variance Captured", value: `${svdAnalysis?.variance_cumulee?.[selectedK - 1]?.toFixed(0) || 0}%` }
            ],
            chartData: hourTotals.slice(0, 6).map(h => ({ name: h.hour.replace("h", ""), value: h.total })),
            chartType: "bar",
            confidence: 90
        });

        // High: Reduce Slow Hour Costs
        recs.push({
            id: "slow-optimize",
            priority: "high",
            category: "workforce",
            title: "Optimize Slow Hour Staffing",
            description: `Hours ${slowHours.join(", ")} show consistently low traffic. Reduce operational costs by adjusting staffing levels during these periods.`,
            impact: "Right-sizing staff during slow periods can reduce labor costs by 15-20% while maintaining service standards.",
            actions: [
                { text: "Reduce staff to minimum during 15h-17h" },
                { text: "Use slow periods for prep work and training" },
                { text: "Consider flex scheduling for mid-afternoon" },
                { text: "Cross-train staff for multi-role flexibility" }
            ],
            metrics: [
                { label: "Slow Hours", value: slowHours.length },
                { label: "Min Traffic", value: hourTotals[hourTotals.length - 1]?.total || 0 },
                { label: "Savings Potential", value: "15-20%" }
            ],
            chartData: hourTotals.slice(-5).reverse().map(h => ({ name: h.hour.replace("h", ""), value: h.total })),
            chartType: "bar",
            confidence: 85
        });

        // Medium: Scheduling optimization
        recs.push({
            id: "scheduling",
            priority: "medium",
            category: "scheduling",
            title: "Optimize Opening Hours Strategy",
            description: "Align operating hours with SVD-identified demand patterns to maximize efficiency and customer satisfaction.",
            impact: "Strategic scheduling based on temporal patterns can improve resource utilization by 25% and reduce waste.",
            actions: [
                { text: "Open 30 minutes before first peak" },
                { text: "Consider early close on low-demand days" },
                { text: "Extend hours on high-demand evenings" },
                { text: "Implement split-shift scheduling" }
            ],
            metrics: [
                { label: "Days Analyzed", value: rowLabels.length },
                { label: "Hours Covered", value: colLabels.length },
                { label: "Patterns Found", value: patterns.length }
            ],
            chartData: rowLabels.map((day, idx) => ({
                name: day.substring(0, 3),
                value: data[idx]?.reduce((a, b) => a + b, 0) || 0
            })),
            chartType: "bar",
            confidence: 78
        });

        // Medium: Lunch vs Dinner Strategy
        const lunchHours = ["12h", "13h", "14h"];
        const dinnerHours = ["19h", "20h", "21h"];
        const lunchTotal = lunchHours.reduce((sum, h) => {
            const idx = colLabels.indexOf(h);
            return idx >= 0 ? sum + data.reduce((s, row) => s + (row[idx] || 0), 0) : sum;
        }, 0);
        const dinnerTotal = dinnerHours.reduce((sum, h) => {
            const idx = colLabels.indexOf(h);
            return idx >= 0 ? sum + data.reduce((s, row) => s + (row[idx] || 0), 0) : sum;
        }, 0);

        recs.push({
            id: "lunch-dinner",
            priority: "medium",
            category: "operations",
            title: "Lunch vs Dinner Service Strategy",
            description: `Lunch service accounts for ${lunchTotal} covers while dinner sees ${dinnerTotal}. Tailor service approaches for each.`,
            impact: "Differentiated service strategies can improve both speed (lunch) and satisfaction (dinner) metrics.",
            actions: [
                { text: "Lunch: Focus on speed and efficiency" },
                { text: "Dinner: Emphasize experience and quality" },
                { text: "Different menu layouts for each service" },
                { text: "Train staff on service style transitions" }
            ],
            metrics: [
                { label: "Lunch Covers", value: lunchTotal },
                { label: "Dinner Covers", value: dinnerTotal },
                { label: "Ratio", value: `${((lunchTotal / (dinnerTotal || 1)) * 100).toFixed(0)}%` }
            ],
            chartData: [
                { name: "Lunch", value: lunchTotal },
                { name: "Dinner", value: dinnerTotal }
            ],
            chartType: "bar",
            confidence: 82
        });

        // Low: Reservation System
        recs.push({
            id: "reservations",
            priority: "low",
            category: "flow",
            title: "Implement Smart Reservation System",
            description: "Use temporal patterns to guide reservation slots and manage walk-in expectations during peak periods.",
            impact: "Reservation management can smooth demand curves and improve kitchen efficiency by 20%.",
            actions: [
                { text: "Open reservations for dinner peak times" },
                { text: "Limit reservations during lunch for speed" },
                { text: "Create waitlist system for peak hours" },
                { text: "Use SMS confirmations to reduce no-shows" }
            ],
            metrics: [
                { label: "Peak Periods", value: peakHours.length },
                { label: "Total Covers", value: totalCovers },
                { label: "Avg/Slot", value: avgPerSlot }
            ],
            chartData: (svdAnalysis?.variance_cumulee || []).slice(0, 5).map((v, i) => ({
                name: `k=${i + 1}`,
                value: v
            })),
            chartType: "area",
            confidence: 70
        });

        return recs;
    }, [analysis, peakHours, slowHours, hourTotals, svdAnalysis, selectedK, patterns, rowLabels, colLabels, data, totalCovers, avgPerSlot]);

    return (
        <Layout>
            <div className="container py-8">
                {/* Header */}
                <div className="mb-8">
                    <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-secondary/10 text-secondary text-sm font-medium mb-4">
                        <Clock className="h-4 w-4" />
                        Peak Hours & Load Analysis
                    </div>
                    <h1 className="text-3xl md:text-4xl font-bold mb-2">
                        Optimize Your Operating Schedule
                    </h1>
                    <p className="text-muted-foreground text-lg">
                        Analyze temporal patterns using SVD to optimize staffing and maximize efficiency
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
                            const isCompleted = step.id < currentStep && step.id <= maxReachedStep;

                            return (
                                <button
                                    key={step.id}
                                    onClick={() => handleStepClick(step.id)}
                                    disabled={isLocked}
                                    className={cn(
                                        "flex items-center gap-3 px-4 py-3 rounded-xl transition-all min-w-fit",
                                        isCurrent && "bg-secondary/10 ring-2 ring-secondary",
                                        isCompleted && "bg-emerald-500/10",
                                        isLocked && "opacity-50 cursor-not-allowed",
                                        !isLocked && !isCurrent && "hover:bg-muted"
                                    )}
                                >
                                    <div className={cn(
                                        "w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold",
                                        isCurrent && "bg-secondary text-white",
                                        isCompleted && "bg-emerald-500 text-white",
                                        isLocked && "bg-muted text-muted-foreground",
                                        !isCurrent && !isCompleted && !isLocked && "bg-muted-foreground/20"
                                    )}>
                                        {isLocked ? <Lock className="w-4 h-4" /> : isCompleted ? <CheckCircle2 className="w-4 h-4" /> : step.id}
                                    </div>
                                    <div className="text-left">
                                        <div className={cn("font-semibold text-sm", isCurrent && "text-secondary")}>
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
                                <StatCard title="Total Covers" value={totalCovers} icon={TrendingUp} variant="secondary" />
                                <StatCard title="Avg/Slot" value={avgPerSlot} icon={Users} />
                                <StatCard title="Days" value={rowLabels.length} icon={Calendar} variant="primary" />
                                <StatCard title="Hours" value={colLabels.length} icon={Timer} variant="accent" />
                            </div>

                            <div className="glass-card p-6 rounded-xl border">
                                <div className="flex items-center justify-between mb-4 flex-wrap gap-2">
                                    <h2 className="text-xl font-semibold flex items-center gap-2">
                                        <Clock className="h-5 w-5 text-secondary" />
                                        Hourly Attendance Matrix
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
                                    Enter covers per day and hour. Rows = days, columns = hours.
                                </p>
                                <MatrixEditor data={data} rowLabels={rowLabels} colLabels={colLabels} onDataChange={handleDataChange} rowLabelTitle="Days" colLabelTitle="Hours" />
                            </div>

                            <div className="flex justify-end">
                                <Button onClick={runAnalysis} variant="secondary" size="lg" disabled={isAnalyzing || totalCovers === 0}>
                                    {isAnalyzing ? <><Loader2 className="h-5 w-5 mr-2 animate-spin" />Analyzing...</> : <><Play className="h-5 w-5 mr-2" />Run SVD Analysis</>}
                                </Button>
                            </div>
                        </div>
                    )}

                    {/* Step 2: SVD Analysis */}
                    {currentStep === 2 && (
                        <div className="space-y-6 animate-fade-up">
                            <AnalysisSummaryCard
                                totalItems={totalCovers}
                                itemLabel="covers"
                                rows={rowLabels.length}
                                rowLabel="days"
                                cols={colLabels.length}
                                colLabel="hours"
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
                                    <TrendingUp className="h-5 w-5 text-secondary" />
                                    Component Selection
                                </h3>
                                <div className="flex items-center gap-4">
                                    <span className="text-sm w-16 font-bold text-secondary">k = {selectedK}</span>
                                    <Slider value={[selectedK]} onValueChange={([v]) => setSelectedK(v)} min={1} max={Math.min(rowLabels.length, colLabels.length)} step={1} className="flex-1" />
                                </div>
                                <p className="text-sm text-muted-foreground mt-4">
                                    Capturing <span className="font-bold text-secondary">{svdAnalysis?.variance_cumulee?.[selectedK - 1]?.toFixed(1) || "—"}%</span> of temporal variance with {selectedK} component{selectedK > 1 ? "s" : ""}.
                                </p>
                            </div>

                            <div className="flex justify-between">
                                <Button onClick={prevStep} variant="outline" size="lg"><ArrowLeft className="h-5 w-5 mr-2" />Back</Button>
                                <Button onClick={nextStep} variant="secondary" size="lg">Discover Patterns<ArrowRight className="h-5 w-5 ml-2" /></Button>
                            </div>
                        </div>
                    )}

                    {/* Step 3: Patterns */}
                    {currentStep === 3 && (
                        <div className="space-y-6 animate-fade-up">
                            <div className="text-center mb-8">
                                <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-secondary/10 text-secondary text-sm font-medium mb-4">
                                    <Clock className="h-4 w-4" />
                                    Temporal Patterns
                                </div>
                                <h2 className="text-2xl font-bold mb-2">Rush Hour Patterns</h2>
                                <p className="text-muted-foreground">Key temporal patterns discovered via SVD analysis</p>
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
                                        memberLabel={p.memberLabel || "Hours"}
                                        dayDistribution={p.dayDistribution}
                                        suggestedActions={p.suggestedActions}
                                        variant={p.variant}
                                        totalVisits={p.totalVisits}
                                        averageVisits={p.averageVisits}
                                    />
                                )) : <p className="col-span-2 text-center text-muted-foreground">Run analysis to see patterns.</p>}
                            </div>

                            {analysis?.heures_pointe && (
                                <div className="grid md:grid-cols-2 gap-6">
                                    <div className="glass-card p-6 rounded-xl border bg-gradient-to-br from-orange-500/10 to-transparent">
                                        <h3 className="font-semibold mb-4 flex items-center gap-2">
                                            <Sun className="h-5 w-5 text-orange-500" />
                                            Peak Hours
                                        </h3>
                                        <div className="space-y-2">
                                            {analysis.heures_pointe.slice(0, 5).map((h) => (
                                                <div key={h.heure} className="flex justify-between p-2 rounded-lg bg-background/50">
                                                    <span className="font-medium">{h.heure}</span>
                                                    <span className="font-bold text-orange-500">{h.total} covers</span>
                                                </div>
                                            ))}
                                        </div>
                                    </div>
                                    {analysis.heures_creuses && (
                                        <div className="glass-card p-6 rounded-xl border">
                                            <h3 className="font-semibold mb-4 flex items-center gap-2">
                                                <Moon className="h-5 w-5 text-blue-500" />
                                                Slow Hours
                                            </h3>
                                            <div className="space-y-2">
                                                {analysis.heures_creuses.slice(0, 5).map((h) => (
                                                    <div key={h.heure} className="flex justify-between p-2 rounded-lg bg-background/50">
                                                        <span className="font-medium">{h.heure}</span>
                                                        <span className="text-muted-foreground">{h.total} covers</span>
                                                    </div>
                                                ))}
                                            </div>
                                        </div>
                                    )}
                                </div>
                            )}

                            <div className="flex justify-between">
                                <Button onClick={prevStep} variant="outline" size="lg"><ArrowLeft className="h-5 w-5 mr-2" />Back</Button>
                                <Button onClick={nextStep} variant="secondary" size="lg">View Projections<ArrowRight className="h-5 w-5 ml-2" /></Button>
                            </div>
                        </div>
                    )}

                    {/* Step 4: Projections */}
                    {currentStep === 4 && (
                        <div className="space-y-6 animate-fade-up">
                            <ProjectionsHourly
                                originalMatrix={data}
                                reconstructedMatrix={reconstructedMatrix}
                                rowLabels={rowLabels}
                                colLabels={colLabels}
                                U={U}
                                V={V}
                                singularValues={singularValues}
                                selectedK={selectedK}
                                varianceExplained={svdAnalysis?.variance_cumulee?.[selectedK - 1] || 0}
                            />
                            <div className="flex justify-between">
                                <Button onClick={prevStep} variant="outline" size="lg"><ArrowLeft className="h-5 w-5 mr-2" />Back</Button>
                                <Button onClick={nextStep} variant="secondary" size="lg">Explore Visualizations<ArrowRight className="h-5 w-5 ml-2" /></Button>
                            </div>
                        </div>
                    )}

                    {/* Step 5: Visualizations */}
                    {currentStep === 5 && (
                        <div className="space-y-6 animate-fade-up">
                            <div className="text-center mb-8">
                                <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-secondary/10 text-secondary text-sm font-medium mb-4">
                                    <TrendingUp className="h-4 w-4" />
                                    Interactive Visualizations
                                </div>
                                <h2 className="text-2xl font-bold mb-2">Explore Your Temporal Data</h2>
                                <p className="text-muted-foreground">Swipe through different visualizations of your SVD analysis</p>
                            </div>

                            <HourlyVisualizationCarousel
                                data={data}
                                rowLabels={rowLabels}
                                colLabels={colLabels}
                                U={U}
                                V={V}
                                singularValues={singularValues}
                            />

                            <div className="flex justify-between">
                                <Button onClick={prevStep} variant="outline" size="lg"><ArrowLeft className="h-5 w-5 mr-2" />Back</Button>
                                <Button onClick={nextStep} variant="secondary" size="lg">Get Recommendations<ArrowRight className="h-5 w-5 ml-2" /></Button>
                            </div>
                        </div>
                    )}

                    {/* Step 6: Recommendations */}
                    {currentStep === 6 && (
                        <div className="space-y-6 animate-fade-up">
                            <HourlyRecommendations
                                recommendations={recommendations}
                                totalCovers={totalCovers}
                                peakHours={peakHours}
                                slowHours={slowHours}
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
