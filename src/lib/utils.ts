import { clsx, type ClassValue } from "clsx"
import { twMerge } from "tailwind-merge"

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

export type ColumnType = "numeric" | "categorical";

export const inferColumnTypes = (data: Record<string, any>[]): Record<string, ColumnType> => {
  const columnTypes: Record<string, ColumnType> = {};
  if (!data || data.length === 0) return columnTypes;

  const headers = Object.keys(data[0]);
  for (const header of headers) {
    // Check the first 100 rows to infer type
    const sample = data.slice(0, 100).map(row => row[header]);
    
    // Attempt to identify numeric columns. If a value is not a valid number (after cleaning), it's not numeric.
    const isNumeric = sample.every(value => {
      if (value === null || value === undefined || String(value).trim() === '') return true; // Treat blanks as neutral
      return !isNaN(Number(String(value).replace(/[,%$]/g, '')));
    });

    if (isNumeric) {
      columnTypes[header] = 'numeric';
    } else {
      columnTypes[header] = 'categorical';
    }
  }
  return columnTypes;
}
