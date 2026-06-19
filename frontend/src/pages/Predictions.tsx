import { useState, useEffect, useMemo } from "react";
import { Layout } from "@/components/layout/Layout";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { api, WeekPrediction, WeeklyStatus, weeksApi } from "@/lib/api";
import { StepWizard } from "@/components/analytics/StepWizard";
import { WeeklyProgress } from "@/components/analytics/WeeklyProgress";
import { HeatmapChart } from "@/components/analytics/HeatmapChart";
import {
    Brain, TrendingUp, Loader2, Calendar, Clock, Users,
    ChevronRight, ChevronLeft, Sparkles, AlertCircle, CheckCircle2,
    Database, Upload, BarChart3, Activity, Zap, ArrowUp, ArrowDown,
    Sun, Moon, Table, Eye, TrendingDown
} from "lucide-react";
import {
    BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip,
    ResponsiveContainer, Cell, LineChart, Line, AreaChart, Area,
    RadarChart, Radar, PolarGrid, PolarAngleAxis, PolarRadiusAxis,
    PieChart, Pie, Legend
} from "recharts";
import { toast } from "sonner";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { cn } from "@/lib/utils";

const STEPS = [
    { id: 1, title: "Import Data", description: "Load history" },
    { id: 2, title: "Train Model", description: "SVD + LSTM" },
    { id: 3, title: "Predictions", description: "Next week" },
];

const DAYS_FR = ["Lundi", "Mardi", "Mercredi", "Jeudi", "Vendredi", "Samedi", "Dimanche"];
const HOURS = ["11h", "12h", "13h", "14h", "19h", "20h", "21h", "22h"];

