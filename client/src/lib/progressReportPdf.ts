/**
 * CIVICAI student progress report PDF — mirrors Activity Log graded graphs,
 * then appends the full dated activity archive (same content as the .txt export).
 */

import { jsPDF } from "jspdf";
import {
  getActivityLog,
  getGradedAssignmentSeries,
  groupActivityByCategory,
  categoryLabel,
  isAiCategory,
  resolveGrade,
  type GradedAssignmentSeries,
  type ActivityLogEntry,
} from "@/lib/activityLog";
import {
  getCurriculumProgressPercent,
  getCompletedLessonCount,
  totalCurriculumLessons,
} from "@/lib/curriculumProgress";
import { loadMegaLevelProgress, MEGA_MAX_STARS } from "@/lib/megaLevelProgress";
import { getUnlockedBadges } from "@/lib/gameBadges";
import { getCredentialsState, getBadgeDefs } from "@/lib/credentialsStorage";
import { buildAutoPortfolio } from "@/lib/portfolioStorage";
import { drawYouthPortfolioSections } from "@/lib/portfolioPdf";
import { gradeLabel } from "@/lib/userProfile";

export interface ProgressReportMeta {
  studentName: string;
  gradeLevel: string;
  email?: string;
  locationLabel?: string;
  userId?: string | null;
}

const PURPLE: [number, number, number] = [124, 58, 237];
const GRAY: [number, number, number] = [100, 116, 139];
const LIGHT: [number, number, number] = [226, 232, 240];
const INK: [number, number, number] = [15, 23, 42];
const MAX_DETAIL_CHARS = 3500;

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
  const lines = doc.splitTextToSize(text, maxWidth) as string[];
  for (const line of lines) {
    y = ensureSpace(doc, y, lineH + 2);
    doc.text(line, x, y);
    y += lineH;
  }
  return y;
}

function drawHeader(doc: jsPDF, meta: ProgressReportMeta, _y: number): number {
  const pageW = doc.internal.pageSize.getWidth();
  doc.setFillColor(...PURPLE);
  doc.rect(0, 0, pageW, 36, "F");
  doc.setTextColor(255, 255, 255);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(16);
  doc.text("CIVICAI Progress Report", 40, 24);
  doc.setFont("helvetica", "normal");
  doc.setFontSize(9);
  doc.text("Pro Youth and Families", pageW - 40, 24, { align: "right" });

  let y = 56;
  doc.setTextColor(...INK);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(14);
  doc.text(meta.studentName || "Student", 40, y);
  y += 16;

  doc.setFont("helvetica", "normal");
  doc.setFontSize(10);
  doc.setTextColor(...GRAY);
  const grade = meta.gradeLevel ? gradeLabel(meta.gradeLevel) : "Grade not set";
  const lines = [
    `Grade: ${grade}`,
    meta.email ? `Email: ${meta.email}` : null,
    meta.locationLabel ? `Location: ${meta.locationLabel}` : null,
    `Report date: ${new Date().toLocaleString()}`,
  ].filter(Boolean) as string[];
  for (const line of lines) {
    doc.text(line, 40, y);
    y += 13;
  }
  y += 6;
  doc.setDrawColor(...LIGHT);
  doc.setLineWidth(0.8);
  doc.line(40, y, pageW - 40, y);
  return y + 18;
}

