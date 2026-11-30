import { useMemo } from "react";
import { ExternalLink, ShieldCheck } from "lucide-react";
import {
  extractGovEduUrls,
  scoreSourceConfidence,
  type ExtractedSource,
} from "@/lib/verifiedSources";

export interface VerifiedSourceBadgesProps {
  text?: string;
  sources?: { url: string; title: string; domain?: string }[];
  compact?: boolean;
}

function toExtracted(s: { url: string; title: string; domain?: string }): ExtractedSource {
  let domain = s.domain;
  if (!domain) {
    try {
      domain = new URL(s.url).hostname.replace(/^www\./, "");
    } catch {
      domain = "source";
    }
  }
  return { url: s.url, domain, label: s.title || domain };
}

function preferGovEdu(a: ExtractedSource, b: ExtractedSource): number {
  const rank = (d: string) => (d.endsWith(".gov") ? 0 : d.endsWith(".edu") ? 1 : 2);
  return rank(a.domain) - rank(b.domain);
}

export default function VerifiedSourceBadges({
  text,
  sources,
  compact = false,
}: VerifiedSourceBadgesProps) {
  const chips = useMemo(() => {
    const fromProps = (sources || []).map(toExtracted);
    const fromText = text ? extractGovEduUrls(text) : [];
    const seen = new Set<string>();
    const merged: ExtractedSource[] = [];
    for (const s of [...fromProps, ...fromText].sort(preferGovEdu)) {
      const key = s.url.toLowerCase();
      if (seen.has(key)) continue;
      seen.add(key);
      merged.push(s);
    }
    return merged;
  }, [text, sources]);

  const confidence = useMemo(() => scoreSourceConfidence(chips), [chips]);

  if (chips.length === 0 && confidence.level === "none") {
    return (
      <div
        className={`inline-flex items-center gap-1.5 text-muted-foreground ${
          compact ? "text-[10px]" : "text-xs"
        }`}
      >
        <ShieldCheck size={compact ? 12 : 14} className="opacity-60" />
        <span>No verified .gov / .edu sources yet</span>
      </div>
    );
  }

  const levelColor =
    confidence.level === "high"
      ? "bg-emerald-100 text-emerald-800 border-emerald-200"
      : confidence.level === "medium"
        ? "bg-amber-100 text-amber-900 border-amber-200"
        : confidence.level === "low"
          ? "bg-orange-100 text-orange-900 border-orange-200"
          : "bg-gray-100 text-gray-600 border-gray-200";

  return (
    <div className={compact ? "space-y-1" : "space-y-2"}>
      <span
        className={`inline-flex items-center gap-1 rounded-full border px-2 py-0.5 font-medium ${levelColor} ${
          compact ? "text-[10px]" : "text-xs"
        }`}
      >
        <ShieldCheck size={compact ? 11 : 13} />
        {confidence.label}
        {typeof confidence.pct === "number" ? ` · ${confidence.pct}%` : ""}
      </span>
      {chips.length > 0 && (
        <div className="flex flex-wrap gap-1.5">
          {chips.map((s) => (
            <a
              key={s.url}
              href={s.url}
              target="_blank"
              rel="noopener noreferrer"
              className={`inline-flex items-center gap-1 rounded-full bg-primary/10 text-primary hover:bg-primary/20 transition-colors px-2 py-0.5 ${
                compact ? "text-[10px]" : "text-xs"
              }`}
              title={s.url}
            >
              <ExternalLink size={compact ? 10 : 12} />
              <span className="max-w-[160px] truncate">{s.label || s.domain}</span>
              <span className="opacity-70">({s.domain})</span>
            </a>
          ))}
        </div>
      )}
    </div>
  );
}
