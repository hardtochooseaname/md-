import type { SearchResult } from "../types";

type SearchResultCardProps = {
  result: SearchResult;
  selected: boolean;
  onToggle: () => void;
};

export function SearchResultCard({ result, selected, onToggle }: SearchResultCardProps) {
  return (
    <article className={`result-card${selected ? " result-card--selected" : ""}`}>
      <div className="result-card__main">
        <div className="result-card__title-col">
          <h3 className="result-card__title">{result.title}</h3>
          <p className="result-card__path">{result.relativePath}</p>
          <div className="result-card__tags">
            <span className="result-tag">{result.matchReason}</span>
            <span className="result-tag result-tag--score">分数 {result.score.toFixed(1)}</span>
          </div>
        </div>

        <div className="result-card__content-col">
          <p className="result-card__snippet">{result.snippet || result.excerpt}</p>
        </div>
      </div>

      <label className="result-card__check" title="选为 RAG 上下文">
        <input type="checkbox" checked={selected} onChange={onToggle} />
        <span className="result-card__check-label">选用</span>
      </label>
    </article>
  );
}
