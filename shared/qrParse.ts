export interface QRResourceLink {
  label: string;
  url: string;
}

export interface ParsedQRResource {
  title: string;
  description: string;
  prompt: string;
  content: string;
  links: QRResourceLink[];
  thinkQuestion?: string;
}

export interface QRContentSection {
  id: string;
  title: string;
  body: string;
}

const SECTION_HEADERS: { id: string; title: string; match: RegExp }[] = [
  { id: "what", title: "What it is", match: /^WHAT IT IS\s*$/i },
  { id: "why", title: "Why it matters for youth", match: /^WHY IT MATTERS(?: FOR YOUTH)?\s*$/i },
  { id: "who", title: "Who makes the decisions", match: /^WHO MAKES THE DECISIONS\s*$/i },
  { id: "how", title: "How it works", match: /^HOW IT WORKS\s*$/i },
  { id: "example", title: "Real-world example", match: /^REAL-WORLD EXAMPLE\s*$/i },
  { id: "actions", title: "What you can do this week", match: /^WHAT YOU CAN DO(?: THIS WEEK)?\s*$/i },
  { id: "terms", title: "Key terms", match: /^KEY TERMS\s*$/i },
  { id: "think", title: "Think about it", match: /^THINK(?: ABOUT IT)?\s*$/i },
];

function cleanLabel(label: string): string {
  return label.replace(/^[\s\-•*]+/, "").trim();
}

/** Remove LINKS / THINK dumps and stray URL lists from body content */
export function sanitizeQRContent(raw: string): string {
  let text = raw || "";
  text = text.replace(/\n?LINKS:\s*[\s\S]*?(?=\nTHINK:|$)/i, "");
  text = text.replace(/\n?THINK:\s*/i, "\nTHINK ABOUT IT\n");
  // Drop leftover "label: https://..." lines (links belong in the button list only)
  text = text
    .split("\n")
    .filter((line) => {
      const t = line.trim();
      if (/^LINKS:?$/i.test(t)) return false;
      if (/https?:\/\//i.test(t) && /:\s*https?:\/\//i.test(t)) return false;
      if (/^[-•*]\s*.+:\s*https?:\/\//i.test(t)) return false;
      if (/^https?:\/\//i.test(t)) return false;
      return true;
    })
    .join("\n");
  return text.replace(/\n{3,}/g, "\n\n").trim();
}

function extractLinksFromBlock(block: string): QRResourceLink[] {
  const links: QRResourceLink[] = [];
  const seen = new Set<string>();
  const addLink = (label: string, url: string) => {
    const cleaned = url.replace(/[)\].,;'"<>]+$/g, "").trim();
    if (!cleaned || seen.has(cleaned)) return;
    seen.add(cleaned);
    const host = (() => {
      try {
        return new URL(cleaned).hostname.replace(/^www\./, "");
      } catch {
        return cleaned;
      }
    })();
    let finalLabel = cleanLabel(label) || host;
    if (!finalLabel || finalLabel === host || finalLabel === cleaned) {
      finalLabel = host;
    }
    links.push({ label: finalLabel, url: cleaned });
  };

  for (const md of block.matchAll(/\[([^\]]+)\]\((https?:\/\/[^)\s]+)\)/gi)) {
    addLink(md[1], md[2]);
  }

  for (const line of block.split("\n")) {
    const labeled =
      line.match(/^\s*[-•*]?\s*(.+?):\s*(https?:\/\/[^\s)]+)/i) ||
      line.match(/^\s*[-•*]\s*(.+?)\s*\((https?:\/\/[^)]+)\)/i);
    if (labeled) {
      addLink(labeled[1], labeled[2]);
      continue;
    }
    const bare = line.match(/(https?:\/\/[^\s)]+)/i);
    if (bare) addLink("", bare[1]);
  }

  return links;
}

export function parseAIResourceResponse(text: string, prompt: string): ParsedQRResource {
  const titleMatch = text.match(/TITLE:\s*(.+)/i);
  const summaryMatch = text.match(/SUMMARY:\s*(.+)/i);
  const contentMatch = text.match(/CONTENT:\s*([\s\S]*?)(?=\nLINKS:|\nTHINK:|$)/i);
  const linksMatch = text.match(/LINKS:\s*([\s\S]*?)(?=\nTHINK:|$)/i);
  const thinkMatch = text.match(/THINK:\s*(.+)/i);

  const title = titleMatch?.[1]?.trim() || prompt.slice(0, 60);
  const description = summaryMatch?.[1]?.trim() || `Civic resource: ${prompt.slice(0, 80)}`;
  let content = sanitizeQRContent(contentMatch?.[1]?.trim() || text.trim());
  const thinkQuestion = thinkMatch?.[1]?.trim();
  if (thinkQuestion && !/THINK ABOUT IT/i.test(content)) {
    content = `${content}\n\nTHINK ABOUT IT\n${thinkQuestion}`.trim();
  }

  const links = extractLinksFromBlock(linksMatch?.[1] || "");

  return { title, description, prompt, content, links, thinkQuestion };
}

/** Split sanitized QR body into neat youth-facing sections */
export function parseQRContentSections(content: string): QRContentSection[] {
  const cleaned = sanitizeQRContent(content);
  if (!cleaned) return [];

  const lines = cleaned.split("\n");
  const sections: QRContentSection[] = [];
  let current: QRContentSection | null = null;
  let preamble: string[] = [];

  const flush = () => {
    if (current) {
      current.body = current.body.trim();
      if (current.body) sections.push(current);
      current = null;
    }
  };

  for (const line of lines) {
    const header = SECTION_HEADERS.find((h) => h.match.test(line.trim()));
    if (header) {
      if (!current && preamble.length) {
        sections.push({
          id: "overview",
          title: "Overview",
          body: preamble.join("\n").trim(),
        });
        preamble = [];
      }
      flush();
      current = { id: header.id, title: header.title, body: "" };
      continue;
    }
    if (current) {
      current.body += (current.body ? "\n" : "") + line;
    } else {
      preamble.push(line);
    }
  }
  flush();
  if (preamble.length && sections.length === 0) {
    return [{ id: "overview", title: "Overview", body: preamble.join("\n").trim() }];
  }
  if (preamble.length && sections.length > 0) {
    sections.unshift({ id: "overview", title: "Overview", body: preamble.join("\n").trim() });
  }
  return sections.filter((s) => s.body);
}

export async function readJsonResponse<T>(res: Response): Promise<T> {
  const contentType = res.headers.get("content-type") || "";
  if (!contentType.includes("application/json")) {
    const text = await res.text();
    if (text.trimStart().startsWith("<!DOCTYPE") || text.trimStart().startsWith("<html")) {
      throw new Error(
        "Could not reach the CIVICAI server. Stop any old dev servers, then run: npm run dev — and open http://localhost:5001",
      );
    }
    throw new Error(text.slice(0, 200) || "Unexpected server response");
  }
  return res.json();
}
