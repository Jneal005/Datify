"use client";

import { useState, useMemo } from 'react';
import type { ColumnType } from '@/lib/utils';
import {
  ScatterChart,
  Scatter,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  ZAxis,
} from 'recharts';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';

interface DataComparisonProps {
  data: Record<string, any>[];
  columns: string[];
  columnTypes: Record<string, ColumnType>;
}

export function DataComparison({ data, columns, columnTypes }: DataComparisonProps) {
  const numericColumns = useMemo(() => columns.filter(c => columnTypes[c] === 'numeric'), [columns, columnTypes]);
  
  const [xAxisCol, setXAxisCol] = useState<string>(numericColumns[0] || '');
  const [yAxisCol, setYAxisCol] = useState<string>(numericColumns[1] || '');

  const cleanValue = (value: any) => {
    if (value === null || value === undefined) return null;
    const cleaned = String(value).replace(/[,%$]/g, '');
    const num = Number(cleaned);
    return isNaN(num) ? null : num;
  };

  const chartData = useMemo(() => {
    if (!xAxisCol || !yAxisCol) return [];
    
    return data.map((row) => ({
      x: cleanValue(row[xAxisCol]),
      y: cleanValue(row[yAxisCol]),
    })).filter(d => d.x !== null && d.y !== null);
  }, [data, xAxisCol, yAxisCol]);

  const renderChart = () => {
    if (!xAxisCol || !yAxisCol) {
        return <div className="flex items-center justify-center h-full text-muted-foreground">Please select two numeric columns to compare.</div>;
    }
    if (chartData.length === 0) {
        return <div className="flex items-center justify-center h-full text-muted-foreground">No valid data to display for the selected columns.</div>;
    }

    return (
        <ScatterChart
            margin={{
                top: 20,
                right: 20,
                bottom: 20,
                left: 20,
            }}
        >
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis type="number" dataKey="x" name={xAxisCol} unit="" tick={{ fontSize: 12 }} />
            <YAxis type="number" dataKey="y" name={yAxisCol} unit="" tick={{ fontSize: 12 }} />
            <Tooltip cursor={{ strokeDasharray: '3 3' }} />
            <Scatter name="Comparison" data={chartData} fill="hsl(var(--primary))" />
        </ScatterChart>
    );
  }

  return (
    <div className="flex flex-col h-full">
      <div className="flex flex-col items-start gap-4 mb-4 sm:flex-row sm:items-center">
        <div className="flex items-center flex-wrap gap-4">
            <div className="flex items-center gap-2">
                <h3 className="text-lg font-semibold">X-Axis:</h3>
                <Select value={xAxisCol} onValueChange={setXAxisCol}>
                    <SelectTrigger className="w-[180px]">
                        <SelectValue placeholder="Select X-Axis" />
                    </SelectTrigger>
                    <SelectContent>
                        {numericColumns.map((col) => (
                        <SelectItem key={`x-${col}`} value={col}>
                            {col}
                        </SelectItem>
                        ))}
                    </SelectContent>
                </Select>
            </div>
             <div className="flex items-center gap-2">
                <h3 className="text-lg font-semibold">Y-Axis:</h3>
                <Select value={yAxisCol} onValueChange={setYAxisCol}>
                    <SelectTrigger className="w-[180px]">
                        <SelectValue placeholder="Select Y-Axis" />
                    </SelectTrigger>
                    <SelectContent>
                        {numericColumns.map((col) => (
                        <SelectItem key={`y-${col}`} value={col}>
                            {col}
                        </SelectItem>
                        ))}
                    </SelectContent>
                </Select>
            </div>
        </div>
      </div>
      <div className="flex-1 w-full h-full">
        <ResponsiveContainer width="100%" height="100%">
          {renderChart()}
        </ResponsiveContainer>
      </div>
    </div>
  );
}
