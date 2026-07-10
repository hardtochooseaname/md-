import fs from "node:fs/promises";
import path from "node:path";
import { documentRepository } from "../repositories/documentRepository.js";
import { libraryRepository } from "../repositories/libraryRepository.js";
import { ensureDirectoryExists, collectMarkdownFiles } from "../utils/fs.js";
import { extractMarkdownContent } from "../utils/markdown.js";

export const libraryService = {
  listLibraries() {
    return libraryRepository.list().map((library) => ({
      ...library,
      documentCount: documentRepository.listByLibraryId(library.id).length
    }));
  },

  async registerLibrary(rootPath: string, name?: string) {
    await ensureDirectoryExists(rootPath);

    const libraryName = name?.trim() || path.basename(rootPath);
    const library = libraryRepository.upsert(libraryName, rootPath);
    const files = await collectMarkdownFiles(rootPath);

    const documents = await Promise.all(
      files.map(async (absolutePath) => {
        const raw = await fs.readFile(absolutePath, "utf8");
        const stats = await fs.stat(absolutePath);
        const { title, excerpt, content } = extractMarkdownContent(raw);

        return {
          libraryId: library.id,
          relativePath: path.relative(rootPath, absolutePath),
          absolutePath,
          title,
          excerpt,
          content,
          modifiedAt: stats.mtime.toISOString(),
          sizeBytes: stats.size
        };
      })
    );

    documentRepository.replaceAllForLibrary(library.id, documents);

    return {
      library,
      indexedDocuments: documents.length
    };
  }
};