function drawSummary(doc: jsPDF, y: number, seriesCount: number, entryCount: number, userId?: string | null): number {
  const curriculumPct = getCurriculumProgressPercent();
  const lessonsDone = getCompletedLessonCount();
  const lessonsTotal = totalCurriculumLessons();
  const mega = loadMegaLevelProgress();
  const badges = getUnlockedBadges(mega).length;
  const skillCreds = Object.values(getCredentialsState(userId).earned).filter(
    (p) => p.earned || p.aiVerified,
  ).length;
  const portfolio = buildAutoPortfolio(userId);
  const pinned = portfolio.filter((p) => p.pinned).length;

  y = ensureSpace(doc, y, 90);
  doc.setTextColor(...INK);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(12);
  doc.text("Overview", 40, y);
  y += 14;

  const cards: { label: string; value: string }[] = [
    { label: "Curriculum", value: `${curriculumPct}% (${lessonsDone}/${lessonsTotal} lessons)` },
    {
      label: "Civic Quest",
      value: `${mega.completedLevels.length}/100 levels · ${mega.totalStars}/${MEGA_MAX_STARS} stars`,
    },
    { label: "Quest badges", value: `${badges} unlocked` },
    { label: "Knowledge badges", value: `${skillCreds}/20 earned` },
    {
      label: "Youth Portfolio",
      value: `${portfolio.length} items${pinned ? ` · ${pinned} pinned` : ""}`,
    },
    { label: "Activity log", value: `${entryCount} entries · ${seriesCount} graded graphs` },
  ];

  const pageW = doc.internal.pageSize.getWidth();
  const colW = (pageW - 80 - 12) / 2;
  cards.forEach((c, i) => {
    const col = i % 2;
    const row = Math.floor(i / 2);
    const x = 40 + col * (colW + 12);
    const cy = y + row * 42;
    doc.setFillColor(248, 250, 252);
    doc.setDrawColor(...LIGHT);
    doc.roundedRect(x, cy, colW, 36, 4, 4, "FD");
    doc.setFont("helvetica", "normal");
    doc.setFontSize(8);
    doc.setTextColor(...GRAY);
    doc.text(c.label, x + 10, cy + 13);
    doc.setFont("helvetica", "bold");
    doc.setFontSize(10);
    doc.setTextColor(...INK);
    doc.text(c.value, x + 10, cy + 27);
  });
  return y + 42 * Math.ceil(cards.length / 2) + 16;
}

