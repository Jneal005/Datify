"use client";

import { useState } from "react";
import { FileUploader } from "@/components/file-uploader";
import { DataViewLogo } from "@/components/icons";
import { Button } from "./ui/button";
import { BarChart, Book, ChevronsRight, Filter, HardDrive, LayoutGrid, Lightbulb, ListFilter, MoreHorizontal } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "./ui/card";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "./ui/dropdown-menu";
import { RadialBar, RadialBarChart } from "recharts";
import { Bar, BarChart as BarChartComponent, ResponsiveContainer, XAxis, YAxis, Tooltip, Legend, AreaChart, Area } from 'recharts';


export function Dashboard() {
  const [parsedData, setParsedData] = useState<any | null>(null);
  const [fileName, setFileName] = useState<string>("");
  const [key, setKey] = useState<number>(0);

  const handleDataParsed = (data: any, name: string) => {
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

  const ageGroupData = [
    { name: '0-12', value: 0 },
    { name: '12-18', value: 1 },
    { name: '18-30', value: 2 },
    { name: '30-50', value: 3 },
    { name: '50-65', value: 4 },
    { name: '65-75', value: 5 },
    { name: '75-85', value: 6 },
    { name: 'Over 85', value: 7 },
  ];

  const physicianProfitabilityData = [
    { name: 'C2888811', profit: 2113852 },
    { name: 'C3335390', profit: 1391830 },
    { name: 'C4002477', profit: 1205992 },
    { name: 'C2702067', profit: 648496 },
    { name: 'C3289011', profit: 569593 },
    { name: 'C3257410', profit: 538511 },
    { name: 'C3494693', profit: 327534 },
    { name: 'C3290813', profit: 48506 },
  ];

  const profitabilityByYearData = [
    { name: 'Jan', profit: -268764 },
    { name: 'Feb', profit: -500000 },
    { name: 'Mar', profit: -1000000 },
    { name: 'Apr', profit: -1500000 },
    { name: 'May', profit: -2000000 },
    { name: 'Jun', profit: -2500000 },
    { name: 'Jul', profit: -3000000 },
  ];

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
                  <Card>
                    <CardHeader><CardTitle className="text-sm font-medium">Fiscal Year Name</CardTitle></CardHeader>
                  </Card>
                   <Card>
                    <CardHeader><CardTitle className="text-sm font-medium">Episode Admission Month</CardTitle></CardHeader>
                  </Card>
                  <Card>
                    <CardHeader><CardTitle className="text-sm font-medium flex items-center justify-between"><span>Age Groups</span> <Filter className="w-4 h-4"/></CardTitle></CardHeader>
                    <CardContent>
                      <ul className="text-sm space-y-1">
                        {ageGroupData.map(item => <li key={item.name} className="flex justify-between"><span>{item.name}</span><span>{item.value}</span></li>)}
                      </ul>
                    </CardContent>
                  </Card>
                   <Card>
                    <CardHeader><CardTitle className="text-sm font-medium flex items-center justify-between"><span>Gender</span> <Filter className="w-4 h-4"/></CardTitle></CardHeader>
                  </Card>
                   <Card>
                    <CardHeader><CardTitle className="text-sm font-medium flex items-center justify-between"><span>DRG Label</span> <Filter className="w-4 h-4"/></CardTitle></CardHeader>
                  </Card>
                </div>
            </aside>
            <div className="h-full overflow-hidden space-y-6">
                <div className="grid gap-6 md:grid-cols-3">
                  <Card>
                    <CardHeader>
                      <CardTitle className="text-gray-500">Avg. Length of Stay (in days)</CardTitle>
                    </CardHeader>
                    <CardContent>
                      <p className="text-5xl font-bold text-blue-600">13</p>
                    </CardContent>
                  </Card>
                  <Card>
                    <CardHeader>
                      <CardTitle className="text-gray-500">Total Number of Patients</CardTitle>
                    </CardHeader>
                    <CardContent>
                      <p className="text-5xl font-bold text-blue-600">10,720</p>
                    </CardContent>
                  </Card>
                   <Card>
                    <CardHeader>
                      <CardTitle className="text-gray-500">Profit</CardTitle>
                    </CardHeader>
                    <CardContent>
                      <p className="text-5xl font-bold text-blue-600">-3,808,321</p>
                    </CardContent>
                  </Card>
                </div>
                <div className="grid gap-6 md:grid-cols-3 h-full">
                    <div className="col-span-1 space-y-6">
                        <Card className="h-[calc(50%-1.5rem)]">
                            <CardHeader><CardTitle className="text-sm">Costs</CardTitle></CardHeader>
                            <CardContent className="h-full">
                                <ResponsiveContainer width="100%" height="80%">
                                    <RadialBarChart innerRadius="80%" outerRadius="100%" data={[{ value: -34 }]} startAngle={180} endAngle={-180}>
                                        <RadialBar minAngle={15} dataKey='value' cornerRadius={10} background fill="#3b82f6" />
                                        <text x="50%" y="50%" textAnchor="middle" dominantBaseline="middle" className="text-3xl font-bold fill-gray-800">
                                            -34%
                                        </text>
                                    </RadialBarChart>
                                </ResponsiveContainer>
                            </CardContent>
                        </Card>
                         <Card className="h-[calc(50%-1.5rem)]">
                            <CardHeader><CardTitle className="text-sm">Profit</CardTitle></CardHeader>
                            <CardContent className="h-full">
                                <ResponsiveContainer width="100%" height="80%">
                                    <RadialBarChart innerRadius="80%" outerRadius="100%" data={[{ value: 59 }]} startAngle={180} endAngle={-180}>
                                        <RadialBar minAngle={15} dataKey='value' cornerRadius={10} background fill="#3b82f6" />
                                        <text x="50%" y="50%" textAnchor="middle" dominantBaseline="middle" className="text-3xl font-bold fill-gray-800">
                                            59%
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
