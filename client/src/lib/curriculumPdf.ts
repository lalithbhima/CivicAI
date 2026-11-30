/**
 * Full Civic Academy curriculum PDF — generated from live curriculumModules data
 * so every download reflects the current 28 modules, lessons, and activities.
 */

import { jsPDF } from "jspdf";
import { curriculumModules, type CurriculumLesson, type CurriculumModule } from "@/data/curriculumData";
import {
  enrichResumeLesson,
  RESUME_MODULE_DESCRIPTION,
  RESUME_MODULE_OBJECTIVES,
} from "@/data/resumeLessonContent";
import {
  TIME_MODULE_DESCRIPTION,
  TIME_MODULE_OBJECTIVES,
  enrichTimeLesson,
} from "@/data/timeLessonContent";
import {
  GOV_MODULE_DESCRIPTION,
  GOV_MODULE_OBJECTIVES,
  enrichGovLesson,
} from "@/data/govLessonContent";
import {
  RESEARCH_MODULE_DESCRIPTION,
  RESEARCH_MODULE_OBJECTIVES,
  enrichResearchLesson,
} from "@/data/researchLessonContent";
import { totalCurriculumLessons } from "@/lib/curriculumProgress";

const PURPLE: [number, number, number] = [124, 58, 237];
const GRAY: [number, number, number] = [100, 116, 139];
const LIGHT: [number, number, number] = [226, 232, 240];
const INK: [number, number, number] = [15, 23, 42];
const MARGIN = 40;

const MODULE_OBJECTIVES: Record<string, { description: string; objectives: string[] }> = {
  "resume-writing": { description: RESUME_MODULE_DESCRIPTION, objectives: RESUME_MODULE_OBJECTIVES },
  "time-management": { description: TIME_MODULE_DESCRIPTION, objectives: TIME_MODULE_OBJECTIVES },
  "government-levels": { description: GOV_MODULE_DESCRIPTION, objectives: GOV_MODULE_OBJECTIVES },
  "community-research": { description: RESEARCH_MODULE_DESCRIPTION, objectives: RESEARCH_MODULE_OBJECTIVES },
};

const ACTIVITY_LABELS: Record<string, string> = {
  quiz: "Multiple-choice quiz",
  ranking: "Ranking activity",
  matching: "Matching activity",
  reflection: "Reflection",
  builder: "Fill-in builder",
  schedule: "Schedule planner",
  "open-ended": "Open-ended response",
  info: "Reading & notes",
};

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
  fontSize = 10,
): number {
  doc.setFontSize(fontSize);
  const lines = doc.splitTextToSize(text, maxWidth) as string[];
  for (const line of lines) {
    y = ensureSpace(doc, y, lineH + 2);
    doc.text(line, x, y);
    y += lineH;
  }
  return y;
}

function sectionHeading(doc: jsPDF, text: string, y: number, maxWidth: number): number {
  y = ensureSpace(doc, y, 24);
  doc.setFillColor(...LIGHT);
  doc.rect(MARGIN - 4, y - 10, maxWidth + 8, 16, "F");
  doc.setFont("helvetica", "bold");
  doc.setFontSize(11);
  doc.setTextColor(...INK);
  doc.text(text, MARGIN, y);
  return y + 14;
}

function bodyText(doc: jsPDF, text: string, y: number, maxWidth: number): number {
  doc.setFont("helvetica", "normal");
  doc.setTextColor(...INK);
  return writeWrapped(doc, text, MARGIN, y, maxWidth, 11, 10);
}

function resolveLessonForExport(lesson: CurriculumLesson): CurriculumLesson {
  let merged = { ...lesson };
  if (merged.id.startsWith("resume-") || merged.id === "ai-resume-screening") {
    merged = enrichResumeLesson(merged);
  } else if (
    merged.id === "schedule-builder" ||
    merged.id === "time-strategies" ||
    merged.id === "burnout-pivot"
  ) {
    merged = enrichTimeLesson(merged);
  } else if (merged.id === "gov-quiz" || merged.id === "who-to-contact") {
    merged = enrichGovLesson(merged);
  } else if (merged.id === "source-ranking" || merged.id === "research-reflection") {
    merged = enrichResearchLesson(merged);
  }
  return merged;
}

