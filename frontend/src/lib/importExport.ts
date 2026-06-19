/**
 * CSV/Excel Import Utility
 * ========================
 * Functions to parse CSV and Excel files into matrix format for SVD analysis.
 */

export interface ParsedData {
    data: number[][];
    rowLabels: string[];
    colLabels: string[];
}

/**
 * Parse CSV file content into matrix format
 * Expected format:
 * ,Col1,Col2,Col3
 * Row1,1,2,3
 * Row2,4,5,6
 */
export const parseCSV = (content: string): ParsedData => {
    const lines = content.trim().split('\n');
    if (lines.length < 2) {
        throw new Error("Le fichier CSV doit contenir au moins 2 lignes (en-têtes + données)");
    }

    // Parse header (column labels)
    const headerParts = lines[0].split(/[,;\t]/);
    const colLabels = headerParts.slice(1).map(s => s.trim().replace(/"/g, ''));

    // Parse data rows
    const rowLabels: string[] = [];
    const data: number[][] = [];

    for (let i = 1; i < lines.length; i++) {
        const line = lines[i].trim();
        if (!line) continue;

        const parts = line.split(/[,;\t]/);
        rowLabels.push(parts[0].trim().replace(/"/g, ''));

        const rowData = parts.slice(1).map(s => {
            const num = parseFloat(s.trim().replace(/"/g, ''));
            return isNaN(num) ? 0 : num;
        });
        data.push(rowData);
    }

    // Validate matrix dimensions
    const expectedCols = colLabels.length;
    data.forEach((row, i) => {
        if (row.length !== expectedCols) {
            throw new Error(`Ligne ${i + 2}: attendu ${expectedCols} colonnes, trouvé ${row.length}`);
        }
    });

    return { data, rowLabels, colLabels };
};

/**
 * Parse Excel file (XLSX) - requires SheetJS library
 * For now, we'll use a simple approach with FileReader
 */
export const parseExcel = async (file: File): Promise<ParsedData> => {
    // Dynamic import of xlsx library
    const XLSX = await import('xlsx');

    return new Promise((resolve, reject) => {
        const reader = new FileReader();

        reader.onload = (e) => {
            try {
                const arrayBuffer = e.target?.result as ArrayBuffer;
                const workbook = XLSX.read(arrayBuffer, { type: 'array' });

                // Get first sheet
                const sheetName = workbook.SheetNames[0];
                const sheet = workbook.Sheets[sheetName];

                // Convert to JSON
                const jsonData = XLSX.utils.sheet_to_json<string[]>(sheet, { header: 1 });

                if (jsonData.length < 2) {
                    throw new Error("Le fichier Excel doit contenir au moins 2 lignes");
                }

                // Parse header
                const headerRow = jsonData[0] as string[];
                const colLabels = headerRow.slice(1).map(s => String(s || '').trim());

                // Parse data
                const rowLabels: string[] = [];
                const data: number[][] = [];

                for (let i = 1; i < jsonData.length; i++) {
                    const row = jsonData[i] as (string | number)[];
                    if (!row || row.length === 0) continue;

                    rowLabels.push(String(row[0] || '').trim());
                    const rowData = row.slice(1).map(v => {
                        const num = typeof v === 'number' ? v : parseFloat(String(v));
                        return isNaN(num) ? 0 : num;
                    });
                    data.push(rowData);
                }

                resolve({ data, rowLabels, colLabels });
            } catch (err) {
                reject(err);
            }
        };

        reader.onerror = () => reject(new Error("Erreur de lecture du fichier"));
        reader.readAsArrayBuffer(file);
    });
};

/**
 * Main import function - handles both CSV and Excel
 */
export const importFile = async (file: File): Promise<ParsedData> => {
    const fileName = file.name.toLowerCase();

    if (fileName.endsWith('.csv')) {
        const content = await file.text();
        return parseCSV(content);
    } else if (fileName.endsWith('.xlsx') || fileName.endsWith('.xls')) {
        return parseExcel(file);
    } else {
        throw new Error("Format non supporté. Utilisez CSV ou Excel (.xlsx, .xls)");
    }
};

/**
 * Export matrix to CSV
 */
export const exportToCSV = (data: number[][], rowLabels: string[], colLabels: string[]): string => {
    const header = ['', ...colLabels].join(',');
    const rows = data.map((row, i) => [rowLabels[i], ...row].join(','));
    return [header, ...rows].join('\n');
};

/**
 * Download CSV file
 */
export const downloadCSV = (data: number[][], rowLabels: string[], colLabels: string[], filename: string) => {
    const csv = exportToCSV(data, rowLabels, colLabels);
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.download = filename;
    link.click();
};
