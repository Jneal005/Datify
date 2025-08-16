"use client";

import { useState, useCallback } from "react";
import { useDropzone } from "react-dropzone";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { UploadCloud, FileCheck, FileX } from "lucide-react";
import { parseDelimitedFile, parseXlsxFile, ParsedData } from "@/lib/parsers";
import { useToast } from "@/hooks/use-toast";
import { cn } from "@/lib/utils";

interface FileUploaderProps {
  onDataParsed: (data: ParsedData, fileName: string) => void;
}

export function FileUploader({ onDataParsed }: FileUploaderProps) {
  const { toast } = useToast();
  const [isProcessing, setIsProcessing] = useState(false);

  const onDrop = useCallback(async (acceptedFiles: File[]) => {
    const file = acceptedFiles[0];
    if (!file) return;

    setIsProcessing(true);

    try {
      let parsedData: ParsedData;
      if (file.name.endsWith('.xlsx')) {
        const arrayBuffer = await file.arrayBuffer();
        parsedData = parseXlsxFile(arrayBuffer);
      } else {
        const text = await file.text();
        parsedData = parseDelimitedFile(text);
      }
      

      if (parsedData.data.length === 0 || parsedData.headers.length === 0) {
        throw new Error("Could not parse file. Please check the format.");
      }
      
      onDataParsed(parsedData, file.name);
      toast({
        title: "Success",
        description: `Successfully parsed ${file.name}.`,
        variant: "default",
      });

    } catch (error) {
      const message = error instanceof Error ? error.message : "An unknown error occurred.";
      toast({
        title: "Parsing Error",
        description: message,
        variant: "destructive",
      });
    } finally {
        setIsProcessing(false);
    }
  }, [onDataParsed, toast]);

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: {
      'text/csv': ['.csv'],
      'text/tab-separated-values': ['.tsv', '.txt'],
      'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet': ['.xlsx'],
    },
    maxFiles: 1,
    disabled: isProcessing,
  });

  return (
    <Card className="w-full max-w-lg mx-auto">
      <CardHeader>
        <CardTitle>Upload Your Data</CardTitle>
        <CardDescription>Upload a CSV, TSV or XLSX file to generate an interactive dashboard.</CardDescription>
      </CardHeader>
      <CardContent>
        <div
          {...getRootProps()}
          className={cn(
            "border-2 border-dashed border-muted-foreground/50 rounded-lg p-12 text-center cursor-pointer transition-colors",
            isDragActive && "border-primary bg-primary/10",
            "hover:border-primary hover:bg-primary/5"
          )}
        >
          <input {...getInputProps()} />
          <div className="flex flex-col items-center gap-4">
            <UploadCloud className="w-12 h-12 text-muted-foreground" />
            {isDragActive ? (
              <p>Drop the file here ...</p>
            ) : (
              <p>Drag & drop a file here, or click to select a file</p>
            )}
             <Button type="button" disabled={isProcessing}>
                {isProcessing ? 'Processing...' : 'Select File'}
             </Button>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
