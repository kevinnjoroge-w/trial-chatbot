import { logger } from "../logger";

export interface VectorPayload {
  fileId: string;
  fileName: string;
  filePath: string;
  chunkIndex: number;
  totalChunks: number;
  text: string;
  mimeType: string;
}

export interface SearchResult {
  id: string;
  score: number;
  payload: VectorPayload;
}

/**
 * Mock Qdrant client for demo purposes
 * In production, this would connect to a real Qdrant instance
 */
class MockQdrantClient {
  private vectors: Map<string, { embedding: number[]; payload: VectorPayload }> =
    new Map();
  private collectionExists = false;

  async ensureCollection(collectionName: string): Promise<void> {
    if (!this.collectionExists) {
      logger.info({ collection: collectionName }, "Collection created");
      this.collectionExists = true;
    }
  }

  async upsertVectors(
    collectionName: string,
    vectors: Array<{
      id: string;
      vector: number[];
      payload: VectorPayload;
    }>
  ): Promise<void> {
    await this.ensureCollection(collectionName);

    for (const v of vectors) {
      this.vectors.set(v.id, {
        embedding: v.vector,
        payload: v.payload,
      });
    }

    logger.info(
      { collection: collectionName, count: vectors.length },
      "Vectors upserted"
    );
  }

  async deleteVectors(
    collectionName: string,
    filter: { fileId: string }
  ): Promise<void> {
    let deletedCount = 0;
    const entries = Array.from(this.vectors.entries());
    for (const [id, data] of entries) {
      if (data.payload.fileId === filter.fileId) {
        this.vectors.delete(id);
        deletedCount++;
      }
    }

    logger.info(
      { collection: collectionName, deletedCount },
      "Vectors deleted"
    );
  }

  async searchVectors(
    collectionName: string,
    queryVector: number[],
    topK: number = 8
  ): Promise<SearchResult[]> {
    // Calculate similarity scores (cosine similarity)
    const results: SearchResult[] = [];

    const entries = Array.from(this.vectors.entries());
    for (const [id, data] of entries) {
      const score = cosineSimilarity(queryVector, data.embedding);
      results.push({
        id,
        score,
        payload: data.payload,
      });
    }

    // Sort by score descending and return top-k
    return results.sort((a, b) => b.score - a.score).slice(0, topK);
  }
}

/**
 * Calculate cosine similarity between two vectors
 */
function cosineSimilarity(a: number[], b: number[]): number {
  if (a.length !== b.length) return 0;

  let dotProduct = 0;
  let magnitudeA = 0;
  let magnitudeB = 0;

  for (let i = 0; i < a.length; i++) {
    dotProduct += a[i] * b[i];
    magnitudeA += a[i] * a[i];
    magnitudeB += b[i] * b[i];
  }

  magnitudeA = Math.sqrt(magnitudeA);
  magnitudeB = Math.sqrt(magnitudeB);

  if (magnitudeA === 0 || magnitudeB === 0) return 0;

  return dotProduct / (magnitudeA * magnitudeB);
}

// Singleton instance
let qdrantClient: MockQdrantClient | null = null;

export function getQdrantClient(): MockQdrantClient {
  if (!qdrantClient) {
    qdrantClient = new MockQdrantClient();
  }
  return qdrantClient;
}

/**
 * Search for relevant chunks in Qdrant
 */
export async function searchChunks(
  queryEmbedding: number[],
  topK: number = 8
): Promise<SearchResult[]> {
  const client = getQdrantClient();
  const results = await client.searchVectors(
    process.env.QDRANT_COLLECTION || "company_knowledge",
    queryEmbedding,
    topK
  );

  logger.info({ topK, resultCount: results.length }, "Chunks searched");
  return results;
}

/**
 * Store chunks in Qdrant
 */
export async function storeChunks(
  fileId: string,
  fileName: string,
  filePath: string,
  mimeType: string,
  chunks: Array<{
    text: string;
    embedding: number[];
    chunkIndex: number;
    totalChunks: number;
  }>
): Promise<void> {
  const client = getQdrantClient();

  const vectors = chunks.map((chunk, index) => ({
    id: `${fileId}-${index}`,
    vector: chunk.embedding,
    payload: {
      fileId,
      fileName,
      filePath,
      chunkIndex: chunk.chunkIndex,
      totalChunks: chunk.totalChunks,
      text: chunk.text,
      mimeType,
    } as VectorPayload,
  }));

  await client.upsertVectors(
    process.env.QDRANT_COLLECTION || "company_knowledge",
    vectors
  );
}

/**
 * Delete chunks for a file from Qdrant
 */
export async function deleteChunks(fileId: string): Promise<void> {
  const client = getQdrantClient();
  await client.deleteVectors(
    process.env.QDRANT_COLLECTION || "company_knowledge",
    { fileId }
  );
}
