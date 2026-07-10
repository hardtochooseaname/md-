import { db } from "../db.js";

type EmbeddingRecord = {
  documentId: number;
  embedding: number[];
  updatedAt: string;
};

export const embeddingRepository = {
  upsert(documentId: number, embedding: number[]) {
    const now = new Date().toISOString();
    db.prepare(`
      INSERT INTO document_embeddings (document_id, embedding, updated_at)
      VALUES (?, ?, ?)
      ON CONFLICT(document_id) DO UPDATE SET
        embedding = excluded.embedding,
        updated_at = excluded.updated_at
    `).run(documentId, JSON.stringify(embedding), now);
  },

  findByDocumentId(documentId: number): EmbeddingRecord | null {
    const row = db
      .prepare("SELECT document_id, embedding, updated_at FROM document_embeddings WHERE document_id = ?")
      .get(documentId) as Record<string, unknown> | undefined;

    if (!row) {
      return null;
    }

    return {
      documentId: Number(row.document_id),
      embedding: JSON.parse(String(row.embedding)) as number[],
      updatedAt: String(row.updated_at)
    };
  },

  countByLibraryId(libraryId: number) {
    const row = db
      .prepare(`
        SELECT COUNT(*) AS count
        FROM document_embeddings de
        INNER JOIN documents d ON d.id = de.document_id
        WHERE d.library_id = ?
      `)
      .get(libraryId) as { count: number };

    return Number(row.count);
  }
};
