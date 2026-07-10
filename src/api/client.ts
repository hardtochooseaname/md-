import type { Library, RagReference, SearchMode, SearchResult } from "../types";

async function requestJson<T>(path: string, init?: RequestInit): Promise<T> {
  const response = await fetch(path, init);
  const payload = await response.json();

  if (!response.ok) {
    throw new Error(payload.error ?? "Request failed.");
  }

  return payload as T;
}

export const api = {
  listLibraries() {
    return requestJson<{ libraries: Library[] }>("/api/libraries");
  },

  registerLibrary(rootPath: string, name?: string) {
    return requestJson<{ library: Library; indexedDocuments: number }>("/api/libraries", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ rootPath, name })
    });
  },

  reindexLibrary(libraryId: number) {
    return requestJson<{ library: Library; indexedDocuments: number }>(`/api/libraries/${libraryId}/reindex`, {
      method: "POST"
    });
  },

  search(query: string, mode: SearchMode, libraryId?: number) {
    const params = new URLSearchParams({ q: query, mode });
    if (libraryId) {
      params.set("libraryId", String(libraryId));
    }

    return requestJson<{ results: SearchResult[]; mode: SearchMode }>(`/api/search?${params.toString()}`);
  },

  buildEmbeddings(libraryId: number) {
    return requestJson<{ indexed: number }>(`/api/search/embeddings/${libraryId}`, { method: "POST" });
  },

  ask(question: string, documentIds: number[]) {
    return requestJson<{ answer: string; references: RagReference[] }>("/api/rag/ask", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ question, documentIds })
    });
  }
};
