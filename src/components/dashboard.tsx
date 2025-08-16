"use client";

import { useState } from "react";
import type { ParsedData } from "@/lib/parsers";
import { FileUploader } from "@/components/file-uploader";
import { DataViewLogo } from "@/components/icons";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { DataChart } from "@/components/data-chart";
import { DataTable } from "@/components/data-table";
import { AiInsights } from "@/components/ai-insights";
import { Button } from "./ui/button";
import { FileUp, Table, BarChart4 } from "lucide-react";
import { inferColumnTypes } from "@/lib/utils";

export function Dashboard() {
  const [parsedData, setParsedData] = useState<ParsedData | null>(null);
  const [fileName, setFileName] = useState<string>("");
  const [key, setKey] = useState<number>(0);

  const handleDataParsed = (data: ParsedData, name: string) => {
    setParsedData(data);
    setFileName(name);
  };

  const handleReset = () => {
    setParsedData(null);
    setFileName("");
    setKey(prevKey => prevKey + 1);
  };
  
  if (!parsedData) {
    return (
      <div className="flex flex-col items-center justify-center min-h-screen p-4">
        <div className="flex items-center gap-4 mb-8">
            <DataViewLogo className="w-12 h-12 text-primary" />
            <h1 className="text-4xl font-bold tracking-tighter text-foreground">DataView</h1>
        </div>
        <FileUploader key={key} onDataParsed={handleDataParsed} />
      </div>
    );
  }

  const columnTypes = inferColumnTypes(parsedData.data);

  return (
    <div className="flex flex-col h-screen">
      <header className="flex items-center h-16 px-4 border-b shrink-0 md:px-6">
        <div className="flex items-center gap-2">
            <DataViewLogo className="w-8 h-8 text-primary" />
            <span className="text-lg font-semibold">DataView</span>
        </div>
        <div className="flex items-center w-full gap-4 ml-auto md:gap-2 lg:gap-4">
            <div className="ml-auto text-sm text-muted-foreground">
              {fileName}
            </div>
            <Button variant="outline" size="sm" onClick={handleReset}>
                <FileUp className="w-4 h-4 mr-2" />
                Upload New File
            </Button>
        </div>
      </header>
      <main className="flex-1 p-4 overflow-hidden md:p-6">
        <div className="grid h-full gap-6 md:grid-cols-[300px_1fr]">
            <aside className="flex flex-col gap-6">
                <AiInsights columns={parsedData.headers} data={parsedData.data} columnTypes={columnTypes}/>
            </aside>
            <div className="h-full overflow-hidden">
                <Tabs defaultValue="chart" className="flex flex-col h-full">
                    <TabsList className="mb-4">
                        <TabsTrigger value="chart"><BarChart4 className="w-4 h-4 mr-2"/>Chart View</TabsTrigger>
                        <TabsTrigger value="table"><Table className="w-4 h-4 mr-2"/>Table View</TabsTrigger>
                    </TabsList>
                    <TabsContent value="chart" className="flex-1 overflow-auto">
                        <Card className="h-full">
                            <CardContent className="h-full p-2 pt-6 md:p-6">
                                <DataChart data={parsedData.data} columns={parsedData.headers} columnTypes={columnTypes} />
                            </CardContent>
                        </Card>
                    </TabsContent>
                    <TabsContent value="table" className="flex-1 overflow-auto">
                        <Card className="h-full">
                            <CardContent className="h-full p-2 md:p-6">
                                <DataTable columns={parsedData.headers} data={parsedData.data} />
                            </CardContent>
                        </Card>
                    </TabsContent>
                </Tabs>
            </div>
        </div>
      </main>
    </div>
  );
}
