/**
 * Youth portfolio PDF — shared by Portfolio page + Settings progress report.
 */

import { jsPDF } from "jspdf";
import {
  buildAutoPortfolio,
  type PortfolioItem,
} from "@/lib/portfolioStorage";

export interface YouthPortfolioPdfInput {
  studentName: string;
  grade?: string;
  items?: PortfolioItem[];
  userId?: string | null;
  /** If set, saves immediately; otherwise caller owns the doc */
  filename?: string;
}

const PURPLE: [number, number, number] = [124, 58, 237];
const GRAY: [number, number, number] = [100, 116, 139];
const LIGHT: [number, number, number] = [226, 232, 240];
const INK: [number, number, number] = [15, 23, 42];

function ensureSpace(doc: jsPDF, y: number, need: number): number {
  const pageH = doc.internal.pageSize.getHeight();
  if (y + need > pageH - 48) {
    doc.addPage();
    return 48;
  }
  return y;
}

function writeWrapped(
  doc: jsPDF,
  text: string,
  x: number,
  y: number,
  maxWidth: number,
  lineH = 11,
): number {
  const lines = doc.splitTextToSize(text || "", maxWidth) as string[];
  for (const line of lines) {
    y = ensureSpace(doc, y, lineH + 2);
    doc.text(line, x, y);
    y += lineH;
  }
  return y;
}

export function kindLabel(kind: string): string {
  return kind
    .split("-")
    .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
    .join(" ");
}

export function sortPortfolioItems(items: PortfolioItem[]): PortfolioItem[] {
  return [...items].sort((a, b) => {
    if (Boolean(a.pinned) !== Boolean(b.pinned)) return a.pinned ? -1 : 1;
    return (b.updatedAt || "").localeCompare(a.updatedAt || "");
  });
}

/** Resolve the same portfolio snapshot used on the Youth Portfolio screen. */
export function resolvePortfolioItems(
  userId?: string | null,
  items?: PortfolioItem[],
): PortfolioItem[] {
  if (items?.length) return sortPortfolioItems(items);
  return sortPortfolioItems(buildAutoPortfolio(userId));
}

/**
 * Draw the Youth Portfolio body (pinned first, then by kind).
 * Used by both Portfolio Export and Settings progress report.
 */
export function drawYouthPortfolioSections(
  doc: jsPDF,
  startY: number,
  items: PortfolioItem[],
  opts?: { bannerTitle?: string },
): number {
  const pageW = doc.internal.pageSize.getWidth();
  let y = ensureSpace(doc, startY, 40);
  const sorted = sortPortfolioItems(items);
  const pinnedCount = sorted.filter((i) => i.pinned).length;

  doc.setFillColor(...PURPLE);
  doc.rect(40, y, pageW - 80, 22, "F");
  doc.setTextColor(255, 255, 255);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(11);
  doc.text(opts?.bannerTitle || "Youth Portfolio", 50, y + 15);
  y += 34;

  doc.setFont("helvetica", "normal");
  doc.setFontSize(8);
  doc.setTextColor(...GRAY);
  y = writeWrapped(
    doc,
    `Same content as the Youth Portfolio screen — pinned items first, including custom sections you add. ${sorted.length} item${sorted.length === 1 ? "" : "s"}${pinnedCount ? ` · ${pinnedCount} pinned` : ""}.`,
    40,
    y,
    pageW - 80,
    11,
  );
  y += 12;

  if (!sorted.length) {
    doc.setTextColor(...INK);
    doc.setFontSize(10);
    doc.text(
      "No portfolio items yet. Add or pin work on Youth Portfolio — it will appear here automatically.",
      40,
      y,
    );
    return y + 18;
  }

  // Pinned highlight strip
  if (pinnedCount > 0) {
    y = ensureSpace(doc, y, 28);
    doc.setFont("helvetica", "bold");
    doc.setFontSize(10);
    doc.setTextColor(...INK);
    doc.text("Pinned highlights", 40, y);
    y += 12;
    for (const item of sorted.filter((i) => i.pinned)) {
      y = drawPortfolioItem(doc, item, y, pageW);
    }
    y += 6;
  }

  const byKind = new Map<string, PortfolioItem[]>();
  for (const item of sorted.filter((i) => !i.pinned)) {
    const list = byKind.get(item.kind) || [];
    list.push(item);
    byKind.set(item.kind, list);
  }

  const kinds = Array.from(byKind.keys()).sort();
  for (const kind of kinds) {
    const sectionItems = byKind.get(kind)!;
    y = ensureSpace(doc, y, 36);
    doc.setFillColor(241, 245, 249);
    doc.setDrawColor(...LIGHT);
    doc.roundedRect(40, y, pageW - 80, 26, 4, 4, "FD");
    doc.setFont("helvetica", "bold");
    doc.setFontSize(11);
    doc.setTextColor(...INK);
    doc.text(`${kindLabel(kind)} (${sectionItems.length})`, 50, y + 17);
    y += 38;

    for (const item of sectionItems) {
      y = drawPortfolioItem(doc, item, y, pageW);
    }
  }

  return y + 8;
}

