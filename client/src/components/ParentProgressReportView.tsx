import { useMemo, useState } from "react";
import {
  Award,
  BookOpen,
  Bot,
  ChevronDown,
  ChevronUp,
  FileText,
  Star,
  TrendingUp,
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
import {
  categoryLabel,
  isAiCategory,
  resolveGrade,
  type ParentReportSnapshot,
} from "@/lib/parentReportSnapshot";
import { cn } from "@/lib/utils";

type FilterId = "all" | "ai-interactions" | string;

/**
 * In-app scrollable progress report for parents — mirrors Settings PDF content.
 */
export default function ParentProgressReportView({
  report,
}: {
  report: ParentReportSnapshot;
}) {
  const [activeFilter, setActiveFilter] = useState<FilterId>("all");
  const [expandedId, setExpandedId] = useState<string | null>(null);

  const entries = report.activities || [];
  const aiCount = useMemo(
    () => entries.filter((e) => isAiCategory(e.category)).length,
    [entries],
  );

  const nonAiCategories = useMemo(() => {
    const map = new Map<string, number>();
    for (const e of entries) {
      if (isAiCategory(e.category)) continue;
      const c = (e.category || "other").toLowerCase();
      map.set(c, (map.get(c) || 0) + 1);
    }
    return Array.from(map.entries()).map(([category, count]) => ({ category, count }));
  }, [entries]);

  const filteredEntries = useMemo(() => {
    if (activeFilter === "all") return entries;
    if (activeFilter === "ai-interactions") {
      return entries.filter((e) => isAiCategory(e.category));
    }
    return entries.filter((e) => (e.category || "other").toLowerCase() === activeFilter);
  }, [entries, activeFilter]);

  const showGraphs =
    activeFilter !== "ai-interactions" &&
    (activeFilter === "all" ||
      activeFilter === "curriculum" ||
      activeFilter === "mega-level" ||
      activeFilter === "game");

  const gradedSeries = useMemo(() => {
    if (!showGraphs) return [];
    if (activeFilter === "all") return report.gradedSeries.slice(0, 8);
    return report.gradedSeries
      .filter((s) => s.category?.toLowerCase() === activeFilter)
      .slice(0, 8);
  }, [report.gradedSeries, showGraphs, activeFilter]);

  const o = report.overview;

  return (
    <div className="space-y-4">
      {/* Header card */}
      <div className="civic-card space-y-2 border border-primary/20 bg-primary/5">
        <p className="text-xs text-muted-foreground">CIVICAI progress report · read-only</p>
        <h2 className="text-lg font-bold">{report.studentName}</h2>
        <p className="text-xs text-muted-foreground">
          {report.gradeLabelText}
          {report.email ? ` · ${report.email}` : ""}
          {report.locationLabel ? ` · ${report.locationLabel}` : ""}
        </p>
        <p className="text-[11px] text-muted-foreground">
          Snapshot from {new Date(report.generatedAt).toLocaleString()}
        </p>
      </div>

      {/* Overview stats */}
      <div className="grid grid-cols-2 gap-2">
        <Stat
          icon={<BookOpen size={14} />}
          label="Curriculum"
          value={`${o.curriculumPercent}%`}
          sub={`${o.lessonsDone}/${o.lessonsTotal} lessons`}
        />
        <Stat
          icon={<Star size={14} />}
          label="Civic Quest"
          value={`${o.megaLevelsDone}`}
          sub={`${o.megaStars}/${o.megaStarsMax} stars · ${o.megaLevelsTotal} levels`}
        />
        <Stat
          icon={<FileText size={14} />}
          label="Activity log"
          value={`${o.activityCount}`}
          sub="saved items in this share"
        />
        <Stat
          icon={<Award size={14} />}
          label="Credentials"
          value={`${o.credentialCount}`}
          sub={`${o.journalCount} journal entries`}
        />
      </div>

      {o.gameBadges.length > 0 && (
        <div className="civic-card space-y-2">
          <p className="text-sm font-semibold">Game badges unlocked</p>
          <div className="flex flex-wrap gap-1.5">
            {o.gameBadges.map((b) => (
              <span
                key={b}
                className="text-[10px] bg-amber-100 text-amber-900 px-2 py-0.5 rounded-full"
              >
                {b}
              </span>
            ))}
          </div>
        </div>
      )}

      {/* Category breakdown */}
      {report.categoryCounts.length > 0 && (
        <div className="civic-card space-y-2">
          <p className="text-sm font-semibold">Activity by category</p>
          <div className="space-y-1.5">
            {report.categoryCounts.map((c) => (
              <div key={c.category} className="flex items-center gap-2 text-xs">
                <span className="flex-1 truncate">{c.label}</span>
                <span className="text-muted-foreground">{c.count}</span>
                <div className="w-24 h-1.5 rounded-full bg-muted overflow-hidden">
                  <div
                    className="h-full bg-primary rounded-full"
                    style={{
                      width: `${Math.min(
                        100,
                        (c.count / Math.max(1, o.activityCount)) * 100,
                      )}%`,
                    }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Graphs */}
      {showGraphs && gradedSeries.length > 0 && (
        <div className="civic-card space-y-4">
          <p className="text-sm font-semibold flex items-center gap-1.5">
            <TrendingUp size={14} /> Graded score progress
          </p>
          <p className="text-[11px] text-muted-foreground -mt-2">
            Same graphs as the Settings progress report PDF — correct answers over time.
          </p>
          {gradedSeries.map((series) => (
            <div key={series.key} className="space-y-1">
              <p className="text-xs font-medium">{series.label}</p>
              <div className="h-40 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={series.points}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                    <XAxis dataKey="label" tick={{ fontSize: 9 }} interval="preserveStartEnd" />
                    <YAxis
                      domain={[0, 100]}
                      tick={{ fontSize: 9 }}
                      width={28}
                      label={{ value: "%", position: "insideTopLeft", fontSize: 9 }}
                    />
                    <Tooltip
                      formatter={(v: number) => [`${v}%`, "Score"]}
                      labelFormatter={(_, payload) =>
                        payload?.[0]?.payload?.date
                          ? new Date(payload[0].payload.timestamp || payload[0].payload.date).toLocaleString()
                          : ""
                      }
                    />
                    <Legend wrapperStyle={{ fontSize: 10 }} />
                    <Line
                      type="monotone"
                      dataKey="percent"
                      name="Score %"
                      stroke="#7c3aed"
                      strokeWidth={2}
                      dot={{ r: 3 }}
                    />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Credentials */}
      {report.credentials.length > 0 && (
        <div className="civic-card space-y-2">
          <p className="text-sm font-semibold">Skills &amp; credentials</p>
          {report.credentials.map((c) => (
            <div key={c.id} className="rounded-lg border p-2 space-y-0.5">
              <p className="text-sm font-medium flex items-center gap-2">
                {c.image ? (
                  <img src={c.image} alt="" className="w-8 h-9 object-contain" />
                ) : null}
                <span>
                  {c.name}
                  {c.aiVerified || c.teacherVerified ? (
                    <span className="ml-2 text-[10px] text-emerald-700">AI verified</span>
                  ) : null}
                </span>
              </p>
              {c.earnedAt && (
                <p className="text-[10px] text-muted-foreground">
                  {new Date(c.earnedAt).toLocaleString()}
                </p>
              )}
              {c.evidence && (
                <p className="text-xs text-muted-foreground">{c.evidence}</p>
              )}
            </div>
          ))}
        </div>
      )}

      {/* Journal */}
      {report.journalEntries.length > 0 && (
        <div className="civic-card space-y-2">
          <p className="text-sm font-semibold">Journal archive</p>
          {report.journalEntries.map((j) => (
            <div key={j.id} className="rounded-lg border p-2 space-y-1">
              <p className="text-xs font-medium">{j.prompt}</p>
              <p className="text-[10px] text-muted-foreground">
                {new Date(j.createdAt).toLocaleString()}
                {j.mood ? ` · ${j.mood}` : ""}
              </p>
              <p className="text-xs whitespace-pre-wrap">{j.content}</p>
            </div>
          ))}
        </div>
      )}

      {/* Portfolio */}
      {report.portfolio.length > 0 && (
        <div className="civic-card space-y-2">
          <p className="text-sm font-semibold">Portfolio highlights</p>
          {report.portfolio.map((p) => (
            <div key={p.id} className="rounded-lg border p-2 space-y-0.5">
              <p className="text-sm font-medium">
                {p.pinned ? "📌 " : ""}
                {p.title}
              </p>
              <p className="text-[10px] text-muted-foreground capitalize">{p.kind}</p>
              <p className="text-xs text-muted-foreground">{p.summary}</p>
            </div>
          ))}
        </div>
      )}

      {/* Full activity archive */}
      <div className="civic-card space-y-3">
        <p className="text-sm font-semibold flex items-center gap-1.5">
          <FileText size={14} /> Full activity archive
        </p>
        <p className="text-[11px] text-muted-foreground -mt-1">
          Same dated log that appears in the progress report PDF — scroll and expand any item.
        </p>

        <div className="flex gap-2 overflow-x-auto pb-1">
          <FilterChip
            active={activeFilter === "all"}
            onClick={() => setActiveFilter("all")}
            label={`All (${entries.length})`}
          />
          {aiCount > 0 && (
            <FilterChip
              active={activeFilter === "ai-interactions"}
              onClick={() => setActiveFilter("ai-interactions")}
              label={`AI (${aiCount})`}
              icon={<Bot size={11} />}
            />
          )}
          {nonAiCategories.map((g) => (
            <FilterChip
              key={g.category}
              active={activeFilter === g.category}
              onClick={() => setActiveFilter(g.category)}
              label={`${categoryLabel(g.category)} (${g.count})`}
            />
          ))}
        </div>

        {filteredEntries.length === 0 ? (
          <p className="text-sm text-muted-foreground text-center py-6">
            No activity in this filter for the shared snapshot.
          </p>
        ) : (
          <div className="space-y-2">
            {filteredEntries.map((entry) => {
              const open = expandedId === entry.id;
              const grade = resolveGrade(entry);
              return (
                <div key={entry.id} className="rounded-xl border overflow-hidden">
                  <button
                    type="button"
                    className="w-full text-left px-3 py-2 flex items-start gap-2 hover:bg-muted/40"
                    onClick={() => setExpandedId(open ? null : entry.id)}
                  >
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium truncate">{entry.title}</p>
                      <p className="text-[10px] text-muted-foreground">
                        {new Date(entry.timestamp).toLocaleString()} ·{" "}
                        {categoryLabel(entry.category)}
                        {grade
                          ? ` · ${grade.correct}/${grade.total} correct`
                          : ""}
                      </p>
                    </div>
                    {open ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
                  </button>
                  {open && (
                    <pre className="px-3 pb-3 text-[11px] whitespace-pre-wrap font-sans text-muted-foreground border-t bg-muted/20 pt-2 max-h-64 overflow-y-auto">
                      {entry.detail || "(no detail saved)"}
                    </pre>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}

function Stat({
  icon,
  label,
  value,
  sub,
}: {
  icon: React.ReactNode;
  label: string;
  value: string;
  sub: string;
}) {
  return (
    <div className="civic-card p-3 space-y-0.5">
      <p className="text-[10px] text-muted-foreground flex items-center gap-1">
        {icon} {label}
      </p>
      <p className="text-lg font-bold leading-none">{value}</p>
      <p className="text-[10px] text-muted-foreground">{sub}</p>
    </div>
  );
}

function FilterChip({
  active,
  onClick,
  label,
  icon,
}: {
  active: boolean;
  onClick: () => void;
  label: string;
  icon?: React.ReactNode;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={cn(
        "px-3 py-1 rounded-full text-xs font-medium whitespace-nowrap shrink-0 inline-flex items-center gap-1",
        active ? "bg-primary text-white" : "bg-muted text-muted-foreground",
      )}
    >
      {icon}
      {label}
    </button>
  );
}