function hexToRgb(hex: string): [number, number, number] {
  const h = hex.replace("#", "");
  const n = parseInt(h.length === 3 ? h.split("").map((c) => c + c).join("") : h, 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}

function drawKnowledgeBadges(doc: jsPDF, startY: number, userId?: string | null): number {
  const pageW = doc.internal.pageSize.getWidth();
  let y = ensureSpace(doc, startY, 60);
  const state = getCredentialsState(userId);
  const defs = getBadgeDefs();
  const earned = defs
    .map((d) => ({ def: d, prog: state.earned[d.id] }))
    .filter(({ prog }) => prog && (prog.earned || prog.aiVerified));

  doc.setFillColor(...PURPLE);
  doc.rect(40, y, pageW - 80, 22, "F");
  doc.setTextColor(255, 255, 255);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(11);
  doc.text("Skills & credentials — AI knowledge badges", 50, y + 15);
  y += 34;

  doc.setFont("helvetica", "normal");
  doc.setFontSize(8);
  doc.setTextColor(...GRAY);
  y = writeWrapped(
    doc,
    "Badges earned when CIVICAI verified student evidence for civic knowledge topics. These appear on Skills & Credentials and in this report.",
    40,
    y,
    pageW - 80,
    11,
  );
  y += 10;

  if (!earned.length) {
    doc.setTextColor(...INK);
    doc.setFontSize(10);
    doc.text("No knowledge badges earned yet. Submit evidence on Skills & Credentials for AI review.", 40, y);
    return y + 18;
  }

  doc.setFont("helvetica", "bold");
  doc.setFontSize(9);
  doc.setTextColor(...INK);
  doc.text(`${earned.length} of 20 earned`, 40, y);
  y += 14;

  for (const { def, prog } of earned) {
    y = ensureSpace(doc, y, 52);
    const [r, g, b] = hexToRgb(def.accent || "#7c3aed");
    doc.setFillColor(r, g, b);
    doc.circle(54, y + 16, 12, "F");
    doc.setTextColor(255, 255, 255);
    doc.setFont("helvetica", "bold");
    doc.setFontSize(7);
    const initials = def.name
      .split(/\s+/)
      .map((w) => w[0])
      .join("")
      .slice(0, 2)
      .toUpperCase();
    doc.text(initials, 54, y + 18, { align: "center" });

    doc.setTextColor(...INK);
    doc.setFont("helvetica", "bold");
    doc.setFontSize(10);
    doc.text(def.name, 74, y + 10);
    doc.setFont("helvetica", "normal");
    doc.setFontSize(8);
    doc.setTextColor(...GRAY);
    const when = prog?.earnedAt ? new Date(prog.earnedAt).toLocaleDateString() : "—";
    doc.text(`AI verified · ${when}`, 74, y + 22);
    if (prog?.aiFeedback) {
      y = writeWrapped(doc, prog.aiFeedback.slice(0, 280), 74, y + 32, pageW - 114, 10);
      y += 8;
    } else {
      y += 40;
    }
  }
  return y + 8;
}

function drawSeriesChart(doc: jsPDF, series: GradedAssignmentSeries, startY: number): number {
  const pageW = doc.internal.pageSize.getWidth();
  const chartH = series.points.length === 1 ? 56 : 120;
  const blockH = 52 + chartH;
  let y = ensureSpace(doc, startY, blockH);

  doc.setFillColor(248, 250, 252);
  doc.setDrawColor(...LIGHT);
  doc.roundedRect(40, y, pageW - 80, blockH - 8, 6, 6, "FD");

  const padX = 52;
  const titleY = y + 16;
  doc.setFont("helvetica", "bold");
  doc.setFontSize(10);
  doc.setTextColor(...INK);
  const title = series.label.length > 70 ? `${series.label.slice(0, 67)}…` : series.label;
  doc.text(title, padX, titleY);

  const latest = series.points[series.points.length - 1];
  doc.setFont("helvetica", "normal");
  doc.setFontSize(8);
  doc.setTextColor(...GRAY);
  const meta = `${categoryLabel(series.category)} · ${series.points.length} graded attempt${
    series.points.length === 1 ? "" : "s"
  } · latest ${latest.correct}/${latest.total} (${latest.percent}%)`;
  doc.text(meta, padX, titleY + 12);

  if (series.points.length === 1) {
    doc.setFontSize(9);
    doc.setTextColor(...INK);
    doc.text(
      `First score recorded on ${series.points[0].date}: ${series.points[0].correct}/${series.points[0].total} (${series.points[0].percent}%).`,
      padX,
      titleY + 36,
    );
    doc.setTextColor(...GRAY);
    doc.setFontSize(8);
    doc.text("Retake this assignment to see improvement over time on the graph.", padX, titleY + 48);
    return y + blockH;
  }

  const chartLeft = 70;
  const chartRight = pageW - 56;
  const chartTop = y + 42;
  const chartBottom = y + blockH - 28;
  const chartWidth = chartRight - chartLeft;
  const chartHeight = chartBottom - chartTop;
  const maxY = Math.max(...series.points.map((p) => p.total), 1);

  doc.setDrawColor(...LIGHT);
  doc.setLineWidth(0.4);
  for (let i = 0; i <= 4; i++) {
    const gy = chartBottom - (i / 4) * chartHeight;
    doc.line(chartLeft, gy, chartRight, gy);
    doc.setFontSize(7);
    doc.setTextColor(...GRAY);
    const val = Math.round((i / 4) * maxY);
    doc.text(String(val), chartLeft - 6, gy + 2, { align: "right" });
  }
  doc.setDrawColor(148, 163, 184);
  doc.setLineWidth(0.6);
  doc.line(chartLeft, chartBottom, chartRight, chartBottom);
  doc.line(chartLeft, chartTop, chartLeft, chartBottom);

  const n = series.points.length;
  const pts = series.points.map((p, i) => {
    const x = chartLeft + (n === 1 ? chartWidth / 2 : (i / (n - 1)) * chartWidth);
    const yy = chartBottom - (p.correct / maxY) * chartHeight;
    return { x, y: yy, p };
  });

  doc.setDrawColor(...PURPLE);
  doc.setLineWidth(1.8);
  for (let i = 1; i < pts.length; i++) {
    doc.line(pts[i - 1].x, pts[i - 1].y, pts[i].x, pts[i].y);
  }

  for (const pt of pts) {
    doc.setFillColor(...PURPLE);
    doc.circle(pt.x, pt.y, 2.2, "F");
    doc.setFontSize(6.5);
    doc.setTextColor(...GRAY);
    doc.text(pt.p.label, pt.x, chartBottom + 10, { align: "center" });
  }

  doc.setFontSize(7);
  doc.setTextColor(...PURPLE);
  doc.text("Correct answers", chartLeft, chartBottom + 22);

  return y + blockH;
}

function drawScoreTable(doc: jsPDF, series: GradedAssignmentSeries[], startY: number): number {
  let y = ensureSpace(doc, startY, 60);
  const pageW = doc.internal.pageSize.getWidth();

  doc.setFont("helvetica", "bold");
  doc.setFontSize(12);
  doc.setTextColor(...INK);
  doc.text("Score summary", 40, y);
  y += 14;

  doc.setFillColor(...PURPLE);
  doc.rect(40, y, pageW - 80, 16, "F");
  doc.setTextColor(255, 255, 255);
  doc.setFontSize(8);
  doc.text("Assignment", 46, y + 11);
  doc.text("Attempts", 280, y + 11);
  doc.text("Latest", 340, y + 11);
  doc.text("%", 400, y + 11);
  y += 16;

  doc.setFont("helvetica", "normal");
  series.forEach((s, i) => {
    y = ensureSpace(doc, y, 16);
    if (i % 2 === 0) {
      doc.setFillColor(248, 250, 252);
      doc.rect(40, y, pageW - 80, 14, "F");
    }
    const latest = s.points[s.points.length - 1];
    doc.setTextColor(...INK);
    doc.setFontSize(8);
    const name = s.label.length > 42 ? `${s.label.slice(0, 39)}…` : s.label;
    doc.text(name, 46, y + 10);
    doc.text(String(s.points.length), 280, y + 10);
    doc.text(`${latest.correct}/${latest.total}`, 340, y + 10);
    doc.text(`${latest.percent}%`, 400, y + 10);
    y += 14;
  });

  return y + 12;
}

function drawLogEntry(doc: jsPDF, entry: ActivityLogEntry, startY: number): number {
  const pageW = doc.internal.pageSize.getWidth();
  const maxW = pageW - 100;
  let y = ensureSpace(doc, startY, 48);

  const when = new Date(entry.timestamp).toLocaleString();
  const grade = resolveGrade(entry);

  doc.setFont("helvetica", "bold");
  doc.setFontSize(8);
  doc.setTextColor(...PURPLE);
  doc.text(when, 50, y);
  y += 12;

  doc.setFont("helvetica", "bold");
  doc.setFontSize(9);
  doc.setTextColor(...INK);
  y = writeWrapped(doc, entry.title || "(untitled)", 50, y, maxW, 11);

  doc.setFont("helvetica", "normal");
  doc.setFontSize(8);
  doc.setTextColor(...GRAY);
  let metaLine = `Category: ${categoryLabel(entry.category)}`;
  if (grade) {
    metaLine += ` · Score ${grade.correct}/${grade.total} (${Math.round((grade.correct / grade.total) * 100)}%)`;
  }
  doc.text(metaLine, 50, y);
  y += 12;

  let detail = (entry.detail || "").trim() || "(no detail)";
  if (detail.length > MAX_DETAIL_CHARS) {
    detail = `${detail.slice(0, MAX_DETAIL_CHARS)}\n\n… (truncated in PDF — download .txt for full text)`;
  }
  doc.setFont("courier", "normal");
  doc.setFontSize(7.5);
  doc.setTextColor(...INK);
  y = writeWrapped(doc, detail, 50, y, maxW, 10);
  doc.setFont("helvetica", "normal");

  y += 4;
  doc.setDrawColor(...LIGHT);
  doc.setLineWidth(0.4);
  doc.line(50, y, pageW - 50, y);
  return y + 12;
}

/** Full dated archive — same organization as the .txt download (AI + all categories). */
function drawFullActivityArchive(doc: jsPDF, entries: ActivityLogEntry[], startY: number): number {
  const pageW = doc.internal.pageSize.getWidth();
  let y = ensureSpace(doc, startY, 80);

  doc.setFillColor(...PURPLE);
  doc.rect(40, y, pageW - 80, 22, "F");
  doc.setTextColor(255, 255, 255);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(11);
  doc.text("Full activity archive", 50, y + 15);
  y += 34;

  doc.setFont("helvetica", "normal");
  doc.setFontSize(8);
  doc.setTextColor(...GRAY);
  y = writeWrapped(
    doc,
    "Everything from your activity log — curriculum, Civic Quest, AI interactions, and more — dated and grouped by category (same content as the .txt download).",
    40,
    y,
    pageW - 80,
    11,
  );
  y += 8;

  if (!entries.length) {
    doc.setTextColor(...INK);
    doc.setFontSize(10);
    doc.text("No activity recorded yet.", 40, y);
    return y + 16;
  }

  const groups = groupActivityByCategory(entries);

  y = ensureSpace(doc, y, 40);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(11);
  doc.setTextColor(...INK);
  doc.text("Table of contents", 40, y);
  y += 14;
  doc.setFont("helvetica", "normal");
  doc.setFontSize(9);
  groups.forEach((g, i) => {
    y = ensureSpace(doc, y, 14);
    doc.setTextColor(...INK);
    doc.text(
      `${i + 1}. ${g.label}  (${g.entries.length} entr${g.entries.length === 1 ? "y" : "ies"})`,
      50,
      y,
    );
    y += 13;
  });
  y += 10;

  for (const group of groups) {
    y = ensureSpace(doc, y, 36);
    doc.setFillColor(241, 245, 249);
    doc.setDrawColor(...LIGHT);
    doc.roundedRect(40, y, pageW - 80, 28, 4, 4, "FD");
    doc.setFont("helvetica", "bold");
    doc.setFontSize(10);
    doc.setTextColor(...INK);
    doc.text(`CATEGORY: ${group.label.toUpperCase()}`, 50, y + 12);
    doc.setFont("helvetica", "normal");
    doc.setFontSize(8);
    doc.setTextColor(...GRAY);
    const note = isAiCategory(group.category)
      ? `${group.entries.length} entries · AI interactions (not scored on graphs)`
      : `${group.entries.length} entries`;
    doc.text(note, 50, y + 22);
    y += 38;

    const chronological = [...group.entries].sort((a, b) => a.timestamp.localeCompare(b.timestamp));
    for (const entry of chronological) {
      y = drawLogEntry(doc, entry, y);
    }
    y += 6;
  }

  y = ensureSpace(doc, y, 24);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(9);
  doc.setTextColor(...GRAY);
  doc.text("— End of CIVICAI activity archive —", 40, y);
  return y + 16;
}

function drawFooter(doc: jsPDF): void {
  const pages = doc.getNumberOfPages();
  const pageW = doc.internal.pageSize.getWidth();
  const pageH = doc.internal.pageSize.getHeight();
  for (let i = 1; i <= pages; i++) {
    doc.setPage(i);
    doc.setFontSize(8);
    doc.setTextColor(...GRAY);
    doc.text("CIVICAI · Student progress report · Confidential educational record", 40, pageH - 20);
    doc.text(`Page ${i} of ${pages}`, pageW - 40, pageH - 20, { align: "right" });
  }
}

/** Download a multi-page PDF: overview, Youth Portfolio (same as Portfolio page), badges, graphs, archive. */
export function downloadProgressReportPdf(meta: ProgressReportMeta): void {
  const entries = getActivityLog(meta.userId);
  const series = getGradedAssignmentSeries(entries);
  const portfolioItems = buildAutoPortfolio(meta.userId);

  const doc = new jsPDF({ unit: "pt", format: "letter" });
  let y = drawHeader(doc, meta, 0);
  y = drawSummary(doc, y, series.length, entries.length, meta.userId);

  // Same Youth Portfolio content as /portfolio Export PDF (pins + custom sections included)
  y = drawYouthPortfolioSections(doc, y, portfolioItems, {
    bannerTitle: "Youth Portfolio (synced with Portfolio page)",
  });

  y = drawKnowledgeBadges(doc, y, meta.userId);

  y = ensureSpace(doc, y, 40);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(12);
  doc.setTextColor(...INK);
  doc.text("Score progress by assignment", 40, y);
  y += 12;
  doc.setFont("helvetica", "normal");
  doc.setFontSize(8);
  doc.setTextColor(...GRAY);
  doc.text(
    "Each graph is one graded assignment. Lines show correct answers when you retake it — same as My Activity Log.",
    40,
    y,
  );
  y += 16;

  if (!series.length) {
    y = ensureSpace(doc, y, 40);
    doc.setTextColor(...INK);
    doc.setFontSize(10);
    doc.text(
      "No graded quiz, matching, or game scores yet. Complete a curriculum quiz or Civic Quest level to build graphs.",
      40,
      y,
    );
    y += 20;
  } else {
    for (const s of series) {
      y = drawSeriesChart(doc, s, y);
    }
    y = drawScoreTable(doc, series, y + 4);
  }

  if (y > 120) {
    doc.addPage();
    y = 48;
  }
  drawFullActivityArchive(doc, entries, y);

  drawFooter(doc);

  const safeName = (meta.studentName || "student")
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "")
    .slice(0, 40);
  const date = new Date().toISOString().slice(0, 10);
  doc.save(`civicai-progress-report-${safeName || "student"}-${date}.pdf`);
}
