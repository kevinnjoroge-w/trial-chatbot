import PptxParser from "pptx-parser";
import { logger } from "../../logger";

/**
 * Extract text from PPTX buffer
 */
export async function parsePPTX(buffer: Buffer): Promise<string> {
  try {
    const parser = new PptxParser();
    const presentation = await parser.parseBuffer(buffer);

    if (!presentation || !presentation.slides || presentation.slides.length === 0) {
      throw new Error("PPTX has no slides");
    }

    const slides: string[] = [];

    for (let i = 0; i < presentation.slides.length; i++) {
      const slide = presentation.slides[i];
      slides.push(`\n=== Slide ${i + 1} ===\n`);

      if (slide.shapes) {
        for (const shape of slide.shapes) {
          if (shape.text && shape.text.trim().length > 0) {
            slides.push(shape.text.trim());
          }
        }
      }
    }

    const text = slides.join("\n");

    if (text.trim().length === 0) {
      throw new Error("PPTX has no extractable text");
    }

    logger.info(
      { slides: presentation.slides.length },
      "PPTX parsed successfully"
    );
    return text;
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Unknown PPTX parsing error";
    logger.error({ error: message }, "Failed to parse PPTX");
    throw new Error(`PPTX parsing failed: ${message}`);
  }
}
