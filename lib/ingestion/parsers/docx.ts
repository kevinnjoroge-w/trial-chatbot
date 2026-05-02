import mammoth from "mammoth";
import { logger } from "../../logger";

/**
 * Extract text from DOCX buffer
 */
export async function parseDOCX(buffer: Buffer): Promise<string> {
  try {
    const result = await mammoth.extractRawText({ buffer });

    if (!result.value || result.value.trim().length === 0) {
      throw new Error("DOCX has no extractable text");
    }

    const text = result.value
      .split("\n")
      .map((line) => line.trim())
      .filter((line) => line.length > 0)
      .join("\n");

    if (result.messages && result.messages.length > 0) {
      logger.warn(
        { messages: result.messages },
        "DOCX parsing completed with warnings"
      );
    }

    logger.info({}, "DOCX parsed successfully");
    return text;
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Unknown DOCX parsing error";
    logger.error({ error: message }, "Failed to parse DOCX");
    throw new Error(`DOCX parsing failed: ${message}`);
  }
}
