export type Library = {
  id: number;
  name: string;
  rootPath: string;
  createdAt: string;
  updatedAt: string;
  documentCount: number;
};

export type SearchResult = {
  documentId: number;
  libraryId: number;
  title: string;
  relativePath: string;
  absolutePath: string;
  excerpt: string;
  snippet: string;
  score: number;
  matchReason: string;
};

export type RagReference = {
  documentId: number;
  title: string;
  relativePath: string;
  snippet: string;
};

export type SearchMode = "keyword" | "hybrid";
