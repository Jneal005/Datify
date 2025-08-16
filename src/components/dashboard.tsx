"use client";

import { useState, useMemo } from "react";
import { FileUploader } from "@/components/file-uploader";
import { DataTable } from "@/components/data-table";
import { DataChart } from "@/components/data-chart";
import { DataComparison } from "@/components/data-comparison";
import { AiInsights } from "@/components/ai-insights";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { inferColumnTypes, type ColumnType } from "@/lib/utils";
import type { ParsedData } from "@/lib/parsers";
import { Button } from "./ui/button";
import { exportToCsv, exportToXlsx } from "@/lib/exporters";
import { saveAs } from "file-saver";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "./ui/dropdown-menu";
import { Download, File as FileIcon, BarChart4, Lightbulb, ScatterChart } from "lucide-react";

export function Dashboard() {
  const [parsedData, setParsedData] = useState<ParsedData | null>(null);
  const [fileName, setFileName] = useState<string>("");
  const [key, setKey] = useState<number>(0);

  const columnTypes = useMemo(() => {
    return parsedData ? inferColumnTypes(parsedData.data) : {};
  }, [parsedData]);

  const handleDataParsed = (data: ParsedData, name: string) => {
    setParsedData(data);
    setFileName(name);
  };

  const handleReset = () => {
    setParsedData(null);
    setFileName("");
    setKey(prevKey => prevKey + 1);
  };
  
  const handleExport = (format: 'csv' | 'xlsx') => {
    if (!parsedData) return;
    
    const baseFileName = fileName.split('.').slice(0, -1).join('.');

    if (format === 'csv') {
      const csv = exportToCsv(parsedData.data, parsedData.headers);
      const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
      saveAs(blob, `${baseFileName}.csv`);
    } else if (format === 'xlsx') {
      const xlsx = exportToXlsx(parsedData.data, parsedData.headers);
      saveAs(xlsx, `${baseFileName}.xlsx`);
    }
  };


  if (!parsedData) {
    return (
      <div className="flex flex-col items-center justify-center min-h-screen p-4 bg-muted/20">
        <div className="text-center mb-8">
            <h1 className="text-4xl font-bold tracking-tighter text-foreground">Data Visuals</h1>
            <p className="text-lg text-muted-foreground mt-2">Upload your data to get started</p>
        </div>
        <FileUploader key={key} onDataParsed={handleDataParsed} />
      </div>
    );
  }

  const { headers, data } = parsedData;

  return (
    <div className="flex flex-col h-screen p-4 md:p-6 gap-4">
        <header className="flex items-center justify-between">
            <div className="flex items-center gap-4">
                <h1 className="text-2xl font-bold">Data Visuals</h1>
                <span className="text-sm text-muted-foreground">{fileName} ({data.length} rows)</span>
            </div>
            <div className="flex items-center gap-2">
                <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                        <Button variant="outline">
                            <Download className="w-4 h-4 mr-2" />
                            Export
                        </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent>
                        <DropdownMenuItem onSelect={() => handleExport('csv')}>Export as CSV</DropdownMenuItem>
                        <DropdownMenuItem onSelect={() => handleExport('xlsx')}>Export as XLSX</DropdownMenuItem>
                    </DropdownMenuContent>
                </DropdownMenu>
                <Button onClick={handleReset} variant="outline">Start Over</Button>
            </div>
        </header>

        <Tabs defaultValue="data" className="flex flex-col flex-grow w-full">
            <TabsList className="w-full sm:w-auto self-start">
            <TabsTrigger value="data"><FileIcon className="w-4 h-4 mr-2"/>Data</TabsTrigger>
            <TabsTrigger value="chart"><BarChart4 className="w-4 h-4 mr-2"/>Chart</TabsTrigger>
            <TabsTrigger value="comparison"><ScatterChart className="w-4 h-4 mr-2"/>Comparison</TabsTrigger>
            <TabsTrigger value="insights"><Lightbulb className="w-4 h-4 mr-2"/>AI Insights</TabsTrigger>
            </TabsList>
            <TabsContent value="data" className="flex-grow mt-4 h-0">
                <DataTable columns={headers} data={data} />
            </TabsContent>
            <TabsContent value="chart" className="flex-grow mt-4 h-0">
                <DataChart columns={headers} data={data} columnTypes={columnTypes} />
            </TabsContent>
            <TabsContent value="comparison" className="flex-grow mt-4 h-0">
                <DataComparison columns={headers} data={data} columnTypes={columnTypes} />
            </TabsContent>
            <TabsContent value="insights" className="flex-grow mt-4">
                <AiInsights columns={headers} data={data} columnTypes={columnTypes} />
            </TabsContent>
        </Tabs>
    </div>
  );
}
