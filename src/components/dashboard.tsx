"use client";

import { useState, useMemo } from "react";
import { FileUploader } from "@/components/file-uploader";
import { DataViewLogo } from "@/components/icons";
import { Button } from "./ui/button";
import { BarChart, Book, ChevronsRight, Download, Filter, HardDrive, LayoutGrid, Lightbulb, ListFilter, MoreHorizontal } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "./ui/card";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger, DropdownMenuSeparator } from "./ui/dropdown-menu";
import { RadialBar, RadialBarChart } from "recharts";
import { Bar, BarChart as BarChartComponent, ResponsiveContainer, XAxis, YAxis, Tooltip, Legend, AreaChart, Area } from 'recharts';
import type { ParsedData } from "@/lib/parsers";
import { exportToCsv, exportToXlsx } from "@/lib/exporters";
import { saveAs } from "file-saver";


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


  const {
    kpis,
    physicianProfitabilityData,
    ageGroupData,
    sidebarFilters
  } = useMemo(() => {
    if (!parsedData) {
      return { kpis: {}, physicianProfitabilityData: [], ageGroupData: [], sidebarFilters: [] };
    }
    const data = parsedData.data;

    // KPI Calculations
    const totalPatients = data.length;
    
    const totalLengthOfStay = data.reduce((acc, row) => acc + (Number(row['Length of Stay (in days)']) || 0), 0);
    const avgLengthOfStay = totalPatients > 0 ? Math.round(totalLengthOfStay / totalPatients) : 0;
    
    const totalProfit = data.reduce((acc, row) => acc + (Number(String(row['Profit']).replace(/[,%$]/g, '')) || 0), 0);
    const totalCosts = data.reduce((acc, row) => acc + (Number(String(row['Costs']).replace(/[,%$]/g, '')) || 0), 0);

    const costKPI = totalCosts > 0 ? -34 : 0; // static as per design
    const profitKPI = totalProfit > 0 ? 59 : 0; // static as per design

    // Physician Profitability
    const physicianProfit = data.reduce((acc, row) => {
        const physician = row['Physician'];
        const profit = Number(String(row['Profit']).replace(/[,%$]/g, '')) || 0;
        if (physician) {
            acc[physician] = (acc[physician] || 0) + profit;
        }
        return acc;
    }, {} as Record<string, number>);

    const physicianProfitabilityData = Object.entries(physicianProfit)
        .map(([name, profit]) => ({ name, profit }))
        .sort((a, b) => b.profit - a.profit)
        .slice(0, 8);
    
    // Age Groups
    const ageGroups: Record<string, number> = {
      '0-12': 0, '12-18': 0, '18-30': 0, '30-50': 0, 
      '50-65': 0, '65-75': 0, '75-85': 0, 'Over 85': 0,
    };
    data.forEach(row => {
        const ageGroup = row['Age Groups'];
        if (ageGroups.hasOwnProperty(ageGroup)) {
            ageGroups[ageGroup]++;
        }
    });
    const ageGroupData = Object.entries(ageGroups).map(([name, value]) => ({ name, value }));
    
    // Sidebar Filters
    const potentialFilters = ['Fiscal Year Name', 'Episode Admission Month', 'Gender', 'DRG Label'];
    const sidebarFilters = potentialFilters.filter(h => parsedData.headers.includes(h));


    return {
      kpis: {
        avgLengthOfStay,
        totalPatients,
        totalProfit,
        costKPI,
        profitKPI,
      },
      physicianProfitabilityData,
      ageGroupData,
      sidebarFilters
    };

  }, [parsedData]);
  
  if (!parsedData) {
    return (
      <div className="flex flex-col items-center justify-center min-h-screen p-4 bg-gray-50">
        <div className="text-center">
            <DataViewLogo className="w-16 h-16 mx-auto mb-4 text-blue-600" />
            <h1 className="text-4xl font-bold tracking-tighter text-gray-900">Patient Costing Analysis</h1>
            <p className="text-lg text-gray-500 mt-2">Upload your data to get started</p>
        </div>
        <FileUploader key={key} onDataParsed={handleDataParsed} />
      </div>
    );
  }

  const formatCurrency = (value: number) => {
    if (value >= 1000000) return `$${(value / 1000000).toFixed(1)}M`;
    if (value >= 1000) return `$${(value / 1000).toFixed(1)}K`;
    return `$${value}`;
  }


  return (
    <div className="flex flex-col h-screen bg-gray-50 text-gray-800">
      <header className="flex items-center h-16 px-4 border-b shrink-0 md:px-6 bg-white">
        <div className="flex items-center gap-2">
            <Button variant="outline" size="icon"><LayoutGrid className="w-5 h-5"/></Button>
            <h1 className="text-lg font-semibold">Patient Costing</h1>
        </div>
        <nav className="flex items-center gap-4 mx-auto">
            <Button variant="link" className="text-lg text-orange-500 font-semibold border-b-2 border-orange-500">Analysis</Button>
            <Button variant="link" className="text-lg text-gray-500">Story</Button>
        </nav>
        <div className="flex items-center w-auto gap-2 ml-auto">
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="outline" disabled={!parsedData}>
                  <Download className="w-4 h-4 mr-2" />
                  Export
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent>
                <DropdownMenuItem onSelect={() => handleExport('csv')}>
                  Export as CSV
                </DropdownMenuItem>
                <DropdownMenuItem onSelect={() => handleExport('xlsx')}>
                  Export as XLSX
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
            <Button variant="outline"><Book className="w-4 h-4 mr-2"/> Overview <ChevronsRight className="w-4 h-4 ml-2"/></Button>
            <Button variant="ghost" size="icon" disabled><ChevronsRight className="w-5 h-5 transform rotate-180" /></Button>
            <Button variant="ghost" size="icon"><ChevronsRight className="w-5 h-5" /></Button>
            <div className="ml-4 flex items-center gap-4">
              <Button variant="ghost"><LayoutGrid className="w-5 h-5 mr-2"/> Selections</Button>
              <Button variant="ghost"><Lightbulb className="w-5 h-5 mr-2"/> Insights</Button>
            </div>
        </div>
      </header>

      <main className="flex-1 p-4 overflow-hidden md:p-6">
        <div className="grid h-full gap-6 md:grid-cols-[300px_1fr]">
            <aside className="flex flex-col gap-4 p-4 bg-white rounded-lg border">
                <h2 className="text-xl font-semibold">Overview</h2>
                <div className="space-y-4">
                  {sidebarFilters.map(filter => (
                     <Card key={filter}>
                        <CardHeader><CardTitle className="text-sm font-medium flex items-center justify-between"><span>{filter}</span> <Filter className="w-4 h-4"/></CardTitle></CardHeader>
                    </Card>
                  ))}
                  {parsedData.headers.includes('Age Groups') && (
                    <Card>
                      <CardHeader><CardTitle className="text-sm font-medium flex items-center justify-between"><span>Age Groups</span> <Filter className="w-4 h-4"/></CardTitle></CardHeader>
                      <CardContent>
                        <ul className="text-sm space-y-1">
                          {ageGroupData.map(item => <li key={item.name} className="flex justify-between"><span>{item.name}</span><span>{item.value}</span></li>)}
                        </ul>
                      </CardContent>
                    </Card>
                  )}
                </div>
            </aside>
            <div className="h-full overflow-hidden space-y-6">
                <div className="grid gap-6 md:grid-cols-3">
                  <Card>
                    <CardHeader>
                      <CardTitle className="text-gray-500">Avg. Length of Stay (in days)</CardTitle>
                    </CardHeader>
                    <CardContent>
                      <p className="text-5xl font-bold text-blue-600">{kpis.avgLengthOfStay ?? 'N/A'}</p>
                    </CardContent>
                  </Card>
                  <Card>
                    <CardHeader>
                      <CardTitle className="text-gray-500">Total Number of Patients</CardTitle>
                    </CardHeader>
                    <CardContent>
                      <p className="text-5xl font-bold text-blue-600">{kpis.totalPatients?.toLocaleString() ?? 'N/A'}</p>
                    </CardContent>
                  </Card>
                   <Card>
                    <CardHeader>
                      <CardTitle className="text-gray-500">Profit</CardTitle>
                    </CardHeader>
                    <CardContent>
                      <p className="text-5xl font-bold text-blue-600">{kpis.totalProfit?.toLocaleString('en-US', { style: 'currency', currency: 'USD' }) ?? 'N/A'}</p>
                    </CardContent>
                  </Card>
                </div>
                <div className="grid gap-6 md:grid-cols-3 h-full">
                    <div className="col-span-1 space-y-6">
                        <Card className="h-[calc(50%-1.5rem)]">
                            <CardHeader><CardTitle className="text-sm">Costs</CardTitle></CardHeader>
                            <CardContent className="h-full">
                                <ResponsiveContainer width="100%" height="80%">
                                    <RadialBarChart innerRadius="80%" outerRadius="100%" data={[{ value: kpis.costKPI }]} startAngle={180} endAngle={-180}>
                                        <RadialBar minAngle={15} dataKey='value' cornerRadius={10} background fill="#3b82f6" />
                                        <text x="50%" y="50%" textAnchor="middle" dominantBaseline="middle" className="text-3xl font-bold fill-gray-800">
                                            {kpis.costKPI}%
                                        </text>
                                    </RadialBarChart>
                                </ResponsiveContainer>
                            </CardContent>
                        </Card>
                         <Card className="h-[calc(50%-1.5rem)]">
                            <CardHeader><CardTitle className="text-sm">Profit</CardTitle></CardHeader>
                            <CardContent className="h-full">
                                <ResponsiveContainer width="100%" height="80%">
                                    <RadialBarChart innerRadius="80%" outerRadius="100%" data={[{ value: kpis.profitKPI }]} startAngle={180} endAngle={-180}>
                                        <RadialBar minAngle={15} dataKey='value' cornerRadius={10} background fill="#3b82f6" />
                                        <text x="50%" y="50%" textAnchor="middle" dominantBaseline="middle" className="text-3xl font-bold fill-gray-800">
                                            {kpis.profitKPI}%
                                        </text>
                                    </RadialBarChart>
                                </ResponsiveContainer>
                            </CardContent>
                        </Card>
                    </div>
                     <Card className="col-span-2">
                        <CardHeader>
                            <CardTitle>Physician Profitability</CardTitle>
                        </CardHeader>
                        <CardContent>
                            <ResponsiveContainer width="100%" height={300}>
                                <BarChartComponent data={physicianProfitabilityData} layout="vertical" margin={{ left: 20, right: 20 }}>
                                    <XAxis type="number" hide />
                                    <YAxis type="category" dataKey="name" width={80} tick={{ fontSize: 12 }} />
                                    <Tooltip formatter={(value: number) => new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(value)} />
                                    <Bar dataKey="profit" fill="#8884d8" background={{ fill: '#eee' }}>
                                        {
                                            physicianProfitabilityData.map((entry, index) => (
                                                <Bar key={`cell-${index}`} fill={entry.profit > 1000000 ? '#3b82f6' : entry.profit > 500000 ? '#60a5fa' : '#93c5fd'} />
                                            ))
                                        }
                                    </Bar>
                                </BarChartComponent>
                            </ResponsiveContainer>
                        </CardContent>
                    </Card>
                </div>
            </div>
        </div>
      </main>
    </div>
  );
}
