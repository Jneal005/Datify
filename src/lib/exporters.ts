import * as XLSX from 'xlsx';

/**
 * Converts an array of objects to a CSV string.
 * @param data The array of objects to convert.
 * @param headers The headers for the CSV file.
 * @returns A string in CSV format.
 */
export function exportToCsv(data: Record<string, any>[], headers: string[]): string {
  const escapeCsvCell = (cell: any): string => {
    const cellStr = String(cell ?? '');
    if (cellStr.includes(',')) {
      return `"${cellStr.replace(/"/g, '""')}"`;
    }
    return cellStr;
  };

  const headerRow = headers.map(escapeCsvCell).join(',');
  const bodyRows = data.map(row => 
    headers.map(header => escapeCsvCell(row[header])).join(',')
  );

  return [headerRow, ...bodyRows].join('\n');
}

/**
 * Converts an array of objects to an XLSX file blob.
 * @param data The array of objects to convert.
 * @param headers The headers for the worksheet.
 * @returns A Blob representing the XLSX file.
 */
export function exportToXlsx(data: Record<string, any>[], headers: string[]): Blob {
  const worksheetData = data.map(row => 
    headers.reduce((acc, header) => {
        acc[header] = row[header];
        return acc;
    }, {} as Record<string, any>)
  );

  const worksheet = XLSX.utils.json_to_sheet(worksheetData, { header: headers });
  const workbook = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(workbook, worksheet, 'Data');

  const xlsxBuffer = XLSX.write(workbook, { bookType: 'xlsx', type: 'array' });
  return new Blob([xlsxBuffer], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' });
}
