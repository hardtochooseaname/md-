import fs from "node:fs/promises";
import path from "node:path";

export async function ensureDirectoryExists(targetPath: string) {
  const stats = await fs.stat(targetPath);
  if (!stats.isDirectory()) {
    throw new Error("Configured path is not a directory.");
  }
}

export async function collectMarkdownFiles(rootPath: string) {
  const results: string[] = [];

  async function walk(currentPath: string) {
    const entries = await fs.readdir(currentPath, { withFileTypes: true });

    for (const entry of entries) {
      const fullPath = path.join(currentPath, entry.name);

      if (entry.isDirectory()) {
        await walk(fullPath);
        continue;
      }

      if (entry.isFile() && entry.name.toLowerCase().endsWith(".md")) {
        results.push(fullPath);
      }
    }
  }

  await walk(rootPath);

  return results;
}
