import { useMemo } from "react";
import { useLocation } from "wouter";
import { ArrowLeft, ShieldCheck, ExternalLink, BookOpen } from "lucide-react";
import { Button } from "@/components/ui/button";
import VerifiedSourceBadges from "@/components/VerifiedSourceBadges";
import CivicAcademyThinkDeeper from "@/components/CivicAcademyThinkDeeper";
import {
  KNOWN_CIVIC_SOURCES,
  SOURCE_CATEGORY_ORDER,
  sourcesByCategory,
  VERIFIED_CIVIC_SOURCES,
} from "@/lib/verifiedSources";

const SAMPLE =
  "Students keep First Amendment rights at school (Tinker). See https://www.uscourts.gov/about-federal-courts/educational-resources/supreme-court-landmarks and the Bill of Rights at https://www.archives.gov/founding-docs/bill-of-rights-transcript.";

export default function VerifiedSourcesHub() {
  const [, navigate] = useLocation();
  const byCategory = useMemo(() => sourcesByCategory(), []);

  return (
    <div className="pb-20">
      <div className="civic-gradient-primary text-white p-4">
        <div className="flex items-center gap-2 mb-1">
          <Button
            size="icon"
            variant="ghost"
            className="text-white hover:bg-white/20 -ml-1"
            onClick={() => navigate("/")}
          >
            <ArrowLeft size={20} />
          </Button>
          <ShieldCheck size={24} />
          <h1 className="text-xl font-bold">Verified Source Badges</h1>
        </div>
        <p className="text-sm opacity-90 pl-10">
          AI answers show .gov / .edu citations students can tap
        </p>
      </div>

      <div className="p-4 space-y-4">
        <div className="civic-card space-y-2">
          <p className="text-sm font-semibold">How it works</p>
          <p className="text-xs text-muted-foreground leading-relaxed">
            Whenever CIVICAI answers (Judging Simulation, AI tools, chat), a confidence + sources
            strip appears. The AI is instructed to cite these official documents in most replies —
            National Archives transcripts, U.S. Courts landmarks, Vote.gov, Youth.gov, Congress.gov,
            USA.gov, California .gov pages, and more. Tap any link below to open the official page.
          </p>
          <p className="text-[11px] text-primary font-medium">
            {VERIFIED_CIVIC_SOURCES.length} verified sources in the CIVICAI corpus
          </p>
        </div>

        <div className="civic-card space-y-3">
          <p className="text-sm font-semibold">Live demo strip</p>
          <p className="text-xs whitespace-pre-wrap border rounded-xl p-3 bg-muted/30">{SAMPLE}</p>
          <VerifiedSourceBadges text={SAMPLE} />
        </div>

        <div className="civic-card space-y-3">
          <p className="text-sm font-semibold flex items-center gap-1.5">
            <BookOpen size={16} className="text-primary" />
            All sources the AI uses
          </p>
          <p className="text-[11px] text-muted-foreground">
            Full list of documents and portals CIVICAI prefers when answering. Use them for
            research, citations, and fact-checks.
          </p>

          {SOURCE_CATEGORY_ORDER.map((category) => {
            const items = byCategory[category] || [];
            if (!items.length) return null;
            return (
              <div key={category} className="space-y-2 pt-1">
                <p className="text-xs font-semibold text-foreground border-b pb-1">{category}</p>
                <ul className="space-y-1.5">
                  {items.map((s) => (
                    <li key={s.id}>
                      <a
                        href={s.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-xs text-primary inline-flex items-start gap-1.5 hover:underline leading-snug"
                      >
                        <ExternalLink size={12} className="mt-0.5 shrink-0" />
                        <span>
                          {s.title}
                          <span className="block text-[10px] text-muted-foreground font-normal break-all">
                            {s.url}
                          </span>
                        </span>
                      </a>
                    </li>
                  ))}
                </ul>
              </div>
            );
          })}
        </div>

        <div className="civic-card space-y-2">
          <p className="text-sm font-semibold">Quick starting points</p>
          <ul className="space-y-2">
            {KNOWN_CIVIC_SOURCES.slice(0, 8).map((s) => (
              <li key={s.url}>
                <a
                  href={s.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-xs text-primary inline-flex items-center gap-1 hover:underline"
                >
                  <ExternalLink size={12} /> {s.title}
                </a>
              </li>
            ))}
          </ul>
        </div>

        <div className="grid grid-cols-2 gap-2">
          <Button variant="outline" onClick={() => navigate("/ai-judging")}>
            Open Judging
          </Button>
          <Button variant="outline" onClick={() => navigate("/ai")}>
            Open AI Chat
          </Button>
        </div>

        <CivicAcademyThinkDeeper
          topic="verified civic sources and citations"
          slideContent="Verified Source Badges — .gov and .edu citations students can tap in AI answers."
          activityType="verified sources"
          toolContext={`${VERIFIED_CIVIC_SOURCES.length} verified sources in the CIVICAI corpus.`}
        />
      </div>
    </div>
  );
}
