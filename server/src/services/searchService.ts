import fuzzysort from "fuzzysort";
import { documentRepository } from "../repositories/documentRepository.js";
import type { SearchMode, SearchResult } from "../types.js";
import { buildSnippet } from "../utils/markdown.js";

function scoreKeywordMatch(query: string, title: string, content: string, relativePath: string) {
  const normalizedQuery = query.trim().toLowerCase();
  if (!normalizedQuery) {
    return { score: 0, reason: "" };
  }

  const normalizedTitle = title.toLowerCase();
  const normalizedPath = relativePath.toLowerCase();
  const normalizedContent = content.toLowerCase();

  if (normalizedTitle.includes(normalizedQuery)) {
    return { score: 100, reason: "标题匹配" };
  }

  if (normalizedPath.includes(normalizedQuery)) {
    return { score: 80, reason: "路径匹配" };
  }

  if (normalizedContent.includes(normalizedQuery)) {
    return { score: 60, reason: "正文关键词匹配" };
  }

  return { score: 0, reason: "" };
}

export const searchService = {
  search(query: string, mode: SearchMode = "keyword", libraryId?: number) {
    const trimmedQuery = query.trim();
    if (!trimmedQuery) {
      return [] as SearchResult[];
    }

    const documents = libraryId
      ? documentRepository.listByLibraryId(libraryId)
      : documentRepository.listAll();

    const keywordResults = documents
      .map((document) => {
        const match = scoreKeywordMatch(trimmedQuery, document.title, document.content, document.relativePath);
        if (match.score === 0) {
          return null;
        }

        return {
          documentId: document.id,
          libraryId: document.libraryId,
          title: document.title,
          relativePath: document.relativePath,
          absolutePath: document.absolutePath,
          excerpt: document.excerpt,
          snippet: buildSnippet(document.content, trimmedQuery),
          score: match.score,
          matchReason: match.reason
        } satisfies SearchResult;
      })
      .filter((result): result is SearchResult => result !== null);

    const fuzzyResults = fuzzysort
      .go(trimmedQuery, documents, {
        keys: ["title", "relativePath", "excerpt", "content"],
        threshold: -10000,
        limit: 20
      })
      .map((result) => {
        const document = result.obj;
        const fuzzyScore = Math.max(0, (result.score ?? 0) + 100) / 2;

        return {
          documentId: document.id,
          libraryId: document.libraryId,
          title: document.title,
          relativePath: document.relativePath,
          absolutePath: document.absolutePath,
          excerpt: document.excerpt,
          snippet: buildSnippet(document.content, trimmedQuery),
          score: fuzzyScore,
          matchReason: "模糊匹配"
        } satisfies SearchResult;
      });

    const merged = new Map<number, SearchResult>();

    for (const result of [...keywordResults, ...fuzzyResults]) {
      const existing = merged.get(result.documentId);
      if (!existing || result.score > existing.score) {
        merged.set(result.documentId, result);
      }
    }

    const results = Array.from(merged.values()).sort((left, right) => right.score - left.score);

    if (mode === "keyword") {
      return results.slice(0, 20);
    }

    return results.slice(0, 20);
  }
};
