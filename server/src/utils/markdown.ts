import matter from "gray-matter";

const HEADING_PATTERN = /^#\s+(.+)$/m;

export function extractMarkdownContent(raw: string) {
  const parsed = matter(raw);
  const content = parsed.content.replace(/\r\n/g, "\n").trim();
  const firstHeading = content.match(HEADING_PATTERN)?.[1]?.trim();
  const firstParagraph = content
    .replace(/^#+\s+.+$/gm, "")
    .replace(/!\[[^\]]*\]\([^)]+\)/g, "")
    .replace(/\[[^\]]+\]\([^)]+\)/g, "$1")
    .replace(/[`>*_-]/g, " ")
    .replace(/\n{2,}/g, "\n")
    .trim();

  return {
    content,
    title: firstHeading || parsed.data.title?.toString().trim() || "Untitled Markdown",
    excerpt: firstParagraph.slice(0, 240)
  };
}

export function buildSnippet(content: string, query: string) {
  const normalizedQuery = query.trim().toLowerCase();
  if (!normalizedQuery) {
    return content.slice(0, 180);
  }

  const normalizedContent = content.toLowerCase();
  const queryIndex = normalizedContent.indexOf(normalizedQuery);

  if (queryIndex === -1) {
    return content.slice(0, 180);
  }

  const start = Math.max(0, queryIndex - 60);
  const end = Math.min(content.length, queryIndex + normalizedQuery.length + 120);
  return content.slice(start, end).replace(/\s+/g, " ").trim();
}
