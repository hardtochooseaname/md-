import { Router } from "express";
import { ragService } from "../services/ragService.js";

export const ragRoutes = Router();

ragRoutes.post("/ask", async (request, response) => {
  try {
    const question = String(request.body?.question ?? "");
    const documentIds = Array.isArray(request.body?.documentIds)
      ? request.body.documentIds.map((value: unknown) => Number(value)).filter((value: number) => !Number.isNaN(value))
      : [];

    const result = await ragService.ask(question, documentIds);
    response.json(result);
  } catch (error) {
    response.status(400).json({ error: error instanceof Error ? error.message : "RAG request failed." });
  }
});
