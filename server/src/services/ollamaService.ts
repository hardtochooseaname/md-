const OLLAMA_BASE_URL = process.env.OLLAMA_BASE_URL ?? "http://127.0.0.1:11434";
const EMBED_MODEL = process.env.OLLAMA_EMBED_MODEL ?? "bge-m3";
const CHAT_MODEL = process.env.OLLAMA_CHAT_MODEL ?? "qwen2.5:3b";

async function postJson<T>(path: string, body: unknown): Promise<T> {
  const response = await fetch(`${OLLAMA_BASE_URL}${path}`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body)
  });

  if (!response.ok) {
    const message = await response.text();
    throw new Error(`Ollama request failed: ${response.status} ${message}`);
  }

  return response.json() as Promise<T>;
}

export function cosineSimilarity(left: number[], right: number[]) {
  const length = Math.min(left.length, right.length);
  let dot = 0;
  let leftNorm = 0;
  let rightNorm = 0;

  for (let index = 0; index < length; index += 1) {
    dot += left[index] * right[index];
    leftNorm += left[index] * left[index];
    rightNorm += right[index] * right[index];
  }

  if (leftNorm === 0 || rightNorm === 0) {
    return 0;
  }

  return dot / (Math.sqrt(leftNorm) * Math.sqrt(rightNorm));
}

export const ollamaService = {
  async embed(input: string | string[]) {
    const payload = await postJson<{ embeddings: number[][] }>("/api/embed", {
      model: EMBED_MODEL,
      input
    });

    return payload.embeddings;
  },

  async chat(systemPrompt: string, userPrompt: string) {
    const payload = await postJson<{ message?: { content?: string } }>("/api/chat", {
      model: CHAT_MODEL,
      stream: false,
      messages: [
        { role: "system", content: systemPrompt },
        { role: "user", content: userPrompt }
      ]
    });

    return payload.message?.content?.trim() ?? "";
  },

  getConfig() {
    return {
      baseUrl: OLLAMA_BASE_URL,
      embedModel: EMBED_MODEL,
      chatModel: CHAT_MODEL
    };
  }
};
