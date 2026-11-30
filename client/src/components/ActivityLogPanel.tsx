import { useMemo, useState, useEffect } from "react";
import {
  FileText,
  Download,
  Trash2,
  ChevronDown,
  ChevronUp,
  TrendingUp,
  Bot,
} from "lucide-react";
import {
  ResponsiveContainer,
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
} from "recharts";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  getActivityLog,
  exportActivityLogAsTxt,
  downloadActivityLogTxt,
  clearActivityLog,
  formatLogEntryAsTxt,
  groupActivityByCategory,
  getGradedAssignmentSeries,
  categoryLabel,
  isAiCategory,
  resolveGrade,
  AI_CATEGORIES,
  type ActivityLogEntry,
} from "@/lib/activityLog";
import { useAuth } from "@/contexts/AuthContext";
import { useUser } from "@/contexts/UserContext";
import { useLocationContext } from "@/contexts/LocationContext";
import { gradeLabel } from "@/lib/userProfile";
import { downloadProgressReportPdf } from "@/lib/progressReportPdf";
import { cn } from "@/lib/utils";
import { useToast } from "@/hooks/use-toast";

type FilterId = "all" | "ai-interactions" | string;

export default function ActivityLogPanel() {
  const { firebaseUser, profile } = useAuth();
  const { user } = useUser();
  const { locationLabel } = useLocationContext();
  const { toast } = useToast();
  const userId = firebaseUser?.uid;
  const [entries, setEntries] = useState<ActivityLogEntry[]>([]);
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [activeFilter, setActiveFilter] = useState<FilterId>("all");
  const [pdfBusy, setPdfBusy] = useState(false);

  const refresh = () => setEntries(getActivityLog(userId));

  useEffect(() => {
    refresh();
    const onStorage = () => refresh();
    window.addEventListener("storage", onStorage);
    const interval = setInterval(refresh, 3000);
    return () => {
      window.removeEventListener("storage", onStorage);
      clearInterval(interval);
    };
  }, [userId]);

  const groups = useMemo(() => groupActivityByCategory(entries), [entries]);

  const aiCount = useMemo(
    () => entries.filter((e) => isAiCategory(e.category)).length,
    [entries],
  );

  const nonAiGroups = useMemo(
    () => groups.filter((g) => !AI_CATEGORIES.has(g.category)),
    [groups],
  );

  const filteredEntries = useMemo(() => {
    if (activeFilter === "all") return entries;
    if (activeFilter === "ai-interactions") {
      return entries.filter((e) => isAiCategory(e.category));
    }
    return entries.filter(
      (e) => (e.category || "other").toLowerCase() === activeFilter,
    );
  }, [entries, activeFilter]);

  const showGraphs =
    activeFilter !== "ai-interactions" &&
    (activeFilter === "all" ||
      activeFilter === "curriculum" ||
      activeFilter === "mega-level" ||
      activeFilter === "games");

  const gradedSeries = useMemo(() => {
    if (!showGraphs) return [];
    const cat =
      activeFilter === "all" || activeFilter === "ai-interactions"
        ? null
        : activeFilter;
    return getGradedAssignmentSeries(entries, cat).slice(0, 8);
  }, [entries, activeFilter, showGraphs]);

  const exportMeta = useMemo(() => {
    const gradeLevel = profile?.gradeLevel || user?.gradeLevel || "";
    return {
      studentName:
        profile?.name?.trim() ||
        user?.name?.trim() ||
        firebaseUser?.displayName?.trim() ||
        "Student",
      gradeLevel,
      gradeLabel: gradeLevel ? gradeLabel(gradeLevel) : "Grade not set",
      email: firebaseUser?.email || undefined,
    };
  }, [profile?.name, profile?.gradeLevel, user?.name, user?.gradeLevel, firebaseUser?.displayName, firebaseUser?.email]);

  const previewTxt = useMemo(() => {
    const full = exportActivityLogAsTxt(userId, exportMeta);
    return full.length > 3500
      ? `${full.slice(0, 3500)}\n\n… (truncated preview — download for full file)`
      : full;
  }, [userId, entries, exportMeta]);

  return (
    <Card className="civic-card">
      <CardHeader className="pb-2">
        <CardTitle className="text-lg flex items-center gap-2">
          <FileText size={18} /> My Activity Log
        </CardTitle>
        <p className="text-xs text-muted-foreground">
          Category filters for everything you save. Progress graphs only track{" "}
          <strong>graded</strong> work (quizzes, matching, game levels) by correct
          answers over time — AI chats stay in the AI Interactions list only. Download a
          progress report PDF with your Youth Portfolio (pins & custom sections), scores, and
          activity — the same portfolio content as Export PDF on the Portfolio page.
        </p>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="flex flex-wrap gap-2">
          <Button
            size="sm"
            variant="default"
            disabled={pdfBusy}
            onClick={() => {
              setPdfBusy(true);
              try {
                const name =
                  profile?.name?.trim() ||
                  user?.name?.trim() ||
                  firebaseUser?.displayName?.trim() ||
                  "Student";
                const grade = profile?.gradeLevel || user?.gradeLevel || "";
                downloadProgressReportPdf({
                  studentName: name,
                  gradeLevel: grade,
                  email: firebaseUser?.email || undefined,
                  locationLabel: locationLabel || undefined,
                  userId,
                });
                toast({
                  title: "Progress report downloaded",
                  description: grade
                    ? `${name} · ${gradeLabel(grade)}`
                    : name,
                });
              } catch (err) {
                console.error(err);
                toast({
                  title: "Couldn’t create PDF",
                  description: "Try again in a moment.",
                });
              } finally {
                setPdfBusy(false);
              }
            }}
          >
            <Download size={14} className="mr-1" />
            {pdfBusy ? "Building PDF…" : "Download progress report"}
          </Button>
          <Button size="sm" variant="outline" onClick={() => downloadActivityLogTxt(userId, exportMeta)}>
            <Download size={14} className="mr-1" /> Download .txt
          </Button>
          <Button
            size="sm"
            variant="outline"
            onClick={() => {
              if (confirm("Clear all saved activity on this device?")) {
                clearActivityLog(userId);
                setActiveFilter("all");
                refresh();
              }
            }}
          >
            <Trash2 size={14} className="mr-1" /> Clear log
          </Button>
        </div>

        {entries.length === 0 ? (
          <p className="text-sm text-muted-foreground py-4 text-center">
            No activity yet. Complete curriculum quizzes, Civic Quest levels, journal entries, or AI
            tools — graded scores and AI chats are saved separately.
          </p>
        ) : (
          <>
            {/* Filters */}
            <div className="flex gap-2 overflow-x-auto pb-1">
              <button
                type="button"
                onClick={() => setActiveFilter("all")}
                className={cn(
                  "px-3 py-1 rounded-full text-xs font-medium whitespace-nowrap shrink-0",
                  activeFilter === "all"
                    ? "bg-primary text-white"
                    : "bg-muted text-muted-foreground",
                )}
              >
                All ({entries.length})
              </button>
              {aiCount > 0 && (
                <button
                  type="button"
                  onClick={() => setActiveFilter("ai-interactions")}
                  className={cn(
                    "px-3 py-1 rounded-full text-xs font-medium whitespace-nowrap shrink-0 inline-flex items-center gap-1",
                    activeFilter === "ai-interactions"
                      ? "bg-primary text-white"
                      : "bg-muted text-muted-foreground",
                  )}
                >
                  <Bot size={12} /> AI Interactions ({aiCount})
                </button>
              )}
              {nonAiGroups.map((g) => (
                <button
                  key={g.category}
                  type="button"
                  onClick={() => setActiveFilter(g.category)}
                  className={cn(
                    "px-3 py-1 rounded-full text-xs font-medium whitespace-nowrap shrink-0",
                    activeFilter === g.category
                      ? "bg-primary text-white"
                      : "bg-muted text-muted-foreground",
                  )}
                >
                  {g.label} ({g.entries.length})
                </button>
              ))}
            </div>

            {/* Graded score graphs — never for AI */}
            {showGraphs && gradedSeries.length > 0 && (
              <div className="space-y-3">
                <div className="flex items-center gap-2">
                  <TrendingUp size={16} className="text-primary" />
                  <p className="text-sm font-semibold">
                    Score progress by assignment
                    {activeFilter !== "all" ? ` · ${categoryLabel(activeFilter)}` : ""}
                  </p>
                </div>
                <p className="text-[11px] text-muted-foreground -mt-1">
                  Each graph is one graded assignment. Lines show correct answers (and %) when you
                  retake it — not how many times you opened it.
                </p>
                {gradedSeries.map((series) => {
                  const chartData = series.points.map((p, i) => ({
                    attempt: i + 1,
                    date: p.label,
                    fullDate: p.date,
                    correct: p.correct,
                    total: p.total,
                    percent: p.percent,
                    label: `${p.label}`,
                  }));
                  const maxY = Math.max(...series.points.map((p) => p.total), 1);
                  return (
                    <div
                      key={series.key}
                      className="rounded-xl border bg-muted/20 p-3 space-y-1"
                    >
                      <p className="text-xs font-semibold truncate">{series.label}</p>
                      <p className="text-[10px] text-muted-foreground">
                        {categoryLabel(series.category)} · {series.points.length} graded attempt
                        {series.points.length === 1 ? "" : "s"}
                        {series.points.length >= 2
                          ? ` · latest ${series.points[series.points.length - 1].correct}/${series.points[series.points.length - 1].total}`
                          : ` · ${series.points[0].correct}/${series.points[0].total} correct`}
                      </p>
                      {series.points.length === 1 ? (
                        <p className="text-[11px] text-muted-foreground py-4 text-center">
                          First score recorded on {series.points[0].date}:{" "}
                          <strong>
                            {series.points[0].correct}/{series.points[0].total}
                          </strong>{" "}
                          ({series.points[0].percent}%). Retake this assignment to see improvement
                          over time.
                        </p>
                      ) : (
                        <div className="h-40 w-full">
                          <ResponsiveContainer width="100%" height="100%">
                            <LineChart
                              data={chartData}
                              margin={{ top: 8, right: 8, left: -12, bottom: 0 }}
                            >
                              <CartesianGrid strokeDasharray="3 3" className="stroke-border" />
                              <XAxis dataKey="date" tick={{ fontSize: 10 }} />
                              <YAxis
                                allowDecimals={false}
                                domain={[0, maxY]}
                                tick={{ fontSize: 10 }}
                                width={28}
                              />
                              <Tooltip
                                contentStyle={{ fontSize: 12, borderRadius: 8 }}
                                formatter={(value: number, name: string) => {
                                  if (name === "correct") return [`${value} correct`, "Correct"];
                                  if (name === "percent") return [`${value}%`, "Percent"];
                                  return [value, name];
                                }}
                                labelFormatter={(_, payload) => {
                                  const row = payload?.[0]?.payload as {
                                    fullDate?: string;
                                    total?: number;
                                  };
                                  return row?.fullDate
                                    ? `${row.fullDate} · out of ${row.total}`
                                    : "";
                                }}
                              />
                              <Legend wrapperStyle={{ fontSize: 11 }} />
                              <Line
                                type="monotone"
                                dataKey="correct"
                                name="Correct answers"
                                stroke="hsl(262, 83%, 58%)"
                                strokeWidth={2}
                                dot={{ r: 3 }}
                              />
                            </LineChart>
                          </ResponsiveContainer>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            )}

            {activeFilter === "ai-interactions" && (
              <div className="rounded-xl border border-primary/20 bg-primary/5 px-3 py-2 text-[11px] text-muted-foreground flex gap-2 items-start">
                <Bot size={14} className="text-primary shrink-0 mt-0.5" />
                <span>
                  AI Interactions are saved and downloadable, but they are not graded — so there is no
                  correct/wrong progress graph here. Browse the list below.
                </span>
              </div>
            )}

            {showGraphs && gradedSeries.length === 0 && (
              <p className="text-xs text-muted-foreground text-center py-2">
                No graded quiz/matching/game scores in this filter yet. Check answers on a curriculum
                quiz or finish a Civic Quest level to start a score graph.
              </p>
            )}

            {/* Entry list */}
            <div className="space-y-2 max-h-96 overflow-y-auto">
              {filteredEntries.slice(0, 50).map((entry) => {
                const open = expandedId === entry.id;
                const grade = resolveGrade(entry);
                return (
                  <div key={entry.id} className="rounded-xl border bg-muted/30 overflow-hidden">
                    <button
                      type="button"
                      className="w-full flex items-center justify-between p-3 text-left hover:bg-muted/50"
                      onClick={() => setExpandedId(open ? null : entry.id)}
                    >
                      <div className="min-w-0 flex-1">
                        <p className="text-sm font-medium truncate">{entry.title}</p>
                        <p className="text-[10px] text-muted-foreground">
                          {categoryLabel(entry.category)}
                          {grade
                            ? ` · Score ${grade.correct}/${grade.total}`
                            : ""}{" "}
                          · {new Date(entry.timestamp).toLocaleString()}
                        </p>
                      </div>
                      {open ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
                    </button>
                    {open && (
                      <pre className="p-3 pt-0 text-[11px] whitespace-pre-wrap font-mono text-muted-foreground border-t max-h-48 overflow-y-auto">
                        {formatLogEntryAsTxt(entry)}
                      </pre>
                    )}
                  </div>
                );
              })}
              {filteredEntries.length > 50 && (
                <p className="text-xs text-center text-muted-foreground">
                  Showing latest 50 of {filteredEntries.length} — download .txt for full archive
                </p>
              )}
              {filteredEntries.length === 0 && (
                <p className="text-sm text-muted-foreground text-center py-4">
                  No entries in this filter yet.
                </p>
              )}
            </div>
          </>
        )}

        <details className="text-xs text-muted-foreground">
          <summary className="cursor-pointer font-medium">Preview category-separated .txt</summary>
          <pre className="mt-2 p-2 bg-gray-100 dark:bg-gray-900 rounded-lg max-h-48 overflow-y-auto whitespace-pre-wrap font-mono text-[10px]">
            {previewTxt}
          </pre>
        </details>
      </CardContent>
    </Card>
  );
}
