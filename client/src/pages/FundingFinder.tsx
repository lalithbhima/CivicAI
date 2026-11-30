import { useMemo, useState } from "react";
import {
  DollarSign,
  Search,
  ExternalLink,
  Loader2,
  MapPin,
  Target,
  FileText,
  Handshake,
  Lightbulb,
  Sparkles,
  Bell,
} from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { curatedYouthGrants, fundingCategories, sortGrantsForRegion } from "@/data/fundingData";
import {
  matchOpportunities,
  type OpportunityType,
} from "@/data/scholarshipMatcherData";
import CivicAcademyThinkDeeper from "@/components/CivicAcademyThinkDeeper";
import { useLocationContext } from "@/contexts/LocationContext";
import { useAuth } from "@/contexts/AuthContext";
import { Link } from "wouter";
import { addEvent } from "@/lib/civicCalendarStorage";

interface GrantResult {
  title: string;
  agency: string;
  description: string;
  url: string;
  source: string;
}

const PURPOSE_STEPS = [
  {
    icon: Lightbulb,
    title: "Start with a project idea",
    text: "Know what you’re funding — a club, housing build day, STEM night, or policy campaign.",
  },
  {
    icon: Search,
    title: "Browse curated + live grants",
    text: "Youth-ready listings first; search Grants.gov live when you need more options.",
  },
  {
    icon: Handshake,
    title: "Apply with a partner",
    text: "Most federal grants need a school or nonprofit. Use Connections to find one, then apply.",
  },
];

const INTEREST_CHIPS = [
  "civic",
  "leadership",
  "stem",
  "arts",
  "service",
  "policy",
  "first-gen",
  "community",
];

