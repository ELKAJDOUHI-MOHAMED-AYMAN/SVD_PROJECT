/**
 * API Client for SVD Restaurant Analytics
 * ========================================
 * Connects to the FastAPI backend for real SVD calculations.
 */

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:8000';

// =============================================================================
// Types
// =============================================================================

export interface Option1Request {
    data: number[][];
    clients: string[];
    jours: string[];
    k?: number;
}

export interface Option2Request {
    data: number[][];
    jours: string[];
    heures: string[];
    k?: number;
}

export interface Option3Request {
    data: number[][];
    plats: string[];
    clients: string[];
    k?: number;
}

export interface RecommendRequest {
    data: number[][];
    plats: string[];
    clients: string[];
    client_cible: string;
    top_n?: number;
}

export interface SVDDetailedRequest {
    data: number[][];
    row_names: string[];
    col_names: string[];
}

export interface Pattern {
    numero: number;
    nom: string;
    emoji: string;
    importance_percent: number;
    clients?: string[];
    jours?: string[];
    heures?: string[];
    plats?: string[];
    suggestion: string;
}

export interface SVDAnalysis {
    valeurs_singulieres: number[];
    variance_par_composante: number[];
    variance_cumulee: number[];
    rang_optimal_90: number;
}

export interface Approximation {
    k: number;
    A_original: number[][];
    A_approx: number[][];
    erreur_frobenius: number;
    erreur_relative_percent: number;
    info_capturee_percent: number;
}

export interface Option1Response {
    success: boolean;
    svd_analysis: SVDAnalysis;
    patterns: Pattern[];
    jours_charges: Array<{ jour: string; total: number }>;
    fidelite_clients: Array<{
        client: string;
        visites: number;
        categorie: string;
        emoji: string;
    }>;
    predictions: Record<string, number>;
    approximation: Approximation;
    matrices: {
        U: { data: number[][]; rows: string[]; cols: string[] };
        Vt: { data: number[][]; rows: string[]; cols: string[] };
        sigma: number[];
    };
}

export interface Option2Response {
    success: boolean;
    svd_analysis: SVDAnalysis;
    patterns: Pattern[];
    heures_pointe: Array<{ heure: string; total: number }>;
    heures_creuses: Array<{ heure: string; total: number }>;
    planning: Array<{
        jour: string;
        heure: string;
        affluence: number;
        personnel: number;
        niveau: string;
    }>;
    approximation: Approximation;
    matrices: {
        U: { data: number[][]; rows: string[]; cols: string[] };
        Vt: { data: number[][]; rows: string[]; cols: string[] };
        sigma: number[];
    };
}

export interface Option3Response {
    success: boolean;
    svd_analysis: SVDAnalysis;
    patterns: Pattern[];
    plats_populaires: Array<{ plat: string; commandes: number }>;
    profils_clients: Array<{
        client: string;
        profil: string;
        emoji: string;
        plats_preferes: string[];
    }>;
    approximation: Approximation;
    matrices: {
        U: { data: number[][]; rows: string[]; cols: string[] };
        Vt: { data: number[][]; rows: string[]; cols: string[] };
        sigma: number[];
    };
}

export interface DemoData {
    option: string;
    description: string;
    data: number[][];
    clients?: string[];
    jours?: string[];
    heures?: string[];
    plats?: string[];
}

// =============================================================================
// API Client
// =============================================================================

