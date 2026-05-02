import { logger } from "../../logger";

/**
 * Extract text from plain text file
 */
export function parseTXT(buffer: Buffer): string {
  try {
    const text = buffer.toString("utf-8").trim();

    if (text.length === 0) {
      throw new Error("TXT file is empty");
    }

    logger.info({}, "TXT parsed successfully");
    return text;
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Unknown TXT parsing error";
    logger.error({ error: message }, "Failed to parse TXT");
    throw new Error(`TXT parsing failed: ${message}`);
  }
}

/**
 * Extract text from CSV file
 */
export function parseCSV(buffer: Buffer): string {
  try {
    const text = buffer.toString("utf-8").trim();

    if (text.length === 0) {
      throw new Error("CSV file is empty");
    }

    // Convert CSV to readable format
    const lines = text.split("\n");
    const headers = lines[0]?.split(",").map((h) => h.trim()) || [];

    const rows: string[] = [headers.join(" | ")];

    for (let i = 1; i < lines.length; i++) {
      const line = lines[i];
      if (line && line.trim().length > 0) {
        const values = line.split(",").map((v) => v.trim());
        rows.push(values.join(" | "));
      }
    }

    const result = rows.join("\n");

    logger.info({ rows: rows.length }, "CSV parsed successfully");
    return result;
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Unknown CSV parsing error";
    logger.error({ error: message }, "Failed to parse CSV");
    throw new Error(`CSV parsing failed: ${message}`);
  }
}
