import { db } from "../db.js";
import type { LibraryRecord } from "../types.js";

function mapLibrary(row: Record<string, unknown>): LibraryRecord {
  return {
    id: Number(row.id),
    name: String(row.name),
    rootPath: String(row.root_path),
    createdAt: String(row.created_at),
    updatedAt: String(row.updated_at)
  };
}

export const libraryRepository = {
  list(): LibraryRecord[] {
    const rows = db.prepare("SELECT * FROM libraries ORDER BY updated_at DESC").all() as Record<string, unknown>[];
    return rows.map(mapLibrary);
  },

  findByRootPath(rootPath: string): LibraryRecord | null {
    const row = db.prepare("SELECT * FROM libraries WHERE root_path = ?").get(rootPath) as
      | Record<string, unknown>
      | undefined;
    return row ? mapLibrary(row) : null;
  },

  findById(id: number): LibraryRecord | null {
    const row = db.prepare("SELECT * FROM libraries WHERE id = ?").get(id) as Record<string, unknown> | undefined;
    return row ? mapLibrary(row) : null;
  },

  upsert(name: string, rootPath: string) {
    const now = new Date().toISOString();
    const existing = this.findByRootPath(rootPath);

    if (existing) {
      db.prepare("UPDATE libraries SET name = ?, updated_at = ? WHERE id = ?").run(name, now, existing.id);
      return this.findById(existing.id)!;
    }

    const result = db
      .prepare("INSERT INTO libraries (name, root_path, created_at, updated_at) VALUES (?, ?, ?, ?)")
      .run(name, rootPath, now, now);

    return this.findById(Number(result.lastInsertRowid))!;
  }
};