export const api = {
    /**
     * Récupère les données de démo pour une option
     */
    getDemo: async (option: 1 | 2 | 3): Promise<DemoData> => {
        const res = await fetch(`${API_BASE_URL}/api/demo/${option}`);
        if (!res.ok) {
            const error = await res.json().catch(() => ({ detail: 'Erreur réseau' }));
            throw new Error(error.detail || `Erreur HTTP: ${res.status}`);
        }
        return res.json();
    },

    /**
     * Analyse Option 1: Clients × Jours
     */
    analyzeOption1: async (data: Option1Request): Promise<Option1Response> => {
        const res = await fetch(`${API_BASE_URL}/api/analyze/option1`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(data),
        });
        if (!res.ok) {
            const error = await res.json().catch(() => ({ detail: 'Erreur réseau' }));
            throw new Error(error.detail || `Erreur HTTP: ${res.status}`);
        }
        return res.json();
    },

    /**
     * Analyse Option 2: Jours × Heures
     */
    analyzeOption2: async (data: Option2Request): Promise<Option2Response> => {
        const res = await fetch(`${API_BASE_URL}/api/analyze/option2`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(data),
        });
        if (!res.ok) {
            const error = await res.json().catch(() => ({ detail: 'Erreur réseau' }));
            throw new Error(error.detail || `Erreur HTTP: ${res.status}`);
        }
        return res.json();
    },

    /**
     * Analyse Option 3: Plats × Clients
     */
    analyzeOption3: async (data: Option3Request): Promise<Option3Response> => {
        const res = await fetch(`${API_BASE_URL}/api/analyze/option3`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(data),
        });
        if (!res.ok) {
            const error = await res.json().catch(() => ({ detail: 'Erreur réseau' }));
            throw new Error(error.detail || `Erreur HTTP: ${res.status}`);
        }
        return res.json();
    },

    /**
     * Recommandations de plats
     */
    recommend: async (data: RecommendRequest) => {
        const res = await fetch(`${API_BASE_URL}/api/recommend`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(data),
        });
        if (!res.ok) {
            const error = await res.json().catch(() => ({ detail: 'Erreur réseau' }));
            throw new Error(error.detail || `Erreur HTTP: ${res.status}`);
        }
        return res.json();
    },

    /**
     * SVD détaillé (pédagogique)
     */
    svdDetailed: async (data: SVDDetailedRequest) => {
        const res = await fetch(`${API_BASE_URL}/api/svd/detailed`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(data),
        });
        if (!res.ok) {
            const error = await res.json().catch(() => ({ detail: 'Erreur réseau' }));
            throw new Error(error.detail || `Erreur HTTP: ${res.status}`);
        }
        return res.json();
    },

    // =========================================================================
    // SVD + LSTM Prédiction
    // =========================================================================

    /**
     * Vérifie le statut du module LSTM
     */
    getLSTMStatus: async (): Promise<LSTMStatus> => {
        const res = await fetch(`${API_BASE_URL}/api/lstm/status`);
        if (!res.ok) throw new Error('Erreur statut LSTM');
        return res.json();
    },



    /**
     * Entraîne le modèle SVD+LSTM
     */
    trainLSTM: async (data: LSTMTrainRequest): Promise<LSTMTrainResponse> => {
        const res = await fetch(`${API_BASE_URL}/api/lstm/train`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(data),
        });
        if (!res.ok) {
            const error = await res.json().catch(() => ({ detail: 'Erreur entraînement' }));
            throw new Error(error.detail || 'Erreur entraînement LSTM');
        }
        return res.json();
    },

    /**
     * Prédit la semaine suivante
     */
    predictWeek: async (data: LSTMPredictRequest): Promise<WeekPrediction> => {
        const res = await fetch(`${API_BASE_URL}/api/lstm/predict-week`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(data),
        });
        if (!res.ok) {
            const error = await res.json().catch(() => ({ detail: 'Erreur prédiction' }));
            throw new Error(error.detail || 'Erreur prédiction LSTM');
        }
        return res.json();
    },
};

// =============================================================================
// Types SVD-LSTM
// =============================================================================

export interface LSTMStatus {
    available: boolean;
    trained: boolean;
    k: number | null;
    sequence_length: number | null;
}

export interface LSTMDemoWeeks {
    weeks: number[][][];
    n_weeks: number;
    days: string[];
    hours: string[];
}

export interface LSTMTrainRequest {
    weeks: number[][][];
    epochs?: number;
}

export interface LSTMTrainResponse {
    success: boolean;
    message: string;
    result: {
        epochs_completed: number;
        final_loss: number;
        final_val_loss: number;
        k: number;
        coefficient_dim: number;
        weeks_trained: number;
        variance_explained: number;
    };
}

export interface LSTMPredictRequest {
    last_weeks: number[][][];
}

export interface WeekPrediction {
    success: boolean;
    predicted_matrix: number[][];
    predicted_coefficients: number[][];
    days: string[];
    hours: string[];
    total_predicted: number;
    daily_totals: number[];
    summary: {
        total_week: number;
        busiest_day: { name: string; clients: number };
        busiest_hour: { name: string; clients: number };
        daily_breakdown: Array<{ day: string; clients: number }>;
    };
}

// =============================================================================
// Types Stockage Hebdomadaire PostgreSQL
// =============================================================================

export interface WeeklyStatus {
    success: boolean;
    count: number;
    minimum: number;
    target: number;
    ready_for_lstm: boolean;
    lstm_trained: boolean;
    lstm_trained_at: string | null;
    progress_percent: number;
    weeks_list: WeekInfo[];
    message: string;
}

export interface WeekInfo {
    id: number;
    week_number: number;
    uploaded_at: string;
    notes: string | null;
}

