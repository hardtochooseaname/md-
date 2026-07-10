# Markdown RAG Search Demo

本地 Markdown 文档检索与问答 Demo，按 plan 分两阶段实现：

- Phase 1：文档库配置、Markdown 扫描、关键词/模糊检索
- Phase 2：Ollama `bge-m3` 语义搜索、勾选文档 RAG 问答

## 技术栈

- 前端：React + Vite + TypeScript
- 后端：Express + SQLite (`better-sqlite3`)
- 本地模型：Ollama (`bge-m3` embedding，默认 `qwen2.5:3b` 问答)

## 开发

**必须先使用 Node.js 18+（推荐 20）。** 系统自带的 Node 12 无法运行本项目。

```bash
source ~/.nvm/nvm.sh
cd ~/tmp/demo
nvm use          # 读取 .nvmrc，切换到 Node 20
node -v          # 应显示 v20.x

npm install      # 首次约 2-5 分钟，需等出现 added XXX packages
npm run dev
```

- 前端 UI：`http://<服务器IP>:5173`
- 后端 API：`http://<服务器IP>:3001`

开发模式下请访问 **5173 端口**（Vite 提供页面并代理 `/api` 到后端）。不要直接访问 3001，那是纯 API 端口。

远程访问若失败，请确认防火墙已放行 5173 端口。

## 构建

```bash
npm run build
npm start
```

## 环境变量

- `OLLAMA_BASE_URL`：默认 `http://127.0.0.1:11434`
- `OLLAMA_EMBED_MODEL`：默认 `bge-m3`
- `OLLAMA_CHAT_MODEL`：默认 `qwen2.5:3b`

## 使用流程

1. 在前端输入 Markdown 目录路径，建立文档库
2. 使用关键词或混合语义模式搜索
3. 混合模式前，先为当前文档库生成语义向量
4. 勾选命中文档后，在 RAG 面板提问
