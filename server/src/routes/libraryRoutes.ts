import { Router } from "express";
import { libraryService } from "../services/libraryService.js";

export const libraryRoutes = Router();

libraryRoutes.get("/", (_request, response) => {
  response.json({ libraries: libraryService.listLibraries() });
});

libraryRoutes.post("/", async (request, response) => {
  try {
    const rootPath = String(request.body?.rootPath ?? "").trim();
    const name = request.body?.name ? String(request.body.name) : undefined;

    if (!rootPath) {
      response.status(400).json({ error: "rootPath is required." });
      return;
    }

    const result = await libraryService.registerLibrary(rootPath, name);
    response.status(201).json(result);
  } catch (error) {
    response.status(400).json({ error: error instanceof Error ? error.message : "Failed to register library." });
  }
});

libraryRoutes.post("/:id/reindex", async (request, response) => {
  try {
    const libraryId = Number(request.params.id);
    const libraries = libraryService.listLibraries();
    const library = libraries.find((item) => item.id === libraryId);

    if (!library) {
      response.status(404).json({ error: "Library not found." });
      return;
    }

    const result = await libraryService.registerLibrary(library.rootPath, library.name);
    response.json(result);
  } catch (error) {
    response.status(400).json({ error: error instanceof Error ? error.message : "Failed to reindex library." });
  }
});