export default function FundingFinder() {
  const { location, locationLabel, requestLocationPrompt } = useLocationContext();
  const { firebaseUser, profile } = useAuth();
  const uid = firebaseUser?.uid;
  const [tab, setTab] = useState<"finder" | "matcher">("finder");
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("All");
  const [liveResults, setLiveResults] = useState<GrantResult[]>([]);
  const [searching, setSearching] = useState(false);
  const [searchError, setSearchError] = useState("");
  const [searchedOnce, setSearchedOnce] = useState(false);

  const [age, setAge] = useState("17");
  const [grade, setGrade] = useState(profile?.gradeLevel || "11");
  const [interests, setInterests] = useState<string[]>(["civic", "leadership"]);
  const [typeFilter, setTypeFilter] = useState<"all" | OpportunityType>("all");

  const regionSorted = useMemo(
    () => sortGrantsForRegion(curatedYouthGrants, location?.state),
    [location?.state],
  );

  const filtered = useMemo(() => {
    const q = search.toLowerCase().trim();
    return regionSorted.filter((g) => {
      const matchesSearch =
        !q ||
        g.title.toLowerCase().includes(q) ||
        g.description.toLowerCase().includes(q) ||
        g.agency.toLowerCase().includes(q) ||
        g.whyItMatters.toLowerCase().includes(q) ||
        g.tags.some((t) => t.toLowerCase().includes(q));
      const matchesCategory =
        category === "All" ||
        g.tags.some((t) => t.toLowerCase().includes(category.toLowerCase().split(" ")[0]));
      return matchesSearch && matchesCategory;
    });
  }, [regionSorted, search, category]);

  const matched = useMemo(() => {
    const ageNum = Number(age);
    const list = matchOpportunities({
      age: Number.isFinite(ageNum) ? ageNum : undefined,
      grade,
      interests,
      state: location?.state,
    });
    if (typeFilter === "all") return list;
    return list.filter((o) => o.type === typeFilter);
  }, [age, grade, interests, location?.state, typeFilter]);

  const searchLive = async () => {
    if (!search.trim()) {
      setSearchError("Enter a topic first (e.g. housing, STEM, civic engagement).");
      return;
    }
    setSearching(true);
    setSearchError("");
    setSearchedOnce(true);
    try {
      const res = await fetch("/api/grants/search", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ keyword: search.trim() }),
      });
      if (!res.ok) throw new Error("search failed");
      const data = (await res.json()) as { results?: GrantResult[] };
      setLiveResults(Array.isArray(data.results) ? data.results : []);
    } catch {
      setSearchError("Live Grants.gov search unavailable right now. Curated funding still works below.");
    } finally {
      setSearching(false);
    }
  };

  const toggleInterest = (chip: string) => {
    setInterests((prev) =>
      prev.includes(chip) ? prev.filter((c) => c !== chip) : [...prev, chip],
    );
  };

  const addDeadlineReminder = (title: string, deadline: string) => {
    const parsed = Date.parse(deadline);
    const date = Number.isFinite(parsed)
      ? new Date(parsed).toISOString().slice(0, 10)
      : new Date(Date.now() + 30 * 86400000).toISOString().slice(0, 10);
    addEvent(
      {
        title: `Deadline: ${title}`,
        date,
        type: "deadline",
        notes: `From Scholarship Matcher · ${deadline}`,
        remindPush: true,
      },
      uid,
    );
  };

  return (
    <div className="pb-20">
      <div className="civic-gradient-primary text-white p-4">
        <div className="flex items-center gap-2 mb-1">
          <DollarSign size={24} />
          <h1 className="text-xl font-bold">Funding Finder</h1>
        </div>
        <p className="text-sm opacity-90 leading-snug">
          Grants, scholarships, and opportunity matching
          {locationLabel ? ` near ${locationLabel}` : " — set your address to prioritize regional options"}.
        </p>
        {!location && (
          <button
            type="button"
            onClick={requestLocationPrompt}
            className="mt-2 text-xs bg-white/20 hover:bg-white/30 px-3 py-1 rounded-full inline-flex items-center gap-1"
          >
            <MapPin size={12} /> Set your address for regional funding
          </button>
        )}
      </div>

      <div className="p-4 space-y-4">
        <div className="flex gap-2">
          {(
            [
              ["finder", "Grant finder"],
              ["matcher", "Scholarship matcher"],
            ] as const
          ).map(([id, label]) => (
            <button
              key={id}
              type="button"
              onClick={() => setTab(id)}
              className={`flex-1 rounded-xl px-3 py-2 text-xs font-semibold border ${
                tab === id
                  ? "bg-primary text-white border-primary"
                  : "bg-muted/40 text-muted-foreground"
              }`}
            >
              {label}
            </button>
          ))}
        </div>

        {tab === "matcher" ? (
          <>
            <div className="civic-card space-y-3 border border-primary/20 bg-primary/5">
              <p className="text-sm font-semibold flex items-center gap-1">
                <Sparkles size={14} /> Match by age, grade, interests &amp; location
              </p>
              <p className="text-xs text-muted-foreground">
                Beyond Funding Finder: scholarships, fellowships, and youth commissions with deadline
                alerts you can send to Civic Calendar.
              </p>
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="text-[11px] text-muted-foreground">Age</label>
                  <Input
                    value={age}
                    onChange={(e) => setAge(e.target.value.replace(/\D/g, "").slice(0, 2))}
                  />
                </div>
                <div>
                  <label className="text-[11px] text-muted-foreground">Grade</label>
                  <Input value={grade} onChange={(e) => setGrade(e.target.value)} placeholder="9–12" />
                </div>
              </div>
              <div className="flex flex-wrap gap-1.5">
                {INTEREST_CHIPS.map((chip) => (
                  <button
                    key={chip}
                    type="button"
                    onClick={() => toggleInterest(chip)}
                    className={`px-2.5 py-1 rounded-full text-[11px] font-medium ${
                      interests.includes(chip)
                        ? "bg-primary text-white"
                        : "bg-gray-100 dark:bg-gray-800 text-muted-foreground"
                    }`}
                  >
                    {chip}
                  </button>
                ))}
              </div>
              <div className="flex gap-1.5 overflow-x-auto pb-1">
                {(
                  [
                    ["all", "All"],
                    ["scholarship", "Scholarships"],
                    ["fellowship", "Fellowships"],
                    ["youth-commission", "Commissions"],
                    ["internship", "Internships"],
                  ] as const
                ).map(([id, label]) => (
                  <button
                    key={id}
                    type="button"
                    onClick={() => setTypeFilter(id)}
                    className={`px-3 py-1 rounded-full text-xs font-medium whitespace-nowrap ${
                      typeFilter === id
                        ? "bg-secondary text-secondary-foreground"
                        : "bg-gray-100 dark:bg-gray-800 text-muted-foreground"
                    }`}
                  >
                    {label}
                  </button>
                ))}
              </div>
            </div>

            <h3 className="font-bold text-sm">
              Matched opportunities ({matched.length})
              {location?.state ? ` · ${location.state}` : ""}
            </h3>
            {matched.length === 0 ? (
              <div className="civic-card text-center py-6 text-sm text-muted-foreground">
                No matches — try more interests or clear the type filter.
              </div>
            ) : (
              matched.map((op) => (
                <div key={op.id} className="civic-card space-y-2">
                  <div className="flex flex-wrap gap-1">
                    <span className="text-[10px] bg-amber-100 text-amber-800 px-2 py-0.5 rounded-full capitalize">
                      {op.type.replace("-", " ")}
                    </span>
                    <span className="text-[10px] bg-emerald-100 text-emerald-800 px-2 py-0.5 rounded-full">
                      Match score {op.score}
                    </span>
                  </div>
                  <p className="font-medium text-sm">{op.title}</p>
                  <p className="text-xs text-muted-foreground">{op.org}</p>
                  <p className="text-xs">
                    {op.amount} · Deadline: {op.deadline}
                  </p>
                  {op.reasons?.length > 0 && (
                    <p className="text-[11px] text-muted-foreground">
                      Why: {op.reasons.slice(0, 3).join(" · ")}
                    </p>
                  )}
                  <div className="flex flex-wrap gap-2">
                    <a href={op.url} target="_blank" rel="noopener noreferrer">
                      <Button size="sm" className="civic-button civic-button-primary">
                        <ExternalLink size={12} className="mr-1" /> Official site
                      </Button>
                    </a>
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => addDeadlineReminder(op.title, op.deadline)}
                    >
                      <Bell size={12} className="mr-1" /> Deadline alert
                    </Button>
                  </div>
                </div>
              ))
            )}
          </>
        ) : (
          <>
            <div className="civic-card border border-primary/20 bg-primary/5 space-y-3">
              <p className="text-sm font-semibold text-foreground">What this screen is for</p>
              <p className="text-xs text-muted-foreground leading-relaxed">
                Funding Finder turns a Civic Academy idea into money you can pursue — scholarships,
                AmeriCorps awards, and grants you apply for with a school or nonprofit partner.
              </p>
              <div className="grid gap-2">
                {PURPOSE_STEPS.map((step) => (
                  <div key={step.title} className="flex gap-2 items-start">
                    <div className="w-8 h-8 rounded-lg bg-primary/10 text-primary flex items-center justify-center shrink-0">
                      <step.icon size={14} />
                    </div>
                    <div>
                      <p className="text-xs font-semibold">{step.title}</p>
                      <p className="text-[11px] text-muted-foreground leading-snug">{step.text}</p>
                    </div>
                  </div>
                ))}
              </div>
              <Link
                href="/connections"
                className="text-xs text-primary font-medium inline-flex items-center gap-1"
              >
                Need a partner org first? Open Youth Connections →
              </Link>
            </div>

            <div className="flex gap-2">
              <Input
                placeholder={
                  location
                    ? `Search grants near ${location.city}…`
                    : "Search: civic, housing, STEM, scholarship…"
                }
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="flex-1"
                onKeyDown={(e) => e.key === "Enter" && void searchLive()}
              />
              <Button
                onClick={() => void searchLive()}
                disabled={searching}
                size="icon"
                title="Search Grants.gov"
              >
                {searching ? <Loader2 size={16} className="animate-spin" /> : <Search size={16} />}
              </Button>
            </div>
            <p className="text-[11px] text-muted-foreground -mt-2">
              Typing filters curated list instantly. The search button also queries Grants.gov live.
            </p>

            <div className="flex gap-2 overflow-x-auto pb-1">
              {fundingCategories.map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setCategory(cat)}
                  className={`px-3 py-1 rounded-full text-xs font-medium whitespace-nowrap ${
                    category === cat
                      ? "bg-primary text-white"
                      : "bg-gray-100 dark:bg-gray-800 text-muted-foreground"
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>

            {searchError && <p className="text-xs text-amber-600">{searchError}</p>}

            {liveResults.length > 0 && (
              <div className="space-y-2">
                <h3 className="font-bold text-sm flex items-center gap-1">
                  <FileText size={14} /> Live results from Grants.gov ({liveResults.length})
                </h3>
                {liveResults.map((r, i) => (
                  <div key={`${r.title}-${i}`} className="civic-card space-y-1">
                    <p className="font-medium text-sm">{r.title}</p>
                    <p className="text-xs text-muted-foreground">{r.agency}</p>
                    <p className="text-xs line-clamp-3">{r.description}</p>
                    {r.url && (
                      <a
                        href={r.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-xs text-primary inline-flex items-center gap-1 mt-1"
                      >
                        <ExternalLink size={12} /> View & apply on Grants.gov
                      </a>
                    )}
                  </div>
                ))}
              </div>
            )}

            {searchedOnce && liveResults.length === 0 && !searching && !searchError && (
              <p className="text-xs text-muted-foreground">
                No live hits — curated youth funding is below.
              </p>
            )}

            <div className="flex items-center justify-between gap-2">
              <h3 className="font-bold text-sm">
                {location ? `Funding near ${locationLabel}` : "Curated youth funding"} (
                {filtered.length})
              </h3>
              {location && (
                <span className="text-[10px] text-muted-foreground">Regional listed first</span>
              )}
            </div>

            {filtered.length === 0 ? (
              <div className="civic-card text-center space-y-2 py-6">
                <p className="text-sm font-medium">No curated matches</p>
                <p className="text-xs text-muted-foreground">
                  Try another category or clear your search.
                </p>
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => {
                    setSearch("");
                    setCategory("All");
                  }}
                >
                  Reset filters
                </Button>
              </div>
            ) : (
              filtered.map((grant) => (
                <div key={grant.id} className="civic-card space-y-2">
                  <div className="flex flex-wrap gap-1">
                    {grant.regions?.includes(location?.state || "") && (
                      <span className="text-xs bg-green-100 text-green-700 px-2 py-0.5 rounded-full">
                        Relevant to your region
                      </span>
                    )}
                    {grant.regions?.includes("nationwide") && (
                      <span className="text-xs bg-muted text-muted-foreground px-2 py-0.5 rounded-full">
                        Nationwide
                      </span>
                    )}
                  </div>
                  <p className="font-medium text-sm">{grant.title}</p>
                  <p className="text-xs text-muted-foreground">{grant.agency}</p>
                  <p className="text-xs leading-relaxed">{grant.description}</p>
                  <p className="text-xs text-secondary font-medium leading-snug">{grant.whyItMatters}</p>
                  <div className="flex flex-wrap gap-1">
                    <span className="text-xs bg-green-100 text-green-700 px-2 py-0.5 rounded-full">
                      {grant.amount}
                    </span>
                    <span className="text-xs bg-blue-100 text-blue-700 px-2 py-0.5 rounded-full">
                      {grant.deadline}
                    </span>
                  </div>
                  <p className="text-xs text-muted-foreground">Eligibility: {grant.eligibility}</p>
                  <p className="text-xs">
                    <strong>How to apply:</strong> {grant.howToApply}
                  </p>
                  <a href={grant.url} target="_blank" rel="noopener noreferrer">
                    <Button size="sm" className="civic-button civic-button-primary w-full mt-1">
                      <ExternalLink size={12} className="mr-1" /> Learn more & apply
                    </Button>
                  </a>
                </div>
              ))
            )}

            <div className="civic-card flex gap-2 items-start p-3 text-[11px] text-muted-foreground">
              <Target size={14} className="text-primary shrink-0 mt-0.5" />
              <span>
                Tip: individual students rarely apply alone for federal grants — use{" "}
                <Link href="/connections" className="text-primary font-medium">
                  Youth Connections
                </Link>{" "}
                to find a mentor or nonprofit, then come back here with a partner.
              </span>
            </div>
          </>
        )}

        <CivicAcademyThinkDeeper
          topic="funding my civic or community project"
          slideContent={`Funding Finder: curated youth grants, live Grants.gov search, and scholarship matcher${locationLabel ? ` for ${locationLabel}` : ""}.`}
          activityType="funding search"
          coachingFocus="Help the student articulate a fundable project idea, identify whether they need a school/nonprofit partner, and name one grant or scholarship worth pursuing next."
          toolContext={`Tab: ${tab}. Search: ${search || "none"}. Category: ${category}. Visible grants: ${filtered.length}. Interests (matcher): ${interests.join(", ") || "none"}.`}
        />
      </div>
    </div>
  );
}
