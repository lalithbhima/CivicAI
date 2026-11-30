import { useMemo, useState } from "react";
import {
  Users,
  MapPin,
  ExternalLink,
  Search,
  Heart,
  Briefcase,
  GraduationCap,
  Handshake,
  Phone,
  BadgeCheck,
  Building2,
} from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import {
  connectionCategories,
  filterConnections,
  getGoogleMapsUrl,
  isNationwide,
  youthConnections,
} from "@/data/youthConnectionsData";
import { getPartnerPosts } from "@/data/partnerOrgHubData";
import { useLocationContext } from "@/contexts/LocationContext";
import CivicAcademyThinkDeeper from "@/components/CivicAcademyThinkDeeper";
import { Link } from "wouter";

const PURPOSE_STEPS = [
  {
    icon: Search,
    title: "Browse real programs",
    text: "Mentors, housing help, civic service, STEM, jobs, health, and learning — curated for youth.",
  },
  {
    icon: MapPin,
    title: "Prioritize near you",
    text: "Set your address so local and state options rise to the top. Nationwide programs stay visible.",
  },
  {
    icon: Handshake,
    title: "Take the next step",
    text: "Open the website or map and follow “How to connect” — apply, register, or call.",
  },
];

export default function YouthConnections() {
  const { location, locationLabel, requestLocationPrompt } = useLocationContext();
  const [tab, setTab] = useState<"programs" | "partners">("programs");
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("all");
  const [partnerTag, setPartnerTag] = useState("all");

  const filtered = useMemo(
    () =>
      filterConnections(youthConnections, {
        search,
        category,
        state: location?.state,
        city: location?.city,
      }),
    [search, category, location?.state, location?.city],
  );

  const partnerPosts = useMemo(() => {
    const posts = getPartnerPosts();
    const q = search.toLowerCase().trim();
    return posts
      .filter((p) => {
        const matchesQ =
          !q ||
          p.title.toLowerCase().includes(q) ||
          p.orgName.toLowerCase().includes(q) ||
          p.description.toLowerCase().includes(q) ||
          p.tags.some((t) => t.toLowerCase().includes(q));
        const matchesTag =
          partnerTag === "all" ||
          p.tags.some((t) => t.toLowerCase().includes(partnerTag.toLowerCase()));
        return matchesQ && matchesTag;
      })
      .sort((a, b) => {
        if (location?.zip && a.zip === location.zip) return -1;
        if (location?.zip && b.zip === location.zip) return 1;
        return (b.publishedAt || "").localeCompare(a.publishedAt || "");
      });
  }, [search, partnerTag, location?.zip]);

  const partnerTags = useMemo(() => {
    const set = new Set<string>();
    getPartnerPosts().forEach((p) => p.tags.forEach((t) => set.add(t)));
    return ["all", ...Array.from(set).slice(0, 8)];
  }, []);

  return (
    <div className="pb-20">
      <div className="civic-gradient-primary text-white p-4">
        <div className="flex items-center gap-2 mb-1">
          <Users size={24} />
          <h1 className="text-xl font-bold">Youth Connections</h1>
        </div>
        <p className="text-sm opacity-90 leading-snug">
          Programs you can join + verified partner opportunities
          {locationLabel ? ` · prioritized near ${locationLabel}` : ""}.
        </p>
        {!location && (
          <button
            type="button"
            onClick={requestLocationPrompt}
            className="mt-2 text-xs bg-white/20 hover:bg-white/30 px-2 py-1 rounded-full inline-flex items-center gap-1"
          >
            <MapPin size={12} /> Set address to prioritize local matches
          </button>
        )}
      </div>

      <div className="p-4 space-y-4">
        <div className="flex gap-2">
          {(
            [
              ["programs", "Programs"],
              ["partners", "Partner Org Hub"],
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

        {tab === "partners" ? (
          <>
            <div className="civic-card border border-primary/20 bg-primary/5 space-y-2">
              <p className="text-sm font-semibold flex items-center gap-1">
                <Building2 size={14} /> Partner Org Hub
              </p>
              <p className="text-xs text-muted-foreground leading-relaxed">
                PRO Youth / nonprofits publish verified workshops, deadlines, and opportunities that
                show up here automatically. Also see the{" "}
                <Link href="/impact-map" className="text-primary font-medium">
                  Impact Map
                </Link>{" "}
                for community-level wins.
              </p>
            </div>

            <Input
              placeholder="Search partner posts…"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />

            <div className="flex gap-2 overflow-x-auto pb-1">
              {partnerTags.map((tag) => (
                <button
                  key={tag}
                  type="button"
                  onClick={() => setPartnerTag(tag)}
                  className={`px-3 py-1 rounded-full text-xs font-medium whitespace-nowrap capitalize ${
                    partnerTag === tag
                      ? "bg-primary text-white"
                      : "bg-gray-100 dark:bg-gray-800 text-muted-foreground"
                  }`}
                >
                  {tag}
                </button>
              ))}
            </div>

            <h3 className="font-bold text-sm">Verified opportunities ({partnerPosts.length})</h3>
            {partnerPosts.length === 0 ? (
              <div className="civic-card text-center py-6 text-sm text-muted-foreground">
                No partner posts match that filter.
              </div>
            ) : (
              partnerPosts.map((post) => (
                <div key={post.id} className="civic-card space-y-2">
                  <div className="flex justify-between gap-2 items-start">
                    <div>
                      <p className="font-medium text-sm">{post.title}</p>
                      <p className="text-xs text-muted-foreground flex items-center gap-1">
                        <BadgeCheck size={12} className="text-emerald-600" />
                        {post.orgName}
                        <span className="text-emerald-700">· Verified</span>
                      </p>
                    </div>
                    {post.zip && (
                      <span className="text-[10px] bg-muted px-2 py-0.5 rounded-full shrink-0">
                        Near {post.orgName}
                      </span>
                    )}
                  </div>
                  <p className="text-xs leading-relaxed">{post.description}</p>
                  {post.deadline && (
                    <p className="text-xs text-amber-700 font-medium">Deadline: {post.deadline}</p>
                  )}
                  <div className="flex flex-wrap gap-1">
                    {post.tags.map((t) => (
                      <span
                        key={t}
                        className="text-[10px] bg-teal-50 text-teal-800 px-2 py-0.5 rounded-full"
                      >
                        {t}
                      </span>
                    ))}
                  </div>
                  <a href={post.url} target="_blank" rel="noopener noreferrer">
                    <Button size="sm" className="civic-button civic-button-primary w-full mt-1">
                      <ExternalLink size={12} className="mr-1" /> Open opportunity
                    </Button>
                  </a>
                </div>
              ))
            )}
          </>
        ) : (
          <>
            <div className="civic-card border border-primary/20 bg-primary/5 space-y-3">
              <p className="text-sm font-semibold text-foreground">What this screen is for</p>
              <p className="text-xs text-muted-foreground leading-relaxed">
                CIVICAI teaches civics. Connections helps you act: pick a real organization, open their
                site, and follow the steps to join — not just read about it.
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
            </div>

            <Input
              placeholder="Search mentors, housing, STEM, jobs…"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />

            <div className="flex gap-2 overflow-x-auto pb-1">
              {connectionCategories.map((cat) => (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => setCategory(cat.id)}
                  className={`px-3 py-1 rounded-full text-xs font-medium whitespace-nowrap ${
                    category === cat.id
                      ? "bg-primary text-white"
                      : "bg-gray-100 dark:bg-gray-800 text-muted-foreground"
                  }`}
                >
                  {cat.label}
                </button>
              ))}
            </div>

            <div className="flex items-center justify-between gap-2">
              <h3 className="font-bold text-sm">Programs you can join ({filtered.length})</h3>
              {location && (
                <span className="text-[10px] text-muted-foreground">Local & state listed first</span>
              )}
            </div>

            {filtered.length === 0 ? (
              <div className="civic-card text-center space-y-2 py-6">
                <p className="text-sm font-medium">No matches for that filter</p>
                <p className="text-xs text-muted-foreground">
                  Try “All”, clear search, or pick another category — nationwide programs are always
                  included.
                </p>
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => {
                    setSearch("");
                    setCategory("all");
                  }}
                >
                  Reset filters
                </Button>
              </div>
            ) : (
              filtered.map((conn) => (
                <div key={conn.id} className="civic-card space-y-2">
                  <div className="flex justify-between items-start gap-2">
                    <div className="min-w-0">
                      <p className="font-medium text-sm">{conn.name}</p>
                      <p className="text-xs text-muted-foreground">{conn.organization}</p>
                    </div>
                    <div className="flex flex-col items-end gap-1 shrink-0">
                      <span className="text-xs bg-primary/10 text-primary px-2 py-0.5 rounded-full capitalize">
                        {conn.category}
                      </span>
                      {location?.state && conn.state.toUpperCase() === location.state.toUpperCase() ? (
                        <span className="text-[10px] bg-green-100 text-green-700 px-1.5 py-0.5 rounded-full">
                          Near you
                        </span>
                      ) : isNationwide(conn) ? (
                        <span className="text-[10px] bg-muted text-muted-foreground px-1.5 py-0.5 rounded-full">
                          Nationwide
                        </span>
                      ) : null}
                    </div>
                  </div>
                  <p className="text-xs leading-relaxed">{conn.description}</p>
                  <p className="text-xs text-secondary font-medium leading-snug">{conn.whyItMatters}</p>
                  <div className="text-xs text-muted-foreground space-y-0.5">
                    <p className="flex items-center gap-1">
                      <MapPin size={12} /> {conn.location}
                    </p>
                    <p>Ages: {conn.ageRange}</p>
                    {conn.openPositions && <p>Openings: {conn.openPositions}</p>}
                    {conn.phone && (
                      <p className="flex items-center gap-1">
                        <Phone size={12} /> {conn.phone}
                      </p>
                    )}
                    <p>
                      <strong>How to connect:</strong> {conn.howToConnect}
                    </p>
                  </div>
                  <div className="flex gap-2 flex-wrap">
                    <a href={conn.website} target="_blank" rel="noopener noreferrer">
                      <Button size="sm" className="civic-button civic-button-primary">
                        <ExternalLink size={12} className="mr-1" /> Open site
                      </Button>
                    </a>
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => window.open(getGoogleMapsUrl(conn), "_blank")}
                    >
                      <MapPin size={12} className="mr-1" /> Map
                    </Button>
                  </div>
                </div>
              ))
            )}

            <div className="grid grid-cols-2 gap-2 text-[11px] text-muted-foreground">
              <div className="civic-card flex gap-2 items-start p-3">
                <GraduationCap size={14} className="text-primary shrink-0 mt-0.5" />
                <span>Pair with Curriculum modules, then join a civic or mentorship program here.</span>
              </div>
              <div className="civic-card flex gap-2 items-start p-3">
                <Briefcase size={14} className="text-primary shrink-0 mt-0.5" />
                <span>Need money for a project? Use Funding Finder after you pick a partner org.</span>
              </div>
              <div className="civic-card flex gap-2 items-start p-3 col-span-2">
                <Heart size={14} className="text-primary shrink-0 mt-0.5" />
                <span>
                  Crisis support: call or text <strong>988</strong> (Suicide & Crisis Lifeline) — also
                  listed under Health.
                </span>
              </div>
            </div>
          </>
        )}

        <CivicAcademyThinkDeeper
          topic="joining a youth program in my community"
          slideContent={`Youth Connections links Civic Academy ideas to mentors, service, STEM, jobs, and partner orgs${locationLabel ? ` near ${locationLabel}` : ""}.`}
          activityType="youth connections"
          coachingFocus="Coach whether the student is choosing programs strategically — local vs nationwide, next contact step, and how youth programs connect to civic participation."
          toolContext={`Tab: ${tab}. Category: ${category}. Search: ${search || "none"}. Programs visible: ${filtered.length}.${filtered[0] ? ` Top match: ${filtered[0].name} (${filtered[0].category}).` : ""}`}
        />
      </div>
    </div>
  );
}
