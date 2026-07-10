export type LibraryRecord = {
  id: number;
  name: string;
  rootPath: string;
  createdAt: string;
  updatedAt: string;
};

export type DocumentRecord = {
  id: number;
  libraryId: number;
  relativePath: string;
  absolutePath: string;
  title: string;
  excerpt: string;
  content: string;
  modifiedAt: string;
  sizeBytes: number;
  createdAt: string;
  updatedAt: string;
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

export type SearchMode = "keyword" | "hybrid";