function drawLesson(doc: jsPDF, lesson: CurriculumLesson, lessonNum: number, maxWidth: number, y: number): number {
  const resolved = resolveLessonForExport(lesson);
  y = ensureSpace(doc, y, 30);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(12);
  doc.setTextColor(...PURPLE);
  doc.text(`Lesson ${lessonNum}: ${resolved.title}`, MARGIN, y);
  y += 14;

  doc.setFont("helvetica", "italic");
  doc.setFontSize(9);
  doc.setTextColor(...GRAY);
  y = writeWrapped(
    doc,
    `Activity: ${ACTIVITY_LABELS[resolved.activityType] || resolved.activityType}`,
    MARGIN,
    y,
    maxWidth,
    10,
    9,
  );
  y += 2;

  if (resolved.objective) {
    y = sectionHeading(doc, "Objective", y, maxWidth);
    y = bodyText(doc, resolved.objective, y, maxWidth);
    y += 4;
  }

  if (resolved.content?.trim()) {
    y = sectionHeading(doc, "Lesson content", y, maxWidth);
    y = bodyText(doc, resolved.content.trim(), y, maxWidth);
    y += 4;
  }

  if (resolved.quizQuestions?.length) {
    y = sectionHeading(doc, "Quiz questions", y, maxWidth);
    resolved.quizQuestions.forEach((q, qi) => {
      y = ensureSpace(doc, y, 40);
      doc.setFont("helvetica", "bold");
      doc.setFontSize(10);
      doc.setTextColor(...INK);
      y = writeWrapped(doc, `${qi + 1}. ${q.question}`, MARGIN, y, maxWidth, 11, 10);
      q.options.forEach((opt, oi) => {
        const letter = String.fromCharCode(65 + oi);
        const marker = oi === q.correctIndex ? `${letter}. ${opt} (correct)` : `${letter}. ${opt}`;
        doc.setFont("helvetica", oi === q.correctIndex ? "bold" : "normal");
        y = writeWrapped(doc, marker, MARGIN + 8, y, maxWidth - 8, 10, 9);
      });
      doc.setFont("helvetica", "normal");
      y = writeWrapped(doc, `Explanation: ${q.explanation}`, MARGIN + 8, y, maxWidth - 8, 10, 9);
      if (q.discussNote) {
        y = writeWrapped(doc, `Discuss: ${q.discussNote}`, MARGIN + 8, y, maxWidth - 8, 10, 9);
      }
      y += 4;
    });
  }

  if (resolved.rankingItems?.length) {
    y = sectionHeading(doc, "Ranking items (rank for your chosen role)", y, maxWidth);
    resolved.rankingItems.forEach((item, ri) => {
      y = writeWrapped(
        doc,
        `${ri + 1}. ${item.label}\n   ${item.description}`,
        MARGIN,
        y,
        maxWidth,
        11,
        9,
      );
      y += 2;
    });
    y += 2;
  }

  if (resolved.matchingPairs?.length) {
    y = sectionHeading(doc, "Matching pairs", y, maxWidth);
    resolved.matchingPairs.forEach((pair, mi) => {
      y = writeWrapped(
        doc,
        `${mi + 1}. Everyday: ${pair.simple}  →  Formal: ${pair.formal}`,
        MARGIN,
        y,
        maxWidth,
        10,
        9,
      );
    });
    y += 2;
  }

  if (resolved.reflectionPrompts?.length) {
    y = sectionHeading(doc, "Reflection prompts", y, maxWidth);
    resolved.reflectionPrompts.forEach((prompt, pi) => {
      y = writeWrapped(doc, `${pi + 1}. ${prompt}`, MARGIN, y, maxWidth, 10, 9);
    });
    y += 2;
  }

  if (resolved.builderFields?.length) {
    y = sectionHeading(doc, "Fill-in fields", y, maxWidth);
    resolved.builderFields.forEach((field) => {
      y = writeWrapped(
        doc,
        `${field.label}\n   ${field.placeholder}`,
        MARGIN,
        y,
        maxWidth,
        10,
        9,
      );
      y += 2;
    });
  }

  if (resolved.scheduleBlocks?.length) {
    y = sectionHeading(doc, "Schedule blocks", y, maxWidth);
    resolved.scheduleBlocks.forEach((block, bi) => {
      y = writeWrapped(doc, `${bi + 1}. ${block}`, MARGIN, y, maxWidth, 10, 9);
    });
    y += 2;
  }

  return y + 8;
}

