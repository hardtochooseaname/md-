import { db } from "../db.js";
import type { DocumentRecord } from "../types.js";

function mapDocument(row: Record<string, unknown>): DocumentRecord {
  return {
    id: Number(row.id),
    libraryId: Number(row.library_id),
    relativePath: String(row.relative_path),
    absolutePath: String(row.absolute_path),
    title: String(row.title),
    excerpt: String(row.excerpt),
    content: String(row.content),
    modifiedAt: String(row.modified_at),
    sizeBytes: Number(row.size_bytes),
    createdAt: String(row.created_at),
    updatedAt: String(row.updated_at)
  };
}

export const documentRepository = {
  replaceAllForLibrary(libraryId: number, documents: Omit<DocumentRecord, "id" | "createdAt" | "updatedAt">[]) {
    const now = new Date().toISOString();
    const deleteStatement = db.prepare("DELETE FROM documents WHERE library_id = ?");
    const insertStatement = db.prepare(`
      INSERT INTO documents (
        library_id,
        relative_path,
        absolute_path,
        title,
        excerpt,
        content,
        modified_at,
        size_bytes,
        created_at,
        updated_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);

    const transaction = db.transaction(() => {
      deleteStatement.run(libraryId);

      for (const document of documents) {
        insertStatement.run(
          libraryId,
          document.relativePath,
          document.absolutePath,
          document.title,
          document.excerpt,
          document.content,
          document.modifiedAt,
          document.sizeBytes,
          now,
          now
        );
      }
    });

    transaction();
  },

  listByLibraryId(libraryId: number): DocumentRecord[] {
    const rows = db
      .prepare("SELECT * FROM documents WHERE library_id = ? ORDER BY relative_path ASC")
      .all(libraryId) as Record<string, unknown>[];
    return rows.map(mapDocument);
  },

  listAll(): DocumentRecord[] {
    const rows = db.prepare("SELECT * FROM documents ORDER BY updated_at DESC").all() as Record<string, unknown>[];
    return rows.map(mapDocument);
  },

  findByIds(ids: number[]): DocumentRecord[] {
    if (ids.length === 0) {
      return [];
    }

    const placeholders = ids.map(() => "?").join(", ");
    const rows = db
      .prepare(`SELECT * FROM documents WHERE id IN (${placeholders})`)
      .all(...ids) as Record<string, unknown>[];

    return rows.map(mapDocument);
  }
};
