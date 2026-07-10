import { useState } from "react";
import type { RagReference } from "../types";

type RagPanelProps = {
  selectedCount: number;
  selectedLibraryName?: string;
  disabled: boolean;
  onAsk: (question: string) => Promise<{ answer: string; references: RagReference[] }>;
  onStatus: (message: string) => void;
};

export function RagPanel({ selectedCount, selectedLibraryName, disabled, onAsk, onStatus }: RagPanelProps) {
  const [question, setQuestion] = useState("");
  const [answer, setAnswer] = useState("");
  const [references, setReferences] = useState<RagReference[]>([]);
  const [pending, setPending] = useState(false);

  async function handleAsk() {
    if (!question.trim() || selectedCount === 0) {
      return;
    }

    setPending(true);
    try {
      const result = await onAsk(question);
      setAnswer(result.answer);
      setReferences(result.references);
      onStatus("问答完成");
    } catch (error) {
      onStatus(error instanceof Error ? error.message : "问答失败");
    } finally {
      setPending(false);
    }
  }

  return (
    <section className="panel">
      <h2>RAG 问答</h2>
      <p className="meta">
        已选择 {selectedCount} 篇文档{selectedLibraryName ? ` · 当前库 ${selectedLibraryName}` : ""}
      </p>
      <textarea
        value={question}
        onChange={(event) => setQuestion(event.target.value)}
        placeholder="基于选中的 Markdown 文档提问"
        rows={4}
      />
      <button type="button" disabled={disabled || pending || !question.trim() || selectedCount === 0} onClick={handleAsk}>
        {pending ? "生成中..." : "发起问答"}
      </button>

      {answer ? (
        <article className="answer-card">
          <h3>回答</h3>
          <p>{answer}</p>
          {references.length > 0 ? (
            <div>
              <h4>参考片段</h4>
              {references.map((reference) => (
                <div key={reference.documentId} className="reference-item">
                  <strong>{reference.title}</strong>
                  <span>{reference.relativePath}</span>
                  <p>{reference.snippet}</p>
                </div>
              ))}
            </div>
          ) : null}
        </article>
      ) : null}
    </section>
  );
}
