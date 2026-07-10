import { lazy, Suspense, useCallback, useEffect, useMemo, useState } from "react";
import { api } from "./api/client";
import { SearchResultCard } from "./components/SearchResultCard";
import type { Library, SearchMode, SearchResult } from "./types";

const RagPanel = lazy(() => import("./components/RagPanel").then((module) => ({ default: module.RagPanel })));

export function App() {
  const [libraries, setLibraries] = useState<Library[]>([]);
  const [selectedLibraryId, setSelectedLibraryId] = useState<number | undefined>();
  const [rootPath, setRootPath] = useState("");
  const [libraryName, setLibraryName] = useState("");
  const [query, setQuery] = useState("");
  const [mode, setMode] = useState<SearchMode>("keyword");
  const [results, setResults] = useState<SearchResult[]>([]);
  const [selectedDocumentIds, setSelectedDocumentIds] = useState<number[]>([]);
  const [status, setStatus] = useState("");
  const [loading, setLoading] = useState(false);

  const selectedLibrary = useMemo(
    () => libraries.find((library) => library.id === selectedLibraryId),
    [libraries, selectedLibraryId]
  );

  const refreshLibraries = useCallback(async () => {
    const payload = await api.listLibraries();
    setLibraries(payload.libraries);
    if (!selectedLibraryId && payload.libraries.length > 0) {
      setSelectedLibraryId(payload.libraries[0].id);
    }
  }, [selectedLibraryId]);

  useEffect(() => {
    refreshLibraries().catch((error) => setStatus(error instanceof Error ? error.message : "加载文档库失败"));
  }, [refreshLibraries]);

  async function handleRegisterLibrary() {
    setLoading(true);
    setStatus("正在扫描 Markdown 文档...");
    try {
      const result = await api.registerLibrary(rootPath, libraryName || undefined);
      setStatus(`已索引 ${result.indexedDocuments} 篇文档`);
      setRootPath("");
      setLibraryName("");
      await refreshLibraries();
      setSelectedLibraryId(result.library.id);
    } catch (error) {
      setStatus(error instanceof Error ? error.message : "建库失败");
    } finally {
      setLoading(false);
    }
  }

  async function handleSearch() {
    if (!query.trim()) {
      return;
    }

    setLoading(true);
    setStatus("正在检索...");
    try {
      const payload = await api.search(query, mode, selectedLibraryId);
      setResults(payload.results);
      setSelectedDocumentIds([]);
      setStatus(`找到 ${payload.results.length} 篇相关文档`);
    } catch (error) {
      setStatus(error instanceof Error ? error.message : "检索失败");
    } finally {
      setLoading(false);
    }
  }

  async function handleBuildEmbeddings() {
    if (!selectedLibraryId) {
      return;
    }

    setLoading(true);
    setStatus("正在生成语义向量，首次可能较慢...");
    try {
      const payload = await api.buildEmbeddings(selectedLibraryId);
      setStatus(`已完成 ${payload.indexed} 篇文档的向量索引`);
    } catch (error) {
      setStatus(error instanceof Error ? error.message : "向量索引失败");
    } finally {
      setLoading(false);
    }
  }

  function toggleDocumentSelection(documentId: number) {
    setSelectedDocumentIds((current) =>
      current.includes(documentId) ? current.filter((id) => id !== documentId) : [...current, documentId]
    );
  }

  return (
    <div className="app-shell">
      <header className="hero">
        <div>
          <p className="eyebrow">Personal Demo</p>
          <h1>Markdown 智能检索与问答</h1>
          <p className="subtitle">Phase 1 关键词/模糊检索 + Phase 2 本地语义搜索与 RAG</p>
        </div>
        {status ? <div className="status-banner">{status}</div> : null}
      </header>

      <main className="layout">
        <section className="panel">
          <h2>文档库配置</h2>
          <label>
            目录路径
            <input
              value={rootPath}
              onChange={(event) => setRootPath(event.target.value)}
              placeholder="/home/user/notes"
            />
          </label>
          <label>
            文档库名称
            <input
              value={libraryName}
              onChange={(event) => setLibraryName(event.target.value)}
              placeholder="可选，默认使用目录名"
            />
          </label>
          <button type="button" disabled={loading || !rootPath.trim()} onClick={handleRegisterLibrary}>
            建立/更新文档库
          </button>

          <div className="library-list">
            {libraries.map((library) => (
              <button
                key={library.id}
                type="button"
                className={library.id === selectedLibraryId ? "library-card active" : "library-card"}
                onClick={() => setSelectedLibraryId(library.id)}
              >
                <strong>{library.name}</strong>
                <span>{library.documentCount} 篇文档</span>
                <span>{library.rootPath}</span>
              </button>
            ))}
          </div>
        </section>

        <section className="panel">
          <h2>检索</h2>
          <div className="search-row">
            <input
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="输入关键词，例如：显卡、RAG、Typora"
              onKeyDown={(event) => {
                if (event.key === "Enter") {
                  void handleSearch();
                }
              }}
            />
            <select value={mode} onChange={(event) => setMode(event.target.value as SearchMode)}>
              <option value="keyword">关键词/模糊</option>
              <option value="hybrid">混合语义搜索</option>
            </select>
            <button type="button" disabled={loading || !query.trim()} onClick={handleSearch}>
              搜索
            </button>
          </div>

          {mode === "hybrid" ? (
            <button type="button" className="secondary" disabled={loading || !selectedLibraryId} onClick={handleBuildEmbeddings}>
              为当前文档库生成语义向量
            </button>
          ) : null}

          <div className="results">
            {results.map((result) => (
              <SearchResultCard
                key={result.documentId}
                result={result}
                selected={selectedDocumentIds.includes(result.documentId)}
                onToggle={() => toggleDocumentSelection(result.documentId)}
              />
            ))}
          </div>
        </section>

        <Suspense fallback={<section className="panel">加载问答面板...</section>}>
          <RagPanel
            selectedCount={selectedDocumentIds.length}
            selectedLibraryName={selectedLibrary?.name}
            disabled={loading}
            onAsk={async (question) => {
              setLoading(true);
              setStatus("正在基于选中文档生成回答...");
              try {
                return await api.ask(question, selectedDocumentIds);
              } finally {
                setLoading(false);
              }
            }}
            onStatus={setStatus}
          />
        </Suspense>
      </main>
    </div>
  );
}
