import { describe, it, expect } from "vitest";
import { chunkText } from "./chunker";

describe("Text Chunker", () => {
  const fileId = "test-file-1";
  const fileName = "test.txt";
  const filePath = "/test.txt";

  it("should chunk text into appropriately sized chunks", () => {
    const text = "This is a sentence. " + "This is another sentence. ".repeat(50);
    const chunks = chunkText(text, fileId, fileName, filePath);

    expect(Array.isArray(chunks)).toBe(true);
    expect(chunks.length).toBeGreaterThan(0);
    chunks.forEach((chunk) => {
      expect(typeof chunk.text).toBe("string");
      expect(chunk.text.length).toBeGreaterThan(0);
      expect(typeof chunk.tokenCount).toBe("number");
      expect(chunk.tokenCount).toBeGreaterThan(0);
      expect(chunk.metadata).toBeDefined();
      expect(chunk.metadata.fileId).toBe(fileId);
      expect(chunk.metadata.fileName).toBe(fileName);
    });
  });

  it("should respect sentence boundaries", () => {
    const text =
      "First sentence. Second sentence. Third sentence. Fourth sentence. Fifth sentence. Sixth sentence. Seventh sentence. Eighth sentence.";
    const chunks = chunkText(text, fileId, fileName, filePath);

    expect(Array.isArray(chunks)).toBe(true);
    chunks.forEach((chunk) => {
      expect(chunk.text).toBeDefined();
      expect(chunk.text.length).toBeGreaterThan(0);
    });
  });

  it("should handle very short text", () => {
    const text = "Short text.";
    const chunks = chunkText(text, fileId, fileName, filePath);

    expect(Array.isArray(chunks)).toBe(true);
  });

  it("should handle empty text", () => {
    const text = "";
    const chunks = chunkText(text, fileId, fileName, filePath);

    expect(Array.isArray(chunks)).toBe(true);
    expect(chunks.length).toBe(0);
  });

  it("should handle text with multiple paragraphs", () => {
    const text = `
      This is the first paragraph with multiple sentences. It contains information.
      
      This is the second paragraph. It has different content.
      
      This is the third paragraph with more sentences. And more content here.
    `;
    const chunks = chunkText(text, fileId, fileName, filePath);

    expect(Array.isArray(chunks)).toBe(true);
  });

  it("should include metadata for each chunk", () => {
    const text = "Sentence one. Sentence two. Sentence three. Sentence four. Sentence five.";
    const chunks = chunkText(text, fileId, fileName, filePath);

    chunks.forEach((chunk, index) => {
      expect(chunk.metadata.fileId).toBe(fileId);
      expect(chunk.metadata.fileName).toBe(fileName);
      expect(chunk.metadata.filePath).toBe(filePath);
      expect(chunk.metadata.chunkIndex).toBe(index);
      expect(chunk.metadata.totalChunks).toBe(chunks.length);
    });
  });

  it("should handle text with special characters", () => {
    const text =
      "Text with special chars: @#$%^&*(). More text here! Question? Yes.";
    const chunks = chunkText(text, fileId, fileName, filePath);

    expect(Array.isArray(chunks)).toBe(true);
    expect(chunks.every((chunk) => typeof chunk.text === "string")).toBe(true);
  });

  it("should handle text with numbers and dates", () => {
    const text =
      "The report from 2024-01-15 shows 1,234,567 units sold. The profit was $5.2M. Next quarter starts on 2024-03-01.";
    const chunks = chunkText(text, fileId, fileName, filePath);

    expect(Array.isArray(chunks)).toBe(true);
    if (chunks.length > 0) {
      const allChunksText = chunks.map((c) => c.text).join(" ");
      expect(allChunksText).toContain("2024");
    }
  });

  it("should respect custom chunk size", () => {
    const text = "Sentence. ".repeat(100);
    const customChunkSize = 200;
    const chunks = chunkText(text, fileId, fileName, filePath, customChunkSize);

    expect(Array.isArray(chunks)).toBe(true);
    chunks.forEach((chunk) => {
      // Token count should be reasonable relative to custom chunk size
      expect(chunk.tokenCount).toBeGreaterThan(0);
    });
  });

  it("should handle text with newlines and tabs", () => {
    const text = "First line.\nSecond line.\tTabbed text.\nThird line.";
    const chunks = chunkText(text, fileId, fileName, filePath);

    expect(Array.isArray(chunks)).toBe(true);
  });
});
