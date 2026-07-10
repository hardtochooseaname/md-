import { Router } from "express";
import { searchService } from "../services/searchService.js";
import { semanticService } from "../services/semanticService.js";
import type { SearchMode } from "../types.js";

export const searchRoutes = Router();

searchRoutes.get("/", async (request, response) => {
  try {
    const query = String(request.query.q ?? "").trim();
    const mode = (String(request.query.mode ?? "keyword") as SearchMode) || "keyword";
    const libraryId = request.query.libraryId ? Number(request.query.libraryId) : undefined;

    if (!query) {
      response.json({ results: [] });
      return;
    }

    const keywordResults = searchService.search(query, "keyword", libraryId);

    if (mode === "keyword") {
      response.json({ results: keywordResults, mode });
      return;
    }

    const semanticResults = await semanticService.semanticSearch(query, libraryId);
    const merged = new Map<number, (typeof keywordResults)[number]>();

    for (const result of [...keywordResults, ...semanticResults]) {
      const existing = merged.get(result.documentId);
      if (!existing || result.score > existing.score) {
        merged.set(result.documentId, result);
      }
    }

    response.json({
      results: Array.from(merged.values()).sort((left, right) => right.score - left.score).slice(0, 20),
      mode: "hybrid"
    });
  } catch (error) {
    response.status(500).json({ error: error instanceof Error ? error.message : "Search failed." });
  }
});

searchRoutes.post("/embeddings/:libraryId", async (request, response) => {
  try {
    const libraryId = Number(request.params.libraryId);
    const result = await semanticService.indexLibrary(libraryId);
    response.json(result);
  } catch (error) {
    response.status(500).json({ error: error instanceof Error ? error.message : "Embedding index failed." });
  }
});
