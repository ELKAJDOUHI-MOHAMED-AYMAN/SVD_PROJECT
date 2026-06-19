import { useState } from "react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Plus, Minus, Upload, Download } from "lucide-react";
import { cn } from "@/lib/utils";

interface MatrixEditorProps {
  data: number[][];
  rowLabels: string[];
  colLabels: string[];
  onDataChange: (data: number[][], rowLabels: string[], colLabels: string[]) => void;
  rowLabelTitle?: string;
  colLabelTitle?: string;
}

export function MatrixEditor({
  data,
  rowLabels,
  colLabels,
  onDataChange,
  rowLabelTitle = "Lignes",
  colLabelTitle = "Colonnes",
}: MatrixEditorProps) {
  const [editingCell, setEditingCell] = useState<{ row: number; col: number } | null>(null);

  const handleCellChange = (row: number, col: number, value: string) => {
    const newData = data.map((r, i) =>
      i === row ? r.map((c, j) => (j === col ? Number(value) || 0 : c)) : r
    );
    onDataChange(newData, rowLabels, colLabels);
  };

  const handleRowLabelChange = (index: number, value: string) => {
    const newLabels = [...rowLabels];
    newLabels[index] = value;
    onDataChange(data, newLabels, colLabels);
  };

  const handleColLabelChange = (index: number, value: string) => {
    const newLabels = [...colLabels];
    newLabels[index] = value;
    onDataChange(data, rowLabels, newLabels);
  };

  const addRow = () => {
    const newData = [...data, Array(colLabels.length).fill(0)];
    const newRowLabels = [...rowLabels, `Ligne ${rowLabels.length + 1}`];
    onDataChange(newData, newRowLabels, colLabels);
  };

  const removeRow = () => {
    if (data.length > 1) {
      onDataChange(data.slice(0, -1), rowLabels.slice(0, -1), colLabels);
    }
  };

  const addColumn = () => {
    const newData = data.map((row) => [...row, 0]);
    const newColLabels = [...colLabels, `Col ${colLabels.length + 1}`];
    onDataChange(newData, rowLabels, newColLabels);
  };

  const removeColumn = () => {
    if (colLabels.length > 1) {
      onDataChange(
        data.map((row) => row.slice(0, -1)),
        rowLabels,
        colLabels.slice(0, -1)
      );
    }
  };

  const getCellColor = (value: number, max: number) => {
    if (max === 0) return "bg-muted/50";
    const intensity = value / max;
    if (intensity === 0) return "bg-muted/30";
    if (intensity < 0.25) return "bg-primary/10";
    if (intensity < 0.5) return "bg-primary/25";
    if (intensity < 0.75) return "bg-primary/40";
    return "bg-primary/60";
  };

  const maxValue = Math.max(...data.flat());

  const exportCSV = () => {
    let csv = "," + colLabels.join(",") + "\n";
    data.forEach((row, i) => {
      csv += rowLabels[i] + "," + row.join(",") + "\n";
    });
    const blob = new Blob([csv], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "matrix_data.csv";
    a.click();
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap gap-2">
        <Button variant="outline" size="sm" onClick={addRow}>
          <Plus className="h-4 w-4 mr-1" /> {rowLabelTitle}
        </Button>
        <Button variant="outline" size="sm" onClick={removeRow}>
          <Minus className="h-4 w-4 mr-1" /> {rowLabelTitle}
        </Button>
        <Button variant="outline" size="sm" onClick={addColumn}>
          <Plus className="h-4 w-4 mr-1" /> {colLabelTitle}
        </Button>
        <Button variant="outline" size="sm" onClick={removeColumn}>
          <Minus className="h-4 w-4 mr-1" /> {colLabelTitle}
        </Button>
        <Button variant="outline" size="sm" onClick={exportCSV}>
          <Download className="h-4 w-4 mr-1" /> Export CSV
        </Button>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full border-collapse">
          <thead>
            <tr>
              <th className="p-2 text-left text-sm font-medium text-muted-foreground min-w-[100px]">
                {rowLabelTitle} / {colLabelTitle}
              </th>
              {colLabels.map((label, i) => (
                <th key={i} className="p-1 min-w-[80px]">
                  <Input
                    value={label}
                    onChange={(e) => handleColLabelChange(i, e.target.value)}
                    className="text-center text-sm h-8 font-medium"
                  />
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {data.map((row, rowIndex) => (
              <tr key={rowIndex} className={rowIndex % 2 === 0 ? "" : "bg-muted/20"}>
                <td className="p-1">
                  <Input
                    value={rowLabels[rowIndex]}
                    onChange={(e) => handleRowLabelChange(rowIndex, e.target.value)}
                    className="text-sm h-8 font-medium"
                  />
                </td>
                {row.map((cell, colIndex) => (
                  <td key={colIndex} className="p-1">
                    <Input
                      type="number"
                      min="0"
                      value={cell}
                      onChange={(e) => handleCellChange(rowIndex, colIndex, e.target.value)}
                      onFocus={() => setEditingCell({ row: rowIndex, col: colIndex })}
                      onBlur={() => setEditingCell(null)}
                      className={cn(
                        "text-center text-sm h-10 transition-colors",
                        editingCell?.row === rowIndex && editingCell?.col === colIndex
                          ? "ring-2 ring-primary"
                          : getCellColor(cell, maxValue)
                      )}
                    />
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
