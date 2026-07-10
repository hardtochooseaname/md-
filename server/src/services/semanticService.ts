import { documentRepository } from "../repositories/documentRepository.js";
import { embeddingRepository } from "../repositories/embeddingRepository.js";
import type { SearchResult } from "../types.js";
import { buildSnippet } from "../utils/markdown.js";
import { cosineSimilarity, ollamaService } from "./ollamaService.js";

function buildEmbeddingText(title: string, excerpt: string, content: string) {
  return `${title}\n${excerpt}\n${content.slice(0, 2000)}`;
}

export const semanticService = {
  async indexLibrary(libraryId: number) {
    const documents = documentRepository.listByLibraryId(libraryId);
    let indexed = 0;

    for (const document of documents) {
      const text = buildEmbeddingText(document.title, document.excerpt, document.content);
      const [embedding] = await ollamaService.embed(text);
      embeddingRepository.upsert(document.id, embedding);
      indexed += 1;
    }

    return { indexed };
  },

  async semanticSearch(query: string, libraryId?: number) {
    const trimmedQuery = query.trim();
    if (!trimmedQuery) {
      return [] as SearchResult[];
    }

    const documents = libraryId
      ? documentRepository.listByLibraryId(libraryId)
      : documentRepository.listAll();

    const [queryEmbedding] = await ollamaService.embed(trimmedQuery);
    const results: SearchResult[] = [];

    for (const document of documents) {
      const stored = embeddingRepository.findByDocumentId(document.id);
      if (!stored) {
        continue;
      }

      const score = cosineSimilarity(queryEmbedding, stored.embedding) * 100;
      if (score < 35) {
        continue;
      }

      results.push({
        documentId: document.id,
        libraryId: document.libraryId,
        title: document.title,
        relativePath: document.relativePath,
        absolutePath: document.absolutePath,
        excerpt: document.excerpt,
        snippet: buildSnippet(document.content, trimmedQuery),
        score,
        matchReason: "语义匹配"
      });
    }

    return results.sort((left, right) => right.score - left.score).slice(0, 20);
  }
};
