import pdf from "pdf-parse";
import { logger } from "../../logger";

/**
 * Extract text from PDF buffer
 */
export async function parsePDF(buffer: Buffer): Promise<string> {
  try {
    const data = await pdf(buffer);

    if (!data.text || data.text.trim().length === 0) {
      throw new Error("PDF has no extractable text layer");
    }

    // Join pages with double newline
    const text = data.text
      .split("\n")
      .map((line) => line.trim())
      .filter((line) => line.length > 0)
      .join("\n");

    logger.info({ pages: data.numpages }, "PDF parsed successfully");
    return text;
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Unknown PDF parsing error";
    logger.error({ error: message }, "Failed to parse PDF");
    throw new Error(`PDF parsing failed: ${message}`);
  }
}
