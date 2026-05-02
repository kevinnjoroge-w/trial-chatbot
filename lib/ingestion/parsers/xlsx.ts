import XLSX from "xlsx";
import { logger } from "../../logger";

/**
 * Extract text from XLSX buffer
 */
export function parseXLSX(buffer: Buffer): string {
  try {
    const workbook = XLSX.read(buffer, { type: "buffer" });
    const sheets: string[] = [];

    for (const sheetName of workbook.SheetNames) {
      const worksheet = workbook.Sheets[sheetName];
      if (!worksheet) continue;

      // Get the range to know dimensions
      const range = XLSX.utils.decode_range(worksheet["!ref"] || "A1");

      sheets.push(`\n=== Sheet: ${sheetName} ===\n`);

      // Extract headers and rows
      const rows: string[] = [];
      for (let row = range.s.r; row <= range.e.r; row++) {
        const rowData: string[] = [];
        for (let col = range.s.c; col <= range.e.c; col++) {
          const cellAddress = XLSX.utils.encode_cell({ r: row, c: col });
          const cell = worksheet[cellAddress];
          const value = cell ? cell.v : "";
          rowData.push(String(value || "").trim());
        }
        // Filter out empty rows
        if (rowData.some((v) => v.length > 0)) {
          rows.push(rowData.join(" | "));
        }
      }

      sheets.push(rows.join("\n"));
    }

    const text = sheets.join("\n");

    if (text.trim().length === 0) {
      throw new Error("XLSX has no extractable data");
    }

    logger.info(
      { sheets: workbook.SheetNames.length },
      "XLSX parsed successfully"
    );
    return text;
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Unknown XLSX parsing error";
    logger.error({ error: message }, "Failed to parse XLSX");
    throw new Error(`XLSX parsing failed: ${message}`);
  }
}
