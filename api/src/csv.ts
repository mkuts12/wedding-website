const csvCell = (value: unknown): string => {
  const text = value instanceof Date ? value.toISOString() : String(value ?? "");
  return /[",\n]/.test(text) ? `"${text.replaceAll('"', '""')}"` : text;
};

// BOM so Excel opens Hebrew text as UTF-8.
export const toCsv = (rows: unknown[][]): string => `﻿${rows.map((row) => row.map(csvCell).join(",")).join("\n")}\n`;