export default function Predictions() {
    const [currentStep, setCurrentStep] = useState(1);
    const [weeks, setWeeks] = useState<number[][][]>([]);
    const [isLoading, setIsLoading] = useState(false);
    const [isTraining, setIsTraining] = useState(false);
    const [isPredicting, setIsPredicting] = useState(false);
    const [isTrained, setIsTrained] = useState(false);
    const [prediction, setPrediction] = useState<WeekPrediction | null>(null);
    const [trainingResult, setTrainingResult] = useState<any>(null);
    const [lstmAvailable, setLstmAvailable] = useState<boolean | null>(null);
    const [storageAvailable, setStorageAvailable] = useState(true);
    const [weeklyStatus, setWeeklyStatus] = useState<WeeklyStatus | null>(null);
    const [dataMode, setDataMode] = useState<"storage" | "manual">("storage");
    const [showDataPreview, setShowDataPreview] = useState(false);

    // Check LSTM status on load
    useEffect(() => {
        api.getLSTMStatus()
            .then(status => {
                setLstmAvailable(status.available);
                setIsTrained(status.trained);
            })
            .catch(() => setLstmAvailable(false));

        weeksApi.getStatus()
            .then(status => {
                setStorageAvailable(true);
                setWeeklyStatus(status);
                if (status.lstm_trained) {
                    setIsTrained(true);
                }
            })
            .catch(() => setStorageAvailable(false));
    }, []);

    const handleStatusChange = (status: WeeklyStatus) => {
        setWeeklyStatus(status);
        if (status.lstm_trained) {
            setIsTrained(true);
        }
    };

    const handleWeeksReady = (count: number) => {
        setWeeks(Array(count).fill([[0]]));
    };

    // Computed stats for data preview
    const dataStats = useMemo(() => {
        if (weeks.length === 0) return null;

        const totalClients = weeks.reduce((sum, week) =>
            sum + week.reduce((wSum, day) =>
                wSum + day.reduce((dSum, h) => dSum + h, 0), 0), 0);

        const avgPerWeek = Math.round(totalClients / weeks.length);

        // Find busiest day across all weeks
        const dayTotals = DAYS_FR.map((_, dayIdx) =>
            weeks.reduce((sum, week) =>
                sum + (week[dayIdx]?.reduce((a, b) => a + b, 0) || 0), 0));
        const busiestDayIdx = dayTotals.indexOf(Math.max(...dayTotals));

        // Find peak hour
        const hourTotals = HOURS.map((_, hourIdx) =>
            weeks.reduce((sum, week) =>
                sum + week.reduce((wSum, day) => wSum + (day[hourIdx] || 0), 0), 0));
        const peakHourIdx = hourTotals.indexOf(Math.max(...hourTotals));

        return {
            totalClients,
            avgPerWeek,
            busiestDay: DAYS_FR[busiestDayIdx],
            peakHour: HOURS[peakHourIdx],
            weeksCount: weeks.length
        };
    }, [weeks]);

    // Manual file upload
    const handleManualFileUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
        const file = event.target.files?.[0];
        if (!file) return;

        setIsLoading(true);
        try {
            const content = await file.text();
            const rows = content.trim().split('\n');
            const header = rows[0].toLowerCase();
            const hasWeekColumn = header.includes('semaine');
            const startIdx = header.includes('jour') ? 1 : 0;

            const allDays: number[][] = [];

            for (let i = startIdx; i < rows.length; i++) {
                const line = rows[i].trim();
                if (!line) continue;

                const parts = line.split(/[,\t]+/);
                let values: number[] = [];

                if (hasWeekColumn) {
                    if (parts.length >= 10) {
                        values = parts.slice(2).map(v => parseFloat(v.trim()));
                    }
                } else {
                    if (parts.length >= 9) {
                        values = parts.slice(1).map(v => parseFloat(v.trim()));
                    }
                }

                if (values.length === 8 && values.every(v => !isNaN(v))) {
                    allDays.push(values);
                }
            }

            const sortedWeeks: number[][][] = [];
            for (let i = 0; i < allDays.length; i += 7) {
                const weekDays = allDays.slice(i, i + 7);
                if (weekDays.length === 7) {
                    sortedWeeks.push(weekDays);
                }
            }

            setWeeks(sortedWeeks);

            if (sortedWeeks.length === 0) {
                throw new Error("No complete weeks found in CSV");
            }
            if (sortedWeeks.length < 7) {
                toast.warning(`${sortedWeeks.length} weeks found. 7 minimum recommended.`);
            } else {
                toast.success(`${sortedWeeks.length} weeks detected`);
            }

            const result = await weeksApi.uploadHistoryManual(sortedWeeks);

            toast.success(result.message);
            if (result.lstm_trained) {
                toast.success("LSTM model automatically trained");
                setIsTrained(true);
            }

            const status = await weeksApi.getStatus();
            setWeeklyStatus(status);

        } catch (error: any) {
            toast.error(error.message || "CSV upload error");
        }
        setIsLoading(false);
        event.target.value = "";
    };

    // Train model
    const handleTrain = async () => {
        setIsTraining(true);
        try {
            let result;
            if (dataMode === "storage" && storageAvailable) {
                result = await weeksApi.trainLSTM();
                setTrainingResult(result.metrics);
                setIsTrained(true);
            } else {
                if (weeks.length > 0) {
                    result = await api.trainLSTM({ weeks, epochs: 100 });
                    setTrainingResult(result.result);
                    setIsTrained(true);
                } else {
                    toast.error("No data loaded");
                    setIsTraining(false);
                    return;
                }
            }
            toast.success("Model trained successfully!");
            setCurrentStep(3);
        } catch (error: any) {
            toast.error(error.message || "Training error");
        }
        setIsTraining(false);
    };

    // Predict week
    const handlePredict = async () => {
        setIsPredicting(true);
        try {
            let result;

            if (dataMode === "storage" && storageAvailable && weeklyStatus) {
                const lastWeeks: number[][][] = [];
                const weekNumbers = weeklyStatus.weeks_list
                    .map(w => w.week_number)
                    .sort((a, b) => b - a)
                    .slice(0, 4)
                    .reverse();

                for (const weekNum of weekNumbers) {
                    const weekData = await weeksApi.getWeek(weekNum);
                    lastWeeks.push(weekData.data);
                }

                result = await api.predictWeek({ last_weeks: lastWeeks });
            } else {
                const last4 = weeks.slice(-4);
                if (last4.length < 1) {
                    throw new Error("Not enough data for prediction");
                }
                result = await api.predictWeek({ last_weeks: last4 });
            }

            setPrediction(result);
            toast.success("Prediction generated!");
        } catch (error: any) {
            toast.error(error.message || "Prediction error");
        }
        setIsPredicting(false);
    };

    // LSTM not available
    if (lstmAvailable === false) {
        return (
            <Layout>
                <div className="container py-8">
                    <Card className="border-orange-500/50 bg-orange-500/10">
                        <CardContent className="pt-6">
                            <div className="flex items-start gap-4">
                                <AlertCircle className="h-8 w-8 text-orange-500 shrink-0" />
                                <div>
                                    <h3 className="font-bold text-lg mb-2">LSTM Module not available</h3>
                                    <p className="text-muted-foreground mb-4">
                                        TensorFlow is not installed on the backend server.
                                    </p>
                                    <code className="bg-muted px-3 py-2 rounded block">
                                        pip install tensorflow scikit-learn
                                    </code>
                                </div>
                            </div>
                        </CardContent>
                    </Card>
                </div>
            </Layout>
        );
    }

    // Additional computed data for prediction visualizations
    const hourlyDistribution = useMemo(() => {
        if (!prediction) return [];
        const hourTotals = HOURS.map((hour, idx) => ({
            hour,
            clients: prediction.predicted_matrix.reduce((sum, day) => sum + (day[idx] || 0), 0),
            isLunch: idx < 4,
        }));
        return hourTotals;
    }, [prediction]);

    const lunchVsDinner = useMemo(() => {
        if (!prediction) return [];
        const lunch = prediction.predicted_matrix.reduce((sum, day) =>
            sum + day.slice(0, 4).reduce((a, b) => a + b, 0), 0);
        const dinner = prediction.predicted_matrix.reduce((sum, day) =>
            sum + day.slice(4).reduce((a, b) => a + b, 0), 0);
        return [
            { name: "Lunch (11h-14h)", value: Math.round(lunch), fill: "#f59e0b" },
            { name: "Dinner (19h-22h)", value: Math.round(dinner), fill: "#8b5cf6" },
        ];
    }, [prediction]);

    const weekdayVsWeekend = useMemo(() => {
        if (!prediction) return [];
        const weekday = prediction.summary.daily_breakdown.slice(0, 5)
            .reduce((sum, d) => sum + d.clients, 0);
        const weekend = prediction.summary.daily_breakdown.slice(5)
            .reduce((sum, d) => sum + d.clients, 0);
        return [
            { name: "Weekdays", value: Math.round(weekday), fill: "#3b82f6" },
            { name: "Weekend", value: Math.round(weekend), fill: "#22c55e" },
        ];
    }, [prediction]);

    return (
        <Layout>
            <div className="container py-8">
                {/* Header */}
                <div className="mb-8 animate-fade-up">
                    <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full 
                          bg-gradient-to-r from-purple-500/20 to-pink-500/20 text-purple-400 text-sm font-medium mb-4">
                        <Brain className="h-4 w-4" />
                        AI-Powered Predictions
                        <Zap className="h-3 w-3" />
                    </div>
                    <h1 className="text-4xl font-bold mb-2 bg-gradient-to-r from-purple-400 to-pink-400 bg-clip-text text-transparent">
                        Weekly Attendance Forecast
                    </h1>
                    <p className="text-muted-foreground text-lg">
                        Combine SVD dimensionality reduction with LSTM neural networks for accurate predictions
                    </p>
                </div>

                {/* Step Wizard */}
                <StepWizard
                    steps={STEPS}
                    currentStep={currentStep}
                    onStepClick={(step) => {
                        const hasEnoughData = weeklyStatus?.ready_for_lstm ?? false;
                        if (step <= currentStep || (step === 2 && hasEnoughData) || (step === 3 && isTrained)) {
                            setCurrentStep(step);
                        }
                    }}
                />

                {/* STEP 1: Data Import */}
                {currentStep === 1 && (
                    <Card className="mt-6 border-border/50 bg-card/50 backdrop-blur-sm">
                        <CardHeader>
                            <CardTitle className="flex items-center gap-2">
                                <Database className="h-5 w-5 text-purple-500" />
                                Historical Data
                            </CardTitle>
                            <CardDescription>
                                Load at least 7 weeks of attendance data to train the prediction model
                            </CardDescription>
                        </CardHeader>
                        <CardContent>
                            <Tabs value={dataMode} onValueChange={(v) => setDataMode(v as "storage" | "manual")} className="mb-6">
                                <TabsList className="grid w-full grid-cols-2">
                                    <TabsTrigger value="storage" className="flex items-center gap-2">
                                        <Database className="h-4 w-4" />
                                        Auto Storage (Option 2)
                                    </TabsTrigger>
                                    <TabsTrigger value="manual" className="flex items-center gap-2">
                                        <Upload className="h-4 w-4" />
                                        Manual Upload
                                    </TabsTrigger>
                                </TabsList>

                                <TabsContent value="storage" className="mt-4">
                                    {storageAvailable ? (
                                        <WeeklyProgress
                                            onStatusChange={handleStatusChange}
                                            onWeeksReady={handleWeeksReady}
                                        />
                                    ) : (
                                        <Card className="border-orange-500/50 bg-orange-500/10">
                                            <CardContent className="pt-6">
                                                <div className="flex items-start gap-4">
                                                    <Database className="h-8 w-8 text-orange-500 shrink-0" />
                                                    <div>
                                                        <h3 className="font-bold text-lg mb-2">PostgreSQL not available</h3>
                                                        <p className="text-muted-foreground mb-4">
                                                            Start PostgreSQL to use cumulative storage.
                                                        </p>
                                                    </div>
                                                </div>
                                            </CardContent>
                                        </Card>
                                    )}
                                </TabsContent>

                                <TabsContent value="manual" className="mt-4 space-y-6">
                                    {/* Upload Zone */}
                                    <div className="p-8 border-2 border-dashed border-purple-500/30 rounded-xl text-center space-y-4 bg-gradient-to-br from-purple-500/5 to-pink-500/5">
                                        <div className="mx-auto w-16 h-16 bg-gradient-to-br from-purple-500/20 to-pink-500/20 rounded-2xl flex items-center justify-center">
                                            <Upload className="h-8 w-8 text-purple-400" />
                                        </div>
                                        <div>
                                            <h3 className="font-semibold text-lg">Import Historical Data</h3>
                                            <p className="text-sm text-muted-foreground mt-1">
                                                Minimum 7 weeks required for LSTM predictions
                                            </p>
                                        </div>

                                        {weeks.length > 0 && (
                                            <div className="flex items-center justify-center gap-2 text-sm text-green-500 font-medium">
                                                <CheckCircle2 className="h-5 w-5" />
                                                <span>{weeks.length} weeks loaded successfully</span>
                                            </div>
                                        )}

                                        <div className="relative inline-block">
                                            <input
                                                type="file"
                                                accept=".csv"
                                                onChange={handleManualFileUpload}
                                                className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                                            />
                                            <Button
                                                variant="default"
                                                disabled={isLoading}
                                                size="lg"
                                                className="bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700"
                                            >
                                                {isLoading ? (
                                                    <>
                                                        <Loader2 className="h-4 w-4 animate-spin mr-2" />
                                                        Importing & Training...
                                                    </>
                                                ) : (
                                                    <>
                                                        <Upload className="h-4 w-4 mr-2" />
                                                        Import CSV (12 weeks recommended)
                                                    </>
                                                )}
                                            </Button>
                                        </div>
                                    </div>

                                    {/* Data Preview & Analysis */}
                                    {weeks.length > 0 && dataStats && (
                                        <div className="space-y-4">
                                            <div className="flex items-center justify-between">
                                                <h4 className="font-semibold flex items-center gap-2">
                                                    <Eye className="h-4 w-4" />
                                                    Data Overview
                                                </h4>
                                                <Button
                                                    variant="outline"
                                                    size="sm"
                                                    onClick={() => setShowDataPreview(!showDataPreview)}
                                                >
                                                    <Table className="h-4 w-4 mr-2" />
                                                    {showDataPreview ? "Hide Details" : "Show Details"}
                                                </Button>
                                            </div>

                                            {/* Stats Cards */}
                                            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                                                <div className="p-4 rounded-xl bg-gradient-to-br from-blue-500/10 to-blue-600/10 border border-blue-500/20">
                                                    <div className="flex items-center gap-2 text-blue-400 text-sm mb-1">
                                                        <Calendar className="h-4 w-4" />
                                                        Weeks
                                                    </div>
                                                    <p className="text-2xl font-bold">{dataStats.weeksCount}</p>
                                                </div>
                                                <div className="p-4 rounded-xl bg-gradient-to-br from-green-500/10 to-green-600/10 border border-green-500/20">
                                                    <div className="flex items-center gap-2 text-green-400 text-sm mb-1">
                                                        <Users className="h-4 w-4" />
                                                        Avg/Week
                                                    </div>
                                                    <p className="text-2xl font-bold">{dataStats.avgPerWeek}</p>
                                                </div>
                                                <div className="p-4 rounded-xl bg-gradient-to-br from-orange-500/10 to-orange-600/10 border border-orange-500/20">
                                                    <div className="flex items-center gap-2 text-orange-400 text-sm mb-1">
                                                        <TrendingUp className="h-4 w-4" />
                                                        Busiest Day
                                                    </div>
                                                    <p className="text-2xl font-bold">{dataStats.busiestDay}</p>
                                                </div>
                                                <div className="p-4 rounded-xl bg-gradient-to-br from-purple-500/10 to-purple-600/10 border border-purple-500/20">
                                                    <div className="flex items-center gap-2 text-purple-400 text-sm mb-1">
                                                        <Clock className="h-4 w-4" />
                                                        Peak Hour
                                                    </div>
                                                    <p className="text-2xl font-bold">{dataStats.peakHour}</p>
                                                </div>
                                            </div>

                                            {/* Detailed Data Table */}
                                            {showDataPreview && (
                                                <div className="overflow-auto max-h-96 rounded-lg border">
                                                    <table className="w-full text-sm">
                                                        <thead className="bg-muted/50 sticky top-0">
                                                            <tr>
                                                                <th className="px-3 py-2 text-left font-semibold">Week</th>
                                                                <th className="px-3 py-2 text-left font-semibold">Day</th>
                                                                {HOURS.map(h => (
                                                                    <th key={h} className="px-3 py-2 text-center font-semibold">{h}</th>
                                                                ))}
                                                                <th className="px-3 py-2 text-right font-semibold">Total</th>
                                                            </tr>
                                                        </thead>
                                                        <tbody>
                                                            {weeks.slice(0, 4).map((week, wIdx) => (
                                                                week.map((day, dIdx) => (
                                                                    <tr key={`${wIdx}-${dIdx}`} className="border-t hover:bg-muted/30">
                                                                        {dIdx === 0 && (
                                                                            <td rowSpan={7} className="px-3 py-2 font-medium border-r">
                                                                                S{wIdx + 1}
                                                                            </td>
                                                                        )}
                                                                        <td className="px-3 py-2">{DAYS_FR[dIdx]}</td>
                                                                        {day.map((val, hIdx) => (
                                                                            <td key={hIdx} className={cn(
                                                                                "px-3 py-2 text-center",
                                                                                val > 40 ? "text-red-400 font-semibold" :
                                                                                    val > 25 ? "text-orange-400" : ""
                                                                            )}>
                                                                                {val}
                                                                            </td>
                                                                        ))}
                                                                        <td className="px-3 py-2 text-right font-medium">
                                                                            {day.reduce((a, b) => a + b, 0)}
                                                                        </td>
                                                                    </tr>
                                                                ))
                                                            ))}
                                                        </tbody>
                                                    </table>
                                                    {weeks.length > 4 && (
                                                        <div className="p-3 bg-muted/30 text-center text-sm text-muted-foreground">
                                                            ... and {weeks.length - 4} more weeks
                                                        </div>
                                                    )}
                                                </div>
                                            )}
                                        </div>
                                    )}
                                </TabsContent>
                            </Tabs>

                            <div className="flex justify-end mt-6">
                                <Button
                                    onClick={() => setCurrentStep(2)}
                                    disabled={
                                        dataMode === "storage"
                                            ? !(weeklyStatus?.ready_for_lstm ?? false)
                                            : weeks.length < 6
                                    }
                                    className="bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700"
                                >
                                    Continue <ChevronRight className="h-4 w-4 ml-2" />
                                </Button>
                            </div>
                        </CardContent>
                    </Card>
                )}

                {/* STEP 2: Training */}
                {currentStep === 2 && (
                    <Card className="mt-6 border-border/50 bg-card/50 backdrop-blur-sm">
                        <CardHeader>
                            <CardTitle className="flex items-center gap-2">
                                <Brain className="h-5 w-5 text-purple-500" />
                                Model Training
                            </CardTitle>
                            <CardDescription>
                                Train SVD + LSTM hybrid model on your historical data
                            </CardDescription>
                        </CardHeader>
                        <CardContent>
                            {/* Mode info */}
                            <div className="mb-6 p-4 bg-muted/50 rounded-xl flex items-center gap-4">
                                <div className={cn(
                                    "w-12 h-12 rounded-xl flex items-center justify-center",
                                    dataMode === "storage" ? "bg-blue-500/20" : "bg-purple-500/20"
                                )}>
                                    {dataMode === "storage" ?
                                        <Database className="h-6 w-6 text-blue-400" /> :
                                        <Upload className="h-6 w-6 text-purple-400" />
                                    }
                                </div>
                                <div>
                                    <p className="font-medium">
                                        {dataMode === "storage" ? "PostgreSQL Storage" : "Manual Upload"}
                                    </p>
                                    <p className="text-sm text-muted-foreground">
                                        {dataMode === "storage" && weeklyStatus && `${weeklyStatus.count} weeks stored`}
                                        {dataMode === "manual" && `${weeks.length} weeks loaded`}
                                    </p>
                                </div>
                            </div>

                            {/* Algorithm explanation */}
                            <div className="grid md:grid-cols-2 gap-4 mb-6">
                                <div className="p-5 border rounded-xl bg-gradient-to-br from-blue-500/5 to-transparent">
                                    <div className="flex items-center gap-2 mb-3">
                                        <div className="w-8 h-8 rounded-lg bg-blue-500/20 flex items-center justify-center">
                                            <TrendingUp className="h-4 w-4 text-blue-400" />
                                        </div>
                                        <h4 className="font-semibold">Phase 1: Global SVD</h4>
                                    </div>
                                    <p className="text-sm text-muted-foreground mb-2">
                                        Computes fixed U_k and V_k matrices on full history
                                    </p>
                                    <code className="text-xs bg-muted px-2 py-1 rounded block">
                                        C_t = Uₖᵀ × A_t × Vₖ
                                    </code>
                                </div>
                                <div className="p-5 border rounded-xl bg-gradient-to-br from-purple-500/5 to-transparent">
                                    <div className="flex items-center gap-2 mb-3">
                                        <div className="w-8 h-8 rounded-lg bg-purple-500/20 flex items-center justify-center">
                                            <Brain className="h-4 w-4 text-purple-400" />
                                        </div>
                                        <h4 className="font-semibold">Phase 2: LSTM</h4>
                                    </div>
                                    <p className="text-sm text-muted-foreground mb-2">
                                        Predicts projected coefficients for next week
                                    </p>
                                    <code className="text-xs bg-muted px-2 py-1 rounded block">
                                        Â = Uₖ × Ĉ × Vₖᵀ
                                    </code>
                                </div>
                            </div>

                            <Button
                                onClick={handleTrain}
                                disabled={isTraining}
                                className="w-full bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700"
                                size="lg"
                            >
                                {isTraining ? (
                                    <>
                                        <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                                        Training in progress...
                                    </>
                                ) : (
                                    <>
                                        <Zap className="h-4 w-4 mr-2" />
                                        Start Training
                                    </>
                                )}
                            </Button>

                            {trainingResult && (
                                <div className="mt-6 p-6 bg-gradient-to-br from-green-500/10 to-emerald-500/10 border border-green-500/20 rounded-xl">
                                    <div className="flex items-center gap-2 text-green-500 font-semibold mb-4">
                                        <CheckCircle2 className="h-5 w-5" />
                                        Model trained successfully!
                                    </div>
                                    <div className="grid grid-cols-3 gap-4">
                                        <div className="text-center p-3 bg-background/50 rounded-lg">
                                            <p className="text-2xl font-bold font-mono">{trainingResult.final_loss?.toFixed(4)}</p>
                                            <p className="text-xs text-muted-foreground">Final Loss</p>
                                        </div>
                                        <div className="text-center p-3 bg-background/50 rounded-lg">
                                            <p className="text-2xl font-bold font-mono">{trainingResult.epochs_completed}</p>
                                            <p className="text-xs text-muted-foreground">Epochs</p>
                                        </div>
                                        <div className="text-center p-3 bg-background/50 rounded-lg">
                                            <p className="text-2xl font-bold font-mono">{trainingResult.variance_explained?.toFixed(1)}%</p>
                                            <p className="text-xs text-muted-foreground">SVD Variance</p>
                                        </div>
                                    </div>
                                </div>
                            )}

                            <div className="flex justify-between mt-6">
                                <Button variant="outline" onClick={() => setCurrentStep(1)}>
                                    <ChevronLeft className="h-4 w-4 mr-2" /> Back
                                </Button>
                                {isTrained && (
                                    <Button
                                        onClick={() => setCurrentStep(3)}
                                        className="bg-gradient-to-r from-purple-600 to-pink-600"
                                    >
                                        Continue <ChevronRight className="h-4 w-4 ml-2" />
                                    </Button>
                                )}
                            </div>
                        </CardContent>
                    </Card>
                )}

                {/* STEP 3: Prediction */}
                {currentStep === 3 && (
                    <div className="mt-6 space-y-6 animate-fade-up">
                        <Card className="border-border/50 bg-card/50 backdrop-blur-sm">
                            <CardHeader>
                                <CardTitle className="flex items-center gap-2">
                                    <Sparkles className="h-5 w-5 text-purple-500" />
                                    Generate Prediction
                                </CardTitle>
                                <CardDescription>
                                    Use the trained model to forecast next week's attendance
                                </CardDescription>
                            </CardHeader>
                            <CardContent>
                                <Button
                                    onClick={handlePredict}
                                    disabled={!isTrained || isPredicting}
                                    size="lg"
                                    className="w-full bg-gradient-to-r from-purple-600 via-pink-600 to-orange-500 hover:from-purple-700 hover:via-pink-700 hover:to-orange-600 shadow-lg shadow-purple-500/20"
                                >
                                    {isPredicting ? (
                                        <><Loader2 className="h-5 w-5 mr-2 animate-spin" />Generating prediction...</>
                                    ) : (
                                        <><Brain className="h-5 w-5 mr-2" />Predict Next Week</>
                                    )}
                                </Button>
                            </CardContent>
                        </Card>

                        {/* Results */}
                        {prediction && (
                            <>
                                {/* Summary Cards */}
                                <div className="grid md:grid-cols-4 gap-4">
                                    <Card className="bg-gradient-to-br from-blue-500/10 to-blue-600/10 border-blue-500/20">
                                        <CardContent className="pt-6">
                                            <div className="flex items-center gap-3">
                                                <div className="w-12 h-12 rounded-xl bg-blue-500/20 flex items-center justify-center">
                                                    <Users className="h-6 w-6 text-blue-400" />
                                                </div>
                                                <div>
                                                    <p className="text-3xl font-bold">{prediction.summary.total_week}</p>
                                                    <p className="text-sm text-muted-foreground">Total Clients</p>
                                                </div>
                                            </div>
                                        </CardContent>
                                    </Card>

                                    <Card className="bg-gradient-to-br from-green-500/10 to-green-600/10 border-green-500/20">
                                        <CardContent className="pt-6">
                                            <div className="flex items-center gap-3">
                                                <div className="w-12 h-12 rounded-xl bg-green-500/20 flex items-center justify-center">
                                                    <ArrowUp className="h-6 w-6 text-green-400" />
                                                </div>
                                                <div>
                                                    <p className="text-3xl font-bold">{prediction.summary.busiest_day.name}</p>
                                                    <p className="text-sm text-muted-foreground">
                                                        Peak Day ({prediction.summary.busiest_day.clients})
                                                    </p>
                                                </div>
                                            </div>
                                        </CardContent>
                                    </Card>

                                    <Card className="bg-gradient-to-br from-orange-500/10 to-orange-600/10 border-orange-500/20">
                                        <CardContent className="pt-6">
                                            <div className="flex items-center gap-3">
                                                <div className="w-12 h-12 rounded-xl bg-orange-500/20 flex items-center justify-center">
                                                    <Clock className="h-6 w-6 text-orange-400" />
                                                </div>
                                                <div>
                                                    <p className="text-3xl font-bold">{prediction.summary.busiest_hour.name}</p>
                                                    <p className="text-sm text-muted-foreground">
                                                        Rush Hour ({prediction.summary.busiest_hour.clients})
                                                    </p>
                                                </div>
                                            </div>
                                        </CardContent>
                                    </Card>

                                    <Card className="bg-gradient-to-br from-purple-500/10 to-pink-500/10 border-purple-500/20">
                                        <CardContent className="pt-6">
                                            <div className="flex items-center gap-3">
                                                <div className="w-12 h-12 rounded-xl bg-purple-500/20 flex items-center justify-center">
                                                    <Activity className="h-6 w-6 text-purple-400" />
                                                </div>
                                                <div>
                                                    <p className="text-3xl font-bold">
                                                        {Math.round(prediction.summary.total_week / 7)}
                                                    </p>
                                                    <p className="text-sm text-muted-foreground">Daily Average</p>
                                                </div>
                                            </div>
                                        </CardContent>
                                    </Card>
                                </div>

                                {/* Daily Breakdown Chart */}
                                <Card className="border-border/50 bg-card/50">
                                    <CardHeader>
                                        <CardTitle className="flex items-center gap-2">
                                            <BarChart3 className="h-5 w-5 text-purple-500" />
                                            Daily Attendance Forecast
                                        </CardTitle>
                                    </CardHeader>
                                    <CardContent>
                                        <ResponsiveContainer width="100%" height={350}>
                                            <BarChart data={prediction.summary.daily_breakdown}>
                                                <CartesianGrid strokeDasharray="3 3" opacity={0.2} />
                                                <XAxis dataKey="day" tick={{ fill: 'hsl(var(--muted-foreground))' }} />
                                                <YAxis tick={{ fill: 'hsl(var(--muted-foreground))' }} />
                                                <Tooltip
                                                    contentStyle={{
                                                        backgroundColor: 'hsl(var(--card))',
                                                        border: '1px solid hsl(var(--border))',
                                                        borderRadius: '12px',
                                                        padding: '12px'
                                                    }}
                                                    formatter={(value: number) => [Math.round(value), "Clients"]}
                                                />
                                                <Bar dataKey="clients" radius={[8, 8, 0, 0]}>
                                                    {prediction.summary.daily_breakdown.map((entry, index) => (
                                                        <Cell
                                                            key={index}
                                                            fill={index >= 5
                                                                ? "url(#gradientWeekend)"
                                                                : "url(#gradientWeekday)"
                                                            }
                                                        />
                                                    ))}
                                                </Bar>
                                                <defs>
                                                    <linearGradient id="gradientWeekday" x1="0" y1="0" x2="0" y2="1">
                                                        <stop offset="0%" stopColor="#3b82f6" />
                                                        <stop offset="100%" stopColor="#1d4ed8" />
                                                    </linearGradient>
                                                    <linearGradient id="gradientWeekend" x1="0" y1="0" x2="0" y2="1">
                                                        <stop offset="0%" stopColor="#22c55e" />
                                                        <stop offset="100%" stopColor="#16a34a" />
                                                    </linearGradient>
                                                </defs>
                                            </BarChart>
                                        </ResponsiveContainer>
                                        <div className="flex justify-center gap-6 mt-4">
                                            <div className="flex items-center gap-2">
                                                <div className="w-4 h-4 rounded bg-gradient-to-b from-blue-500 to-blue-700" />
                                                <span className="text-sm text-muted-foreground">Weekdays</span>
                                            </div>
                                            <div className="flex items-center gap-2">
                                                <div className="w-4 h-4 rounded bg-gradient-to-b from-green-500 to-green-700" />
                                                <span className="text-sm text-muted-foreground">Weekend</span>
                                            </div>
                                        </div>
                                    </CardContent>
                                </Card>

                                {/* Distribution Charts */}
                                <div className="grid md:grid-cols-2 gap-6">
                                    {/* Lunch vs Dinner */}
                                    <Card className="border-border/50 bg-card/50">
                                        <CardHeader>
                                            <CardTitle className="flex items-center gap-2">
                                                <Sun className="h-5 w-5 text-orange-500" />
                                                Lunch vs Dinner
                                            </CardTitle>
                                        </CardHeader>
                                        <CardContent>
                                            <ResponsiveContainer width="100%" height={250}>
                                                <PieChart>
                                                    <Pie
                                                        data={lunchVsDinner}
                                                        cx="50%"
                                                        cy="50%"
                                                        innerRadius={60}
                                                        outerRadius={90}
                                                        paddingAngle={5}
                                                        dataKey="value"
                                                        label={({ name, percent }) => `${name.split(' ')[0]} ${(percent * 100).toFixed(0)}%`}
                                                    >
                                                        {lunchVsDinner.map((entry, index) => (
                                                            <Cell key={`cell-${index}`} fill={entry.fill} />
                                                        ))}
                                                    </Pie>
                                                    <Tooltip />
                                                </PieChart>
                                            </ResponsiveContainer>
                                        </CardContent>
                                    </Card>

                                    {/* Weekday vs Weekend */}
                                    <Card className="border-border/50 bg-card/50">
                                        <CardHeader>
                                            <CardTitle className="flex items-center gap-2">
                                                <Calendar className="h-5 w-5 text-blue-500" />
                                                Weekdays vs Weekend
                                            </CardTitle>
                                        </CardHeader>
                                        <CardContent>
                                            <ResponsiveContainer width="100%" height={250}>
                                                <PieChart>
                                                    <Pie
                                                        data={weekdayVsWeekend}
                                                        cx="50%"
                                                        cy="50%"
                                                        innerRadius={60}
                                                        outerRadius={90}
                                                        paddingAngle={5}
                                                        dataKey="value"
                                                        label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                                                    >
                                                        {weekdayVsWeekend.map((entry, index) => (
                                                            <Cell key={`cell-${index}`} fill={entry.fill} />
                                                        ))}
                                                    </Pie>
                                                    <Tooltip />
                                                </PieChart>
                                            </ResponsiveContainer>
                                        </CardContent>
                                    </Card>
                                </div>

                                {/* Hourly Distribution */}
                                <Card className="border-border/50 bg-card/50">
                                    <CardHeader>
                                        <CardTitle className="flex items-center gap-2">
                                            <Clock className="h-5 w-5 text-purple-500" />
                                            Hourly Distribution
                                        </CardTitle>
                                    </CardHeader>
                                    <CardContent>
                                        <ResponsiveContainer width="100%" height={300}>
                                            <AreaChart data={hourlyDistribution}>
                                                <CartesianGrid strokeDasharray="3 3" opacity={0.2} />
                                                <XAxis dataKey="hour" tick={{ fill: 'hsl(var(--muted-foreground))' }} />
                                                <YAxis tick={{ fill: 'hsl(var(--muted-foreground))' }} />
                                                <Tooltip
                                                    contentStyle={{
                                                        backgroundColor: 'hsl(var(--card))',
                                                        border: '1px solid hsl(var(--border))',
                                                        borderRadius: '12px',
                                                    }}
                                                    formatter={(value: number) => [Math.round(value), "Clients"]}
                                                />
                                                <defs>
                                                    <linearGradient id="colorHourly" x1="0" y1="0" x2="0" y2="1">
                                                        <stop offset="5%" stopColor="#a855f7" stopOpacity={0.8} />
                                                        <stop offset="95%" stopColor="#a855f7" stopOpacity={0.1} />
                                                    </linearGradient>
                                                </defs>
                                                <Area
                                                    type="monotone"
                                                    dataKey="clients"
                                                    stroke="#a855f7"
                                                    strokeWidth={3}
                                                    fill="url(#colorHourly)"
                                                />
                                            </AreaChart>
                                        </ResponsiveContainer>
                                    </CardContent>
                                </Card>

                                {/* Heatmap */}
                                <Card className="border-border/50 bg-card/50">
                                    <CardHeader>
                                        <CardTitle className="flex items-center gap-2">
                                            <Sparkles className="h-5 w-5 text-purple-500" />
                                            Predicted Heatmap
                                        </CardTitle>
                                        <CardDescription>
                                            Visual representation of attendance patterns throughout the week
                                        </CardDescription>
                                    </CardHeader>
                                    <CardContent>
                                        <HeatmapChart
                                            data={prediction.predicted_matrix}
                                            rowLabels={prediction.days}
                                            colLabels={prediction.hours}
                                        />
                                    </CardContent>
                                </Card>

                                {/* Back button */}
                                <div className="flex justify-start">
                                    <Button variant="outline" onClick={() => setCurrentStep(2)}>
                                        <ChevronLeft className="h-4 w-4 mr-2" /> Back
                                    </Button>
                                </div>
                            </>
                        )}
                    </div>
                )}
            </div>
        </Layout>
    );
}
