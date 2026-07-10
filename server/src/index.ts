import fs from "node:fs";
import cors from "cors";
import express from "express";
import path from "node:path";
import { APP_ROOT, DEFAULT_PORT, HOST } from "./config.js";
import "./db.js";
import { libraryRoutes } from "./routes/libraryRoutes.js";
import { ragRoutes } from "./routes/ragRoutes.js";
import { searchRoutes } from "./routes/searchRoutes.js";
import { ollamaService } from "./services/ollamaService.js";

const app = express();
const clientDistPath = path.join(APP_ROOT, "dist");
const hasClientBuild = fs.existsSync(path.join(clientDistPath, "index.html"));

app.use(cors());
app.use(express.json({ limit: "2mb" }));

app.get("/api/health", (_request, response) => {
  response.json({ ok: true, ollama: ollamaService.getConfig() });
});

app.use("/api/libraries", libraryRoutes);
app.use("/api/search", searchRoutes);
app.use("/api/rag", ragRoutes);

if (hasClientBuild) {
  app.use(express.static(clientDistPath));
  app.get("*", (request, response, next) => {
    if (request.path.startsWith("/api")) {
      next();
      return;
    }

    response.sendFile(path.join(clientDistPath, "index.html"));
  });
} else {
  app.get("/", (_request, response) => {
    response.json({
      ok: true,
      mode: "api-only",
      message: "Backend API is running. In development, open the Vite dev server on port 5173 for the UI.",
      ui: "http://localhost:5173",
      health: "/api/health"
    });
  });
}

app.listen(DEFAULT_PORT, HOST, () => {
  console.log(`Server listening on http://${HOST}:${DEFAULT_PORT}`);
  if (!hasClientBuild) {
    console.log("Dev UI: http://localhost:5173 (use this address remotely on port 5173)");
  }
});