export interface WeekUploadRequest {
    week_number: number;
    data: number[][];
    notes?: string;
}

export interface WeekUploadResponse {
    success: boolean;
    message: string;
    week_number: number;
    uploaded_at: string;
    status: WeeklyStatus;
    lstm_auto_trained: boolean;
}

export interface WeekData {
    success: boolean;
    week_number: number;
    data: number[][];
    uploaded_at: string;
    notes: string | null;
    days: string[];
    hours: string[];
}

// =============================================================================
// API pour Stockage Hebdomadaire
// =============================================================================

export const weeksApi = {
    /**
     * Récupère l'état actuel du stockage hebdomadaire
     */
    getStatus: async (): Promise<WeeklyStatus> => {
        const res = await fetch(`${API_BASE_URL}/api/weeks/status`);
        if (!res.ok) {
            const error = await res.json().catch(() => ({ detail: 'PostgreSQL non disponible' }));
            throw new Error(error.detail || 'Erreur statut semaines');
        }
        return res.json();
    },

    /**
     * Upload une nouvelle semaine
     */
    uploadWeek: async (data: WeekUploadRequest): Promise<WeekUploadResponse> => {
        const res = await fetch(`${API_BASE_URL}/api/weeks/upload`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(data),
        });
        if (!res.ok) {
            const error = await res.json().catch(() => ({ detail: 'Erreur upload' }));
            throw new Error(error.detail || 'Erreur upload semaine');
        }
        return res.json();
    },

    /**
     * Upload une semaine depuis un CSV
     */
    uploadWeekCSV: async (csvContent: string): Promise<WeekUploadResponse> => {
        const res = await fetch(`${API_BASE_URL}/api/weeks/upload-csv`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ csv_content: csvContent }),
        });
        if (!res.ok) {
            const error = await res.json().catch(() => ({ detail: 'Erreur parse CSV' }));
            throw new Error(error.detail || 'Erreur upload CSV');
        }
        return res.json();
    },

    /**
     * Récupère l'historique des semaines
     */
    getHistory: async (): Promise<{ success: boolean; count: number; weeks: WeekInfo[] }> => {
        const res = await fetch(`${API_BASE_URL}/api/weeks/history`);
        if (!res.ok) throw new Error('Erreur historique');
        return res.json();
    },

    /**
     * Récupère les données d'une semaine spécifique
     */
    getWeek: async (weekNumber: number): Promise<WeekData> => {
        const res = await fetch(`${API_BASE_URL}/api/weeks/${weekNumber}`);
        if (!res.ok) {
            const error = await res.json().catch(() => ({ detail: 'Semaine non trouvée' }));
            throw new Error(error.detail);
        }
        return res.json();
    },

    /**
     * Supprime une semaine
     */
    deleteWeek: async (weekNumber: number): Promise<{ success: boolean; message: string }> => {
        const res = await fetch(`${API_BASE_URL}/api/weeks/${weekNumber}`, {
            method: 'DELETE',
        });
        if (!res.ok) throw new Error('Erreur suppression');
        return res.json();
    },

    /**
     * Supprime toutes les semaines
     */
    clearAll: async (): Promise<{ success: boolean; message: string }> => {
        const res = await fetch(`${API_BASE_URL}/api/weeks/clear/all`, {
            method: 'DELETE',
        });
        if (!res.ok) throw new Error('Erreur réinitialisation');
        return res.json();
    },

    /**
     * Déclenche l'entraînement LSTM manuellement
     */
    trainLSTM: async (): Promise<{ success: boolean; message: string; weeks_used: number; metrics: any }> => {
        const res = await fetch(`${API_BASE_URL}/api/weeks/train-lstm`, {
            method: 'POST',
        });
        if (!res.ok) {
            const error = await res.json().catch(() => ({ detail: 'Erreur entraînement' }));
            throw new Error(error.detail);
        }
        return res.json();
    },

    /**
     * Upload manuel d'un historique complet (ex: 12 semaines)
     */
    uploadHistoryManual: async (weeks: number[][][]): Promise<{
        success: boolean;
        message: string;
        weeks_added: number;
        lstm_trained: boolean;
        status: WeeklyStatus;
    }> => {
        const res = await fetch(`${API_BASE_URL}/api/weeks/upload-history-manual`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ weeks }),
        });
        if (!res.ok) {
            const error = await res.json().catch(() => ({ detail: 'Erreur upload historique' }));
            throw new Error(error.detail || 'Erreur upload historique');
        }
        return res.json();
    },
};

export default api;

