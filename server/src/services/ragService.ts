import { documentRepository } from "../repositories/documentRepository.js";
import { buildSnippet } from "../utils/markdown.js";
import { ollamaService } from "./ollamaService.js";

export const ragService = {
  async ask(question: string, documentIds: number[]) {
    const trimmedQuestion = question.trim();
    if (!trimmedQuestion) {
      throw new Error("Question is required.");
    }

    if (documentIds.length === 0) {
      throw new Error("Select at least one document.");
    }

    const documents = documentRepository.findByIds(documentIds);
    if (documents.length === 0) {
      throw new Error("Selected documents were not found.");
    }

    const contextBlocks = documents.map((document) => {
      const snippet = buildSnippet(document.content, trimmedQuestion);
      return `## ${document.title}\n路径: ${document.relativePath}\n${snippet || document.excerpt}`;
    });

    const systemPrompt =
      "你是本地 Markdown 文档助手。只能基于给定上下文回答，无法从上下文得到答案时明确说明。";
    const userPrompt = `上下文:\n${contextBlocks.join("\n\n")}\n\n问题: ${trimmedQuestion}`;

    const answer = await ollamaService.chat(systemPrompt, userPrompt);

    return {
      answer,
      references: documents.map((document) => ({
        documentId: document.id,
        title: document.title,
        relativePath: document.relativePath,
        snippet: buildSnippet(document.content, trimmedQuestion)
      }))
    };
  }
};
