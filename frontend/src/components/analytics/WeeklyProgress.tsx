/**
 * WeeklyProgress - Composant de gestion du stockage hebdomadaire accumulatif
 * =========================================================================
 * Affiche la progression, l'historique des semaines et permet l'upload/entraînement.
 */

import { useState, useEffect, useRef } from "react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { Badge } from "@/components/ui/badge";
import {
    weeksApi,
    WeeklyStatus,
    WeekInfo
} from "@/lib/api";
import { toast } from "sonner";
import {
    Calendar,
    Upload,
    Trash2,
    Brain,
    Loader2,
    CheckCircle2,
    AlertCircle,
    Clock,
    RefreshCw,
    FileSpreadsheet,
    ChevronDown,
    ChevronUp,
    Database
} from "lucide-react";
import {
    AlertDialog,
    AlertDialogAction,
    AlertDialogCancel,
    AlertDialogContent,
    AlertDialogDescription,
    AlertDialogFooter,
    AlertDialogHeader,
    AlertDialogTitle,
    AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import {
    Collapsible,
    CollapsibleContent,
    CollapsibleTrigger,
} from "@/components/ui/collapsible";

interface WeeklyProgressProps {
    onStatusChange?: (status: WeeklyStatus) => void;
    onWeeksReady?: (weeks: number) => void;
    compact?: boolean;
}

export function WeeklyProgress({
    onStatusChange,
    onWeeksReady,
    compact = false
}: WeeklyProgressProps) {
    const [status, setStatus] = useState<WeeklyStatus | null>(null);
    const [isLoading, setIsLoading] = useState(true);
    const [isUploading, setIsUploading] = useState(false);
    const [isTraining, setIsTraining] = useState(false);
    const [isClearing, setIsClearing] = useState(false);
    const [isLoadingHistory, setIsLoadingHistory] = useState(false);
    const [isHistoryOpen, setIsHistoryOpen] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const fileInputRef = useRef<HTMLInputElement>(null);
    const previousReadyRef = useRef<boolean>(false);

    // Charger le statut initial
    useEffect(() => {
        loadStatus();
    }, []);

    const loadStatus = async () => {
        setIsLoading(true);
        setError(null);
        try {
            const data = await weeksApi.getStatus();

            // Notification quand les prédictions deviennent disponibles
            if (data.ready_for_lstm && !previousReadyRef.current && data.count >= 7) {
                toast.success("Prédictions LSTM disponibles !", {
                    description: `${data.count} semaines accumulées. Vous pouvez maintenant entraîner le modèle.`,
                    duration: 5000,
                });
            }
            previousReadyRef.current = data.ready_for_lstm;

            setStatus(data);
            onStatusChange?.(data);
            if (data.ready_for_lstm) {
                onWeeksReady?.(data.count);
            }
        } catch (err: any) {
            setError(err.message || "Impossible de se connecter à PostgreSQL");
        } finally {
            setIsLoading(false);
        }
    };

    // Upload CSV
    const handleFileUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
        const file = event.target.files?.[0];
        if (!file) return;

        setIsUploading(true);
        try {
            const content = await file.text();
            const result = await weeksApi.uploadWeekCSV(content);

            toast.success(result.message);

            if (result.lstm_auto_trained) {
                toast.success("🧠 Modèle LSTM entraîné automatiquement !");
            }

            setStatus(result.status);
            onStatusChange?.(result.status);

            if (result.status.ready_for_lstm) {
                onWeeksReady?.(result.status.count);
            }
        } catch (err: any) {
            toast.error(err.message || "Erreur upload");
        } finally {
            setIsUploading(false);
            if (fileInputRef.current) {
                fileInputRef.current.value = "";
            }
        }
    };



    // Entraîner LSTM
    const handleTrainLSTM = async () => {
        setIsTraining(true);
        try {
            const result = await weeksApi.trainLSTM();
            toast.success(result.message);
            await loadStatus();
        } catch (err: any) {
            toast.error(err.message || "Erreur entraînement");
        } finally {
            setIsTraining(false);
        }
    };

    // Supprimer une semaine
    const handleDeleteWeek = async (weekNumber: number) => {
        try {
            const result = await weeksApi.deleteWeek(weekNumber);
            toast.success(result.message);
            await loadStatus();
        } catch (err: any) {
            toast.error(err.message || "Erreur suppression");
        }
    };

    // Réinitialiser tout
    const handleClearAll = async () => {
        setIsClearing(true);
        try {
            const result = await weeksApi.clearAll();
            toast.success(result.message);
            await loadStatus();
        } catch (err: any) {
            toast.error(err.message || "Erreur réinitialisation");
        } finally {
            setIsClearing(false);
        }
    };

    // État de chargement
    if (isLoading) {
        return (
            <Card>
                <CardContent className="pt-6">
                    <div className="flex items-center justify-center gap-2 text-muted-foreground">
                        <Loader2 className="h-5 w-5 animate-spin" />
                        <span>Connexion à PostgreSQL...</span>
                    </div>
                </CardContent>
            </Card>
        );
    }

    // Erreur de connexion
    if (error) {
        return (
            <Card className="border-red-500/50 bg-red-500/5">
                <CardContent className="pt-6">
                    <div className="flex items-start gap-4">
                        <Database className="h-8 w-8 text-red-500 shrink-0" />
                        <div className="flex-1">
                            <h3 className="font-bold text-lg mb-2">PostgreSQL non disponible</h3>
                            <p className="text-muted-foreground mb-4">{error}</p>
                            <code className="bg-muted px-3 py-2 rounded block text-sm mb-4">
                                docker run -d -p 5432:5432 -e POSTGRES_PASSWORD=postgres -e POSTGRES_DB=restaurant_analytics postgres
                            </code>
                            <Button onClick={loadStatus} variant="outline" size="sm">
                                <RefreshCw className="h-4 w-4 mr-2" />
                                Réessayer
                            </Button>
                        </div>
                    </div>
                </CardContent>
            </Card>
        );
    }

    if (!status) return null;

    // Version compacte
    if (compact) {
        return (
            <div className="p-4 border rounded-lg bg-card">
                <div className="flex items-center justify-between mb-2">
                    <div className="flex items-center gap-2">
                        <Calendar className="h-4 w-4 text-primary" />
                        <span className="font-medium">Semaines stockées</span>
                    </div>
                    <Badge variant={status.ready_for_lstm ? "default" : "secondary"}>
                        {status.count}/{status.target}
                    </Badge>
                </div>
                <Progress value={status.progress_percent} className="h-2" />
                <p className="text-xs text-muted-foreground mt-2">{status.message}</p>
            </div>
        );
    }

    // Version complète
    return (
        <Card>
            <CardHeader>
                <div className="flex items-center justify-between">
                    <div>
                        <CardTitle className="flex items-center gap-2">
                            <Calendar className="h-5 w-5" />
                            Historique Hebdomadaire
                        </CardTitle>
                        <CardDescription>
                            Accumulez les semaines pour activer les prédictions LSTM
                        </CardDescription>
                    </div>
                    <Button
                        onClick={loadStatus}
                        variant="ghost"
                        size="icon"
                        title="Rafraîchir"
                    >
                        <RefreshCw className="h-4 w-4" />
                    </Button>
                </div>
            </CardHeader>
            <CardContent className="space-y-6">
                {/* Barre de progression */}
                <div className="space-y-3">
                    <div className="flex items-center justify-between">
                        <span className="text-sm font-medium">
                            Progression ({status.count}/{status.target} semaines)
                        </span>
                        <span className="text-sm text-muted-foreground">
                            {status.progress_percent}%
                        </span>
                    </div>
                    <Progress value={status.progress_percent} className="h-3" />

                    {/* Message de statut */}
                    <div className={`flex items-center gap-2 text-sm ${status.ready_for_lstm
                        ? "text-green-600"
                        : "text-amber-600"
                        }`}>
                        {status.ready_for_lstm ? (
                            <CheckCircle2 className="h-4 w-4" />
                        ) : (
                            <AlertCircle className="h-4 w-4" />
                        )}
                        <span>{status.message}</span>
                    </div>
                </div>

                {/* État LSTM */}
                {status.lstm_trained && status.lstm_trained_at && (
                    <div className="p-3 bg-green-500/10 border border-green-500/20 rounded-lg">
                        <div className="flex items-center gap-2 text-green-600">
                            <Brain className="h-5 w-5" />
                            <span className="font-medium">Modèle LSTM entraîné</span>
                        </div>
                        <p className="text-sm text-muted-foreground mt-1 flex items-center gap-1">
                            <Clock className="h-3 w-3" />
                            {new Date(status.lstm_trained_at).toLocaleString('fr-FR')}
                        </p>
                    </div>
                )}

                {/* Actions */}
                <div className="flex flex-wrap gap-2">
                    {/* Entraîner LSTM - toujours visible */}
                    <Button
                        onClick={handleTrainLSTM}
                        disabled={isTraining || !status.ready_for_lstm}
                        variant={status.ready_for_lstm ? "default" : "secondary"}
                    >
                        {isTraining ? (
                            <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                        ) : (
                            <Brain className="h-4 w-4 mr-2" />
                        )}
                        Entraîner LSTM
                    </Button>

                    {/* Réinitialiser - toujours visible */}
                    <AlertDialog>
                        <AlertDialogTrigger asChild>
                            <Button
                                variant="destructive"
                                size="icon"
                                disabled={status.count === 0}
                                title={status.count === 0 ? "Aucune donnée à supprimer" : "Réinitialiser les données"}
                            >
                                <Trash2 className="h-4 w-4" />
                            </Button>
                        </AlertDialogTrigger>
                        <AlertDialogContent>
                            <AlertDialogHeader>
                                <AlertDialogTitle>Réinitialiser toutes les données ?</AlertDialogTitle>
                                <AlertDialogDescription>
                                    Cette action supprimera les {status.count} semaines stockées
                                    et réinitialisera le modèle LSTM. Cette action est irréversible.
                                </AlertDialogDescription>
                            </AlertDialogHeader>
                            <AlertDialogFooter>
                                <AlertDialogCancel>Annuler</AlertDialogCancel>
                                <AlertDialogAction
                                    onClick={handleClearAll}
                                    className="bg-destructive text-destructive-foreground"
                                >
                                    {isClearing ? (
                                        <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                                    ) : null}
                                    Supprimer tout
                                </AlertDialogAction>
                            </AlertDialogFooter>
                        </AlertDialogContent>
                    </AlertDialog>
                </div>

                {/* Historique des semaines */}
                {status.weeks_list.length > 0 && (
                    <Collapsible open={isHistoryOpen} onOpenChange={setIsHistoryOpen}>
                        <CollapsibleTrigger asChild>
                            <Button variant="ghost" className="w-full justify-between">
                                <span>Historique ({status.weeks_list.length} semaines)</span>
                                {isHistoryOpen ? (
                                    <ChevronUp className="h-4 w-4" />
                                ) : (
                                    <ChevronDown className="h-4 w-4" />
                                )}
                            </Button>
                        </CollapsibleTrigger>
                        <CollapsibleContent>
                            <div className="mt-2 space-y-2 max-h-60 overflow-y-auto">
                                {status.weeks_list.map((week: WeekInfo) => (
                                    <div
                                        key={week.id}
                                        className="flex items-center justify-between p-3 bg-muted/50 rounded-lg"
                                    >
                                        <div className="flex items-center gap-3">
                                            <Badge variant="outline">
                                                Semaine {week.week_number}
                                            </Badge>
                                            <span className="text-sm text-muted-foreground">
                                                {new Date(week.uploaded_at).toLocaleDateString('fr-FR')}
                                            </span>
                                            {week.notes && (
                                                <span className="text-xs text-muted-foreground">
                                                    ({week.notes})
                                                </span>
                                            )}
                                        </div>
                                        <Button
                                            variant="ghost"
                                            size="icon"
                                            onClick={() => handleDeleteWeek(week.week_number)}
                                            className="h-8 w-8 text-destructive hover:text-destructive"
                                        >
                                            <Trash2 className="h-4 w-4" />
                                        </Button>
                                    </div>
                                ))}
                            </div>
                        </CollapsibleContent>
                    </Collapsible>
                )}
            </CardContent>
        </Card>
    );
}

export default WeeklyProgress;