function drawModule(
  doc: jsPDF,
  mod: CurriculumModule,
  moduleNum: number,
  maxWidth: number,
  y: number,
): number {
  doc.addPage();
  y = 48;

  doc.setFillColor(...PURPLE);
  doc.rect(0, 0, doc.internal.pageSize.getWidth(), 32, "F");
  doc.setTextColor(255, 255, 255);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(14);
  doc.text(`Module ${moduleNum}: ${mod.title}`, MARGIN, 22);
  doc.setFontSize(9);
  doc.text(`${mod.category} · ${mod.source}`, doc.internal.pageSize.getWidth() - MARGIN, 22, {
    align: "right",
  });

  y = 52;
  doc.setTextColor(...INK);
  y = bodyText(doc, mod.description, y, maxWidth);
  y += 6;

  const extra = MODULE_OBJECTIVES[mod.id];
  if (extra?.objectives.length) {
    y = sectionHeading(doc, "Module objectives", y, maxWidth);
    extra.objectives.forEach((obj, i) => {
      y = writeWrapped(doc, `${i + 1}. ${obj}`, MARGIN, y, maxWidth, 10, 9);
    });
    y += 4;
  }

  y = sectionHeading(doc, `Lessons (${mod.lessons.length})`, y, maxWidth);

  mod.lessons.forEach((lesson, li) => {
    y = drawLesson(doc, lesson, li + 1, maxWidth, y);
  });

  return y;
}

export interface CurriculumExportMeta {
  savedAt: string;
  moduleCount: number;
  lessonCount: number;
  filename: string;
}

export function getCurriculumExportStats() {
  return {
    moduleCount: curriculumModules.length,
    lessonCount: totalCurriculumLessons(),
  };
}

export function buildCurriculumPdfDoc(): jsPDF {
  const doc = new jsPDF({ unit: "pt", format: "letter" });
  const pageW = doc.internal.pageSize.getWidth();
  const maxWidth = pageW - MARGIN * 2;
  const stats = getCurriculumExportStats();
  const generated = new Date().toLocaleString("en-US", { dateStyle: "long", timeStyle: "short" });

  doc.setFillColor(...PURPLE);
  doc.rect(0, 0, pageW, 120, "F");
  doc.setTextColor(255, 255, 255);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(22);
  doc.text("CIVICAI Civic Academy", MARGIN, 52);
  doc.setFontSize(14);
  doc.text("Complete Curriculum — Offline Pack", MARGIN, 76);
  doc.setFont("helvetica", "normal");
  doc.setFontSize(10);
  doc.text(`Generated ${generated}`, MARGIN, 98);

  let y = 140;
  doc.setTextColor(...INK);
  y = bodyText(
    doc,
    `This PDF contains the full ${stats.moduleCount}-module Civic Academy curriculum: every lesson, quiz question, ranking activity, matching set, reflection prompt, builder field, and schedule block currently in CIVICAI. Download again anytime the curriculum is updated on the app.`,
    y,
    maxWidth,
  );
  y += 12;
  y = bodyText(
    doc,
    `Modules: ${stats.moduleCount} · Lessons: ${stats.lessonCount} · Pro Youth and Families`,
    y,
    maxWidth,
  );
  y += 16;
  y = sectionHeading(doc, "Table of contents", y, maxWidth);
  curriculumModules.forEach((mod, i) => {
    y = writeWrapped(
      doc,
      `${i + 1}. ${mod.title} (${mod.lessons.length} lessons) — ${mod.category}`,
      MARGIN,
      y,
      maxWidth,
      11,
      10,
    );
  });

  curriculumModules.forEach((mod, i) => {
    drawModule(doc, mod, i + 1, maxWidth, y);
  });

  const totalPages = doc.getNumberOfPages();
  for (let p = 1; p <= totalPages; p++) {
    doc.setPage(p);
    doc.setFont("helvetica", "normal");
    doc.setFontSize(8);
    doc.setTextColor(...GRAY);
    doc.text(`CIVICAI Curriculum · Page ${p} of ${totalPages}`, pageW / 2, doc.internal.pageSize.getHeight() - 24, {
      align: "center",
    });
  }

  return doc;
}

export function downloadCurriculumPdf(): CurriculumExportMeta {
  const doc = buildCurriculumPdfDoc();
  const date = new Date().toISOString().slice(0, 10);
  const filename = `civicai-curriculum-${date}.pdf`;
  doc.save(filename);
  return {
    savedAt: new Date().toISOString(),
    ...getCurriculumExportStats(),
    filename,
  };
}
