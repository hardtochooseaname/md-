# 显卡推理优化笔记

本文记录本地 Ollama 在 GTX 1050 Ti 上的 embedding 性能测试。

## 关键结论

- 首次加载模型较慢
- 热启动后单次 embedding 约 300ms
- 适合个人 Markdown 语义检索 Demo
