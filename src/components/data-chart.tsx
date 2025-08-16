"use client";

import { useState, useMemo, useRef } from 'react';
import type { ColumnType } from '@/lib/utils';
import {
  Bar,
  BarChart,
  Line,
  LineChart,
  Pie,
  PieChart,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from 'recharts';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Button } from './ui/button';
import { Download, PieChart as PieChartIcon, BarChart4 as BarChartIcon } from 'lucide-react';
import {
  Tooltip as UiTooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip"
import { ToggleGroup, ToggleGroupItem } from './ui/toggle-group';

interface DataChartProps {
  data: Record<string, any>[];
  columns: string[];
  columnTypes: Record<string, ColumnType>;
}

const CHART_COLORS = ['hsl(var(--chart-1))', 'hsl(var(--chart-2))', 'hsl(var(--chart-3))', 'hsl(var(--chart-4))', 'hsl(var(--chart-5))'];

export function DataChart({ data, columns, columnTypes }: DataChartProps) {
  const [selectedColumn, setSelectedColumn] = useState<string>(columns.filter(c => columnTypes[c] !== 'other')[0] || columns[0]);
  const [chartType, setChartType] = useState<'bar' | 'pie'>('bar');
  const chartRef = useRef<HTMLDivElement>(null);

  const selectedColumnType = columnTypes[selectedColumn];

  // Reset chart type if column type changes
  useMemo(() => {
    if (selectedColumnType !== 'categorical') {
      setChartType('bar');
    }
  }, [selectedColumnType, selectedColumn]);


  const chartData = useMemo(() => {
    if (!selectedColumn) return [];

    const type = columnTypes[selectedColumn];

    if (type === 'categorical') {
      const counts = data.reduce((acc, row) => {
        const value = row[selectedColumn] || 'N/A';
        acc[value] = (acc[value] || 0) + 1;
        return acc;
      }, {} as Record<string, number>);

      return Object.entries(counts)
        .map(([name, value]) => ({ name, value }))
        .sort((a, b) => b.value - a.value)
        .slice(0, 20); // Limit to top 20 categories for readability
    }
    
    if (type === 'numeric') {
        return data.map((row, index) => ({
            name: index + 1,
            value: Number(String(row[selectedColumn]).replace(/[,%$]/g, '')) || 0,
        }));
    }

    return [];
  }, [data, selectedColumn, columnTypes]);
  

  const renderChart = () => {
    if (!selectedColumn || chartData.length === 0) {
        return <div className="flex items-center justify-center h-full text-muted-foreground">Please select a column to display a chart.</div>;
    }

    if (selectedColumnType === 'categorical') {
        if (chartType === 'pie') {
            return (
                <PieChart>
                    <Tooltip cursor={{ fill: 'hsl(var(--muted))' }} />
                    <Legend />
                    <Pie data={chartData} dataKey="value" nameKey="name" cx="50%" cy="50%" outerRadius={Math.min(200, (chartRef.current?.offsetHeight || 400) / 2 - 40)} label>
                         {chartData.map((entry, index) => (
                            <Cell key={`cell-${index}`} fill={CHART_COLORS[index % CHART_COLORS.length]} />
                        ))}
                    </Pie>
                </PieChart>
            )
        }
      return (
        <BarChart data={chartData}>
          <CartesianGrid strokeDasharray="3 3" vertical={false}/>
          <XAxis dataKey="name" tick={{ fontSize: 12 }} />
          <YAxis allowDecimals={false} tick={{ fontSize: 12 }}/>
          <Tooltip cursor={{ fill: 'hsl(var(--muted))' }} />
          <Bar dataKey="value" fill="hsl(var(--primary))" name={selectedColumn} />
        </BarChart>
      );
    }

    if (selectedColumnType === 'numeric') {
      return (
        <LineChart data={chartData}>
          <CartesianGrid strokeDasharray="3 3" />
          <XAxis dataKey="name" type="number" domain={['dataMin', 'dataMax']} label={{ value: "Row Index", position: 'insideBottom', offset: -5, fontSize: 12 }} tick={{ fontSize: 12 }} />
          <YAxis tick={{ fontSize: 12 }} />
          <Tooltip cursor={{ strokeDasharray: '3 3' }} />
          <Line type="monotone" dataKey="value" stroke="hsl(var(--primary))" name={selectedColumn} dot={false} />
        </LineChart>
      );
    }
    
    return <div className="flex items-center justify-center h-full text-muted-foreground">This column type cannot be charted.</div>;
  }
  
  return (
    <div className="flex flex-col h-full">
      <div className="flex flex-col items-start gap-4 mb-4 sm:flex-row sm:items-center">
        <div className="flex items-center flex-wrap gap-2">
            <h3 className="text-lg font-semibold">Visualize Column:</h3>
            <Select value={selectedColumn} onValueChange={setSelectedColumn}>
                <SelectTrigger className="w-[180px]">
                    <SelectValue placeholder="Select a column" />
                </SelectTrigger>
                <SelectContent>
                    {columns.filter(c => columnTypes[c] !== 'other').map((col) => (
                    <SelectItem key={col} value={col}>
                        {col}
                    </SelectItem>
                    ))}
                </SelectContent>
            </Select>
            {selectedColumnType === 'categorical' && (
                <ToggleGroup type="single" value={chartType} onValueChange={(value) => {if(value) setChartType(value as 'bar' | 'pie')}} size="sm">
                    <ToggleGroupItem value="bar" aria-label="Bar chart">
                        <BarChartIcon className="w-4 h-4" />
                    </ToggleGroupItem>
                    <ToggleGroupItem value="pie" aria-label="Pie chart">
                        <PieChartIcon className="w-4 h-4" />
                    </ToggleGroupItem>
                </ToggleGroup>
            )}
        </div>
        <div className="flex gap-2 ml-auto">
            <TooltipProvider>
                <UiTooltip>
                    <TooltipTrigger asChild>
                        <Button variant="outline" size="sm" disabled>
                            <Download className="w-4 h-4 mr-2" />
                            PNG
                        </Button>
                    </TooltipTrigger>
                    <TooltipContent>
                        <p>Export functionality requires additional setup.</p>
                    </TooltipContent>
                </UiTooltip>
                 <UiTooltip>
                    <TooltipTrigger asChild>
                         <Button variant="outline" size="sm" disabled>
                            <Download className="w-4 h-4 mr-2" />
                            PDF
                        </Button>
                    </TooltipTrigger>
                    <TooltipContent>
                        <p>Export functionality requires additional setup.</p>
                    </TooltipContent>
                </UiTooltip>
            </TooltipProvider>
        </div>
      </div>
      <div className="flex-1 w-full h-full" ref={chartRef}>
        <ResponsiveContainer width="100%" height="100%">
          {renderChart()}
        </ResponsiveContainer>
      </div>
    </div>
  );
}
