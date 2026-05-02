import { logger } from "../logger";
import { Chunk } from "./chunker";

export interface EmbeddingResult {
  chunkId: string;
  embedding: number[];
  tokenCount: number;
}

/**
 * Generate embeddings for chunks (mock implementation for demo)
 * In production, this would call OpenAI API
 */
export async function generateEmbeddings(
  chunks: Chunk[]
): Promise<EmbeddingResult[]> {
  // Mock embedding generation for demo
  // In production, this would batch chunks and call OpenAI text-embedding-3-small
  const results: EmbeddingResult[] = [];

  for (const chunk of chunks) {
    // Generate a mock embedding (1536 dimensions for text-embedding-3-small)
    const embedding = generateMockEmbedding(chunk.text);

    results.push({
      chunkId: `${chunk.metadata.fileId}-${chunk.metadata.chunkIndex}`,
      embedding,
      tokenCount: chunk.tokenCount,
    });
  }

  logger.info(
    { totalChunks: chunks.length },
    "Embeddings generated successfully"
  );
  return results;
}

/**
 * Generate a mock embedding vector based on text hash
 * This is for demo purposes only
 */
function generateMockEmbedding(text: string): number[] {
  // Create a deterministic embedding based on text
  // For demo, we'll use a simple hash-based approach
  let hash = 0;
  for (let i = 0; i < text.length; i++) {
    const char = text.charCodeAt(i);
    hash = (hash << 5) - hash + char;
    hash = hash & hash; // Convert to 32bit integer
  }

  // Generate 1536-dimensional vector
  const embedding: number[] = [];
  let seed = Math.abs(hash);

  for (let i = 0; i < 1536; i++) {
    // Pseudo-random number generator (seeded)
    seed = (seed * 9301 + 49297) % 233280;
    // Normalize to [-1, 1]
    embedding.push((seed / 233280) * 2 - 1);
  }

  // Normalize to unit vector
  const magnitude = Math.sqrt(
    embedding.reduce((sum, val) => sum + val * val, 0)
  );
  return embedding.map((val) => val / magnitude);
}

/**
 * Retry logic for embedding API calls (for production use)
 */
export async function retryWithBackoff<T>(
  fn: () => Promise<T>,
  maxRetries: number = 3,
  initialDelayMs: number = 1000
): Promise<T> {
  let lastError: Error | null = null;

  for (let attempt = 0; attempt < maxRetries; attempt++) {
    try {
      return await fn();
    } catch (error) {
      lastError = error instanceof Error ? error : new Error(String(error));

      if (attempt < maxRetries - 1) {
        const delayMs = initialDelayMs * Math.pow(2, attempt);
        logger.warn(
          { attempt: attempt + 1, delayMs, error: lastError.message },
          "Retrying with backoff"
        );
        await new Promise((resolve) => setTimeout(resolve, delayMs));
      }
    }
  }

  throw lastError || new Error("Max retries exceeded");
}
