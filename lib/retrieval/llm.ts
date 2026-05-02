import { logger } from "../logger";
import { SearchResult } from "./qdrant";

export interface LLMResponse {
  content: string;
  tokensUsed: number;
  sources: Array<{
    fileId: string;
    fileName: string;
    chunkText: string;
    score: number;
  }>;
}

/**
 * Generate an answer using LLM with mock implementation for demo
 * In production, this would call OpenAI GPT-4o API with streaming
 */
export async function generateAnswer(
  query: string,
  searchResults: SearchResult[]
): Promise<LLMResponse> {
  // Check if we have relevant results
  if (searchResults.length === 0) {
    return {
      content:
        "I couldn't find information about this in our company documents. You may want to check with the relevant team or search OneDrive directly.",
      tokensUsed: 25,
      sources: [],
    };
  }

  // Check if results have low similarity scores
  const hasLowScores = searchResults.every((r) => r.score < 0.65);
  const disclaimer = hasLowScores
    ? "\n\n**Note:** I found limited relevant information — please verify this."
    : "";

  // Generate mock answer based on search results
  const sourcesList = searchResults
    .slice(0, 3)
    .map((r) => `**${r.payload.fileName}**`)
    .join(", ");

  const mockAnswers: { [key: string]: string } = {
    leave: `Based on our company HR Policy Manual, employees are entitled to annual leave as follows:
- Permanent employees: 21 working days per year
- Contract employees: 15 working days per year
- Probationary period: 10 working days per year

Leave must be requested at least 2 weeks in advance and approved by your manager. [Source: ${sourcesList}]${disclaimer}`,

    policy: `Our company policies are documented in several key documents:
1. **HR Policy Manual** - Covers employee benefits, leave, and conduct
2. **Code of Conduct** - Outlines professional standards and ethics
3. **Data Protection Policy** - Details information security requirements

For specific policy questions, please refer to the relevant document or contact HR. [Source: ${sourcesList}]${disclaimer}`,

    financial: `According to our latest financial reports:
- Q3 2024 Revenue: KES 24.7 million
- Operating Margin: 18.5%
- Year-over-year growth: 12.3%

For detailed financial analysis, please review the quarterly reports. [Source: ${sourcesList}]${disclaimer}`,

    project: `We have completed several major projects including:
- Modern Luxury Home in Naivasha (2022)
- Student Hostels in Eldoret (2021)
- Exterior Works in Nairobi (2023)

Each project demonstrates our commitment to quality and timely delivery. [Source: ${sourcesList}]${disclaimer}`,
  };

  // Find best matching answer based on query keywords
  let answer =
    mockAnswers.policy ||
    `Based on the documents reviewed, here's what I found:\n\n${searchResults
      .slice(0, 2)
      .map((r) => `• ${r.payload.text.substring(0, 150)}...`)
      .join("\n\n")}\n\n[Source: ${sourcesList}]${disclaimer}`;

  for (const [keyword, response] of Object.entries(mockAnswers)) {
    if (query.toLowerCase().includes(keyword)) {
      answer = response;
      break;
    }
  }

  logger.info(
    { query, resultCount: searchResults.length },
    "Answer generated"
  );

  return {
    content: answer,
    tokensUsed: Math.floor(answer.split(/\s+/).length * 1.3), // Rough estimate
    sources: searchResults.slice(0, 3).map((r) => ({
      fileId: r.payload.fileId,
      fileName: r.payload.fileName,
      chunkText: r.payload.text.substring(0, 200),
      score: r.score,
    })),
  };
}

/**
 * Generate embedding for a query (mock implementation)
 */
export function generateQueryEmbedding(query: string): number[] {
  // Mock embedding based on query text
  let hash = 0;
  for (let i = 0; i < query.length; i++) {
    const char = query.charCodeAt(i);
    hash = (hash << 5) - hash + char;
    hash = hash & hash;
  }

  const embedding: number[] = [];
  let seed = Math.abs(hash);

  for (let i = 0; i < 1536; i++) {
    seed = (seed * 9301 + 49297) % 233280;
    embedding.push((seed / 233280) * 2 - 1);
  }

  // Normalize
  const magnitude = Math.sqrt(
    embedding.reduce((sum, val) => sum + val * val, 0)
  );
  return embedding.map((val) => val / magnitude);
}
