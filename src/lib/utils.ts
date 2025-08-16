import { clsx, type ClassValue } from "clsx"
import { twMerge } from "tailwind-merge"

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

export type ColumnType = "numeric" | "categorical" | "other";

export const inferColumnTypes = (data: Record<string, any>[]): Record<string, ColumnType> => {
  const columnTypes: Record<string, ColumnType> = {};
  if (!data || data.length === 0) return columnTypes;

  const headers = Object.keys(data[0]);
  const rowCount = data.length;

  for (const header of headers) {
    // Check the first 100 rows to infer type
    const sample = data.slice(0, 100).map(row => row[header]);
    
    // Rule 1: If all values are unique, it's likely an ID column, classify as 'other'
    const uniqueValues = new Set(sample.map(v => String(v).trim()));
    if (uniqueValues.size === sample.length && rowCount > 20) {
        columnTypes[header] = 'other';
        continue;
    }

    // Rule 2: Attempt to identify numeric columns.
    let numericCount = 0;
    for (const value of sample) {
        if (value === null || value === undefined || String(value).trim() === '') continue;
        const cleanedValue = String(value).replace(/[,%$]/g, '');
        if (!isNaN(Number(cleanedValue))) {
            numericCount++;
        }
    }

    // If over 80% of the sampled values are numeric, classify as numeric
    if (numericCount / sample.length > 0.8) {
      columnTypes[header] = 'numeric';
      continue;
    }

    // Rule 3: If not numeric, and not all unique, it's categorical
    columnTypes[header] = 'categorical';
  }
  return columnTypes;
}
