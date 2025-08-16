"use client";

import { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Button } from './ui/button';
import { Lightbulb, Loader2 } from 'lucide-react';
import { suggestColumnCorrelation, SuggestColumnCorrelationOutput } from '@/ai/flows/suggest-column-correlation';
import { Alert, AlertDescription, AlertTitle } from './ui/alert';
import type { ColumnType } from '@/lib/utils';
import { useToast } from '@/hooks/use-toast';


interface AiInsightsProps {
    columns: string[];
    data: Record<string, any>[];
    columnTypes: Record<string, ColumnType>;
}

export function AiInsights({ columns, data, columnTypes }: AiInsightsProps) {
  const [targetColumn, setTargetColumn] = useState<string>('');
  const [isLoading, setIsLoading] = useState(false);
  const [result, setResult] = useState<SuggestColumnCorrelationOutput | null>(null);
  const { toast } = useToast();

  const handleAnalysis = async () => {
    if (!targetColumn) {
        toast({
            title: "Select a column",
            description: "Please select a target column to analyze.",
            variant: "destructive"
        });
        return;
    }

    setIsLoading(true);
    setResult(null);

    try {
        const datasetDescription = `The dataset has the following columns: ${columns.map(c => `${c} (type: ${columnTypes[c]})`).join(', ')}.`;
        
        const aiResult = await suggestColumnCorrelation({
            datasetDescription,
            targetColumn,
        });
        setResult(aiResult);
    } catch (error) {
        console.error("AI analysis failed:", error);
        toast({
            title: "Analysis Failed",
            description: "An error occurred while analyzing the data.",
            variant: "destructive"
        });
    } finally {
        setIsLoading(false);
    }
  };


  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2"><Lightbulb className="text-primary"/>AI Insights</CardTitle>
        <CardDescription>
          Select a column to find out which other column might best explain its distribution.
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="space-y-2">
            <label htmlFor="target-column" className="text-sm font-medium">Target Column</label>
            <Select value={targetColumn} onValueChange={setTargetColumn}>
              <SelectTrigger id="target-column">
                <SelectValue placeholder="Select a column..." />
              </SelectTrigger>
              <SelectContent>
                {columns.map(col => (
                  <SelectItem key={col} value={col}>{col}</SelectItem>
                ))}
              </SelectContent>
            </Select>
        </div>
        <Button onClick={handleAnalysis} disabled={isLoading} className="w-full">
            {isLoading ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : null}
            {isLoading ? 'Analyzing...' : 'Suggest Correlation'}
        </Button>
        {result && (
            <Alert>
                <AlertTitle>Suggestion: <span className="text-primary font-bold">{result.suggestedColumn}</span></AlertTitle>
                <AlertDescription className="mt-2">
                   <strong>Reasoning:</strong> {result.reason}
                </AlertDescription>
            </Alert>
        )}
      </CardContent>
    </Card>
  );
}
