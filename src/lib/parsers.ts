import * as XLSX from 'xlsx';

export interface ParsedData {
  headers: string[];
  data: Record<string, any>[];
}

/**
 * A simple but effective parser for CSV and TSV files.
 * It tries to auto-detect the delimiter.
 * @param content The string content of the file.
 * @returns An object with headers and data.
 */
export function parseDelimitedFile(content: string): ParsedData {
  if (!content) return { headers: [], data: [] };

  const lines = content.trim().split(/\r\n|\n|\r/);
  if (lines.length < 2) throw new Error("File must have a header and at least one data row.");

  // Auto-detect delimiter
  const commaCount = (lines[0].match(/,/g) || []).length;
  const tabCount = (lines[0].match(/\t/g) || []).length;
  const delimiter = commaCount > tabCount ? ',' : '\t';

  const headers = parseLine(lines[0], delimiter);
  
  const data: Record<string, any>[] = [];
  for (let i = 1; i < lines.length; i++) {
    const line = lines[i];
    if (line.trim() === '') continue;
    
    const values = parseLine(line, delimiter);
    if (values.length !== headers.length) {
      // Skip rows that don't match header length to avoid errors
      console.warn(`Skipping malformed row ${i + 1}: expected ${headers.length} fields, but got ${values.length}.`);
      continue;
    }
    
    const rowObject: Record<string, any> = {};
    for (let j = 0; j < headers.length; j++) {
      rowObject[headers[j]] = values[j];
    }
    data.push(rowObject);
  }

  return { headers, data };
}

function parseLine(line: string, delimiter: string): string[] {
    const result: string[] = [];
    let current = '';
    let inQuotes = false;

    for (let i = 0; i < line.length; i++) {
        const char = line[i];

        if (char === '"') {
            if (inQuotes && line[i + 1] === '"') {
                // Escaped quote
                current += '"';
                i++;
            } else {
                inQuotes = !inQuotes;
            }
        } else if (char === delimiter && !inQuotes) {
            result.push(current.trim());
            current = '';
        } else {
            current += char;
        }
    }
    result.push(current.trim());

    return result;
}

/**
 * Parses an XLSX file from an ArrayBuffer.
 * @param arrayBuffer The file content as an ArrayBuffer.
 * @returns An object with headers and data.
 */
export function parseXlsxFile(arrayBuffer: ArrayBuffer): ParsedData {
  const workbook = XLSX.read(arrayBuffer, { type: 'array' });
  const sheetName = workbook.SheetNames[0];
  const worksheet = workbook.Sheets[sheetName];
  const jsonData = XLSX.utils.sheet_to_json<Record<string, any>>(worksheet);

  if (jsonData.length === 0) {
    return { headers: [], data: [] };
  }

  const headers = Object.keys(jsonData[0]);
  return { headers, data: jsonData };
}

    