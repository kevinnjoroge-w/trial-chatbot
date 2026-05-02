import { encoding_for_model } from "tiktoken";
import { logger } from "../logger";

interface ChunkMetadata {
  fileId: string;
  fileName: string;
  filePath: string;
  chunkIndex: number;
  totalChunks: number;
}

export interface Chunk {
  text: string;
  metadata: ChunkMetadata;
  tokenCount: number;
}

const enc = encoding_for_model("gpt-4o");
const MIN_CHUNK_TOKENS = 50;

/**
 * Split text into chunks respecting token limits and sentence boundaries
 */
export function chunkText(
  text: string,
  fileId: string,
  fileName: string,
  filePath: string,
  targetChunkSize: number = 800,
  chunkOverlap: number = 100
): Chunk[] {
  // Split into sentences
  const sentences = text
    .split(/(?<=[.!?])\s+/)
    .filter((s) => s.trim().length > 0);

  if (sentences.length === 0) {
    return [];
  }

  const chunks: Chunk[] = [];
  let currentChunk = "";
  let currentTokens = 0;
  let overlapBuffer = "";
  let overlapTokens = 0;

  for (const sentence of sentences) {
    const sentenceTokens = enc.encode(sentence).length;

    // If adding this sentence would exceed the target, save current chunk
    if (
      currentTokens + sentenceTokens > targetChunkSize &&
      currentChunk.length > 0
    ) {
      // Only save if chunk has minimum tokens
      if (currentTokens >= MIN_CHUNK_TOKENS) {
        chunks.push({
          text: currentChunk.trim(),
          metadata: {
            fileId,
            fileName,
            filePath,
            chunkIndex: chunks.length,
            totalChunks: 0, // Will be updated later
          },
          tokenCount: currentTokens,
        });

        // Start new chunk with overlap
        currentChunk = overlapBuffer;
        currentTokens = overlapTokens;
      } else {
        // Chunk too small, continue accumulating
        currentChunk += " " + sentence;
        currentTokens += sentenceTokens;
      }
    } else {
      // Add sentence to current chunk
      currentChunk += (currentChunk ? " " : "") + sentence;
      currentTokens += sentenceTokens;

      // Update overlap buffer (keep last chunkOverlap tokens)
      overlapBuffer += (overlapBuffer ? " " : "") + sentence;
      overlapTokens += sentenceTokens;

      // Trim overlap buffer if it exceeds overlap limit
      if (overlapTokens > chunkOverlap) {
        const overlapSentences = overlapBuffer.split(/(?<=[.!?])\s+/);
        let trimmedTokens = 0;
        let trimmedText = "";

        // Keep sentences from the end until we reach overlap limit
        for (let i = overlapSentences.length - 1; i >= 0; i--) {
          const sentTokens = enc.encode(overlapSentences[i]).length;
          if (trimmedTokens + sentTokens <= chunkOverlap) {
            trimmedText = overlapSentences[i] + (trimmedText ? " " : "") + trimmedText;
            trimmedTokens += sentTokens;
          } else {
            break;
          }
        }
        overlapBuffer = trimmedText;
        overlapTokens = trimmedTokens;
      }
    }
  }

  // Don't forget the last chunk
  if (currentChunk.trim().length > 0 && currentTokens >= MIN_CHUNK_TOKENS) {
    chunks.push({
      text: currentChunk.trim(),
      metadata: {
        fileId,
        fileName,
        filePath,
        chunkIndex: chunks.length,
        totalChunks: 0, // Will be updated later
      },
      tokenCount: currentTokens,
    });
  }

  // Update totalChunks for all chunks
  const totalChunks = chunks.length;
  chunks.forEach((chunk) => {
    chunk.metadata.totalChunks = totalChunks;
  });

  logger.info(
    {
      fileName,
      totalChunks: chunks.length,
      totalTokens: chunks.reduce((sum, c) => sum + c.tokenCount, 0),
    },
    "Text chunked successfully"
  );

  return chunks;
}