function drawPortfolioItem(
  doc: jsPDF,
  item: PortfolioItem,
  startY: number,
  pageW: number,
): number {
  let y = ensureSpace(doc, startY, 48);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(10);
  doc.setTextColor(...PURPLE);
  const title = `${item.pinned ? "★ " : ""}${item.title || "(untitled)"}`;
  y = writeWrapped(doc, title, 50, y, pageW - 100, 12);

  doc.setFont("helvetica", "normal");
  doc.setFontSize(9);
  doc.setTextColor(...INK);
  y = writeWrapped(doc, item.summary || "", 50, y, pageW - 100, 11);

  if (item.body && item.body.trim() && item.body.trim() !== (item.summary || "").trim()) {
    doc.setFontSize(8);
    doc.setTextColor(...GRAY);
    const body = item.body.length > 1200 ? `${item.body.slice(0, 1200)}…` : item.body;
    y = writeWrapped(doc, body, 50, y, pageW - 100, 10);
  }

  doc.setFontSize(8);
  doc.setTextColor(...GRAY);
  const meta = [
    item.updatedAt ? `Updated ${new Date(item.updatedAt).toLocaleDateString()}` : null,
    item.tags?.length ? `Tags: ${item.tags.slice(0, 6).join(", ")}` : null,
  ]
    .filter(Boolean)
    .join(" · ");
  if (meta) {
    y = ensureSpace(doc, y, 12);
    doc.text(meta, 50, y);
    y += 12;
  }

  doc.setDrawColor(...LIGHT);
  doc.setLineWidth(0.4);
  doc.line(50, y, pageW - 50, y);
  return y + 14;
}

function drawFooter(doc: jsPDF): void {
  const pages = doc.getNumberOfPages();
  const pageW = doc.internal.pageSize.getWidth();
  const pageH = doc.internal.pageSize.getHeight();
  for (let i = 1; i <= pages; i++) {
    doc.setPage(i);
    doc.setFontSize(8);
    doc.setTextColor(...GRAY);
    doc.text(
      "CIVICAI · Youth Portfolio · Same content as Settings download",
      40,
      pageH - 20,
    );
    doc.text(`Page ${i} of ${pages}`, pageW - 40, pageH - 20, { align: "right" });
  }
}

/** Standalone portfolio PDF (Portfolio page Export). */
export function downloadYouthPortfolioPdf(input: YouthPortfolioPdfInput): void {
  const items = resolvePortfolioItems(input.userId, input.items);
  const doc = new jsPDF({ unit: "pt", format: "letter" });
  const pageW = doc.internal.pageSize.getWidth();

  doc.setFillColor(...PURPLE);
  doc.rect(0, 0, pageW, 36, "F");
  doc.setTextColor(255, 255, 255);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(16);
  doc.text("CIVICAI Youth Portfolio", 40, 24);
  doc.setFont("helvetica", "normal");
  doc.setFontSize(9);
  doc.text("Pro Youth and Families", pageW - 40, 24, { align: "right" });

  let y = 56;
  doc.setTextColor(...INK);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(14);
  doc.text(input.studentName || "Student", 40, y);
  y += 16;

  doc.setFont("helvetica", "normal");
  doc.setFontSize(10);
  doc.setTextColor(...GRAY);
  if (input.grade) {
    doc.text(`Grade: ${input.grade}`, 40, y);
    y += 13;
  }
  doc.text(`Exported: ${new Date().toLocaleString()}`, 40, y);
  y += 13;
  const pinned = items.filter((i) => i.pinned).length;
  doc.text(
    `Items: ${items.length}${pinned ? ` · ${pinned} pinned` : ""} · Mirrors Settings progress PDF portfolio`,
    40,
    y,
  );
  y += 10;
  doc.setDrawColor(...LIGHT);
  doc.setLineWidth(0.8);
  doc.line(40, y, pageW - 40, y);
  y += 18;

  y = drawYouthPortfolioSections(doc, y, items);

  drawFooter(doc);

  const safeName = (input.studentName || "student")
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "")
    .slice(0, 40);
  const date = new Date().toISOString().slice(0, 10);
  doc.save(
    input.filename ||
      `civicai-youth-portfolio-${safeName || "student"}-${date}.pdf`,
  );
}
