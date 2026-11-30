import { motion } from "framer-motion";
import {
  Search,
  MapPin,
  Phone,
  Mail,
  ExternalLink,
  User,
  AlertCircle,
  Building2,
  Landmark,
  Users,
  ChevronLeft,
  ChevronRight,
  Loader2,
  GraduationCap,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useState, useEffect, useCallback } from "react";
import type { Official } from "@/data/regionData";
import { useLocationContext } from "@/contexts/LocationContext";
import LocationAddressInput from "@/components/LocationAddressInput";
import { US_STATES } from "@shared/usStates";
import {
  congressMemberToOfficial,
  getAllCongressMembers,
  getCongressCommittees,
  getCongressNumber,
  getMembersByState,
  loadMemberDetail,
  lookupOfficialsByZip,
  searchCongressMembers,
  type CongressMemberDetail,
  type CongressCommittee,
} from "@/lib/officialsService";
import {
  fetchLocalOfficialsBundle,
  pickOfficials,
  type LocalOfficialScope,
  type LocalOfficialsResult,
} from "@/lib/localOfficialsService";
import { memberChamber, memberDisplayTitle, formatMemberName } from "@shared/congressApi";
import CongressResourcePanel from "@/components/congress/CongressResourcePanel";
import { CONGRESS_RESOURCE_GROUPS } from "@shared/congressResources";
import TabVoiceGuide from "@/components/TabVoiceGuide";

const levelColors = {
  Local: "bg-blue-100 text-blue-700 dark:bg-blue-900 dark:text-blue-300",
  State: "bg-green-100 text-green-700 dark:bg-green-900 dark:text-green-300",
  Federal: "bg-purple-100 text-purple-700 dark:bg-purple-900 dark:text-purple-300",
};

function openLink(url: string) {
  if (url.startsWith("http") || url.startsWith("mailto") || url.startsWith("tel")) {
    window.open(url, "_blank");
  }
}

function OfficialCard({
  official,
  index,
  onSelect,
}: {
  official: Official;
  index: number;
  onSelect?: (official: Official) => void;
}) {
  const isImage = official.imageUrl?.startsWith("http");

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, delay: 0.05 * index }}
    >
      <Card
        className={`civic-card ${official.bioguideId ? "cursor-pointer hover:shadow-md transition-shadow" : ""}`}
        onClick={() => official.bioguideId && onSelect?.(official)}
      >
        <CardHeader className="pb-4">
          <div className="flex items-start space-x-4">
            {isImage ? (
              <img
                src={official.imageUrl}
                alt={official.name}
                className="w-16 h-16 rounded-full object-cover border-2 border-purple-200"
              />
            ) : (
              <div className="text-4xl">{official.photo}</div>
            )}
            <div className="flex-1">
              <div className="flex items-center flex-wrap gap-2 mb-2">
                <Badge className={levelColors[official.level]}>{official.level}</Badge>
                {official.chamber && <Badge variant="outline">{official.chamber}</Badge>}
                <Badge variant="outline">{official.party}</Badge>
              </div>
              <CardTitle className="text-lg">{official.name}</CardTitle>
              <p className="text-sm text-muted-foreground">
                {official.title} • {official.office}
              </p>
              {official.termEnd && /Verified|Source:/i.test(official.termEnd) && (
                <p className="text-[11px] text-muted-foreground mt-1">{official.termEnd}</p>
              )}
              {official.regionLabel && official.level === "Federal" && (
                <p className="text-xs text-purple-600 mt-1">Represents: {official.regionLabel}</p>
              )}
              {official.bioguideId && (
                <p className="text-xs text-purple-600 mt-1">Tap for full Congress.gov profile</p>
              )}
            </div>
          </div>
        </CardHeader>
        <CardContent className="space-y-3">
          <div className="space-y-2">
            <div className="flex items-center text-sm text-muted-foreground">
              <Phone size={14} className="mr-2" />
              {official.phone}
            </div>
            {official.email && (
              <div className="flex items-center text-sm text-muted-foreground">
                <Mail size={14} className="mr-2" />
                {official.email.startsWith("http") ? "Contact form online" : official.email}
              </div>
            )}
            {official.address && (
              <div className="flex items-start text-sm text-muted-foreground">
                <MapPin size={14} className="mr-2 mt-0.5 flex-shrink-0" />
                <span>{official.address}</span>
              </div>
            )}
          </div>

          <div className="flex space-x-2 pt-2">
            {official.phone && (
              <Button
                size="sm"
                variant="outline"
                className="flex-1"
                onClick={(e) => {
                  e.stopPropagation();
                  openLink(`tel:${official.phone.replace(/\D/g, "")}`);
                }}
              >
                <Phone size={14} className="mr-1" />
                Call
              </Button>
            )}
            {official.email && (
              <Button
                size="sm"
                variant="outline"
                className="flex-1"
                onClick={(e) => {
                  e.stopPropagation();
                  openLink(
                    official.email.startsWith("http") ? official.email : `mailto:${official.email}`
                  );
                }}
              >
                <Mail size={14} className="mr-1" />
                Contact
              </Button>
            )}
            {official.website && (
              <Button
                size="sm"
                variant="outline"
                className="flex-1"
                onClick={(e) => {
                  e.stopPropagation();
                  openLink(official.website!);
                }}
              >
                <ExternalLink size={14} className="mr-1" />
                Web
              </Button>
            )}
          </div>
        </CardContent>
      </Card>
    </motion.div>
  );
}

function MemberDetailPanel({
  bioguideId,
  onClose,
}: {
  bioguideId: string;
  onClose: () => void;
}) {
  const [loading, setLoading] = useState(true);
  const [member, setMember] = useState<CongressMemberDetail | null>(null);
  const [sponsored, setSponsored] = useState<Array<{ title?: string; number?: number; type?: string }>>([]);
  const [cosponsored, setCosponsored] = useState<Array<{ title?: string; number?: number; type?: string }>>([]);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    loadMemberDetail(bioguideId)
      .then(({ member: m, sponsored: s, cosponsored: c }) => {
        if (cancelled) return;
        setMember(m);
        setSponsored(s);
        setCosponsored(c);
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [bioguideId]);

  if (loading) {
    return (
      <div className="fixed inset-0 z-[70] bg-black/40 flex items-end sm:items-center justify-center p-4">
        <div className="bg-background rounded-2xl p-8 flex items-center gap-3">
          <Loader2 className="animate-spin" />
          Loading member profile…
        </div>
      </div>
    );
  }

  if (!member) return null;

  const name = member.directOrderName || formatMemberName(member.name);
  const party = member.partyHistory?.[member.partyHistory.length - 1]?.partyName || "—";
  const terms = member.terms?.item || [];

  return (
    <div className="fixed inset-0 z-[70] bg-black/40 flex items-end sm:items-center justify-center p-4" onClick={onClose}>
      <motion.div
        className="bg-background rounded-t-2xl sm:rounded-2xl max-w-sm w-full max-h-[85vh] overflow-y-auto shadow-xl"
        initial={{ y: 40, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="sticky top-0 bg-background border-b p-4 flex items-center justify-between">
          <h3 className="font-bold text-lg">Congress.gov Profile</h3>
          <Button size="sm" variant="ghost" onClick={onClose}>
            Close
          </Button>
        </div>
        <div className="p-4 space-y-4">
          <div className="flex gap-4">
            {member.depiction?.imageUrl && (
              <img src={member.depiction.imageUrl} alt={name} className="w-20 h-20 rounded-full object-cover" />
            )}
            <div>
              <h4 className="text-xl font-bold">{name}</h4>
              <p className="text-sm text-muted-foreground">{memberDisplayTitle(member)}</p>
              <Badge className="mt-2">{party}</Badge>
            </div>
          </div>

          {member.addressInformation && (
            <Card>
              <CardContent className="p-4 text-sm space-y-1">
                <p className="font-semibold">Capitol Office</p>
                <p>{member.addressInformation.officeAddress}</p>
                {member.addressInformation.phoneNumber && <p>{member.addressInformation.phoneNumber}</p>}
              </CardContent>
            </Card>
          )}

          {member.officialWebsiteUrl && (
            <Button className="w-full" variant="outline" onClick={() => openLink(member.officialWebsiteUrl!)}>
              <ExternalLink size={14} className="mr-2" />
              Official Website
            </Button>
          )}

          <div>
            <p className="font-semibold mb-2">Terms in Congress ({terms.length})</p>
            <div className="space-y-2 max-h-40 overflow-y-auto">
              {terms.map((t, i) => (
                <div key={i} className="text-sm bg-muted/50 rounded-lg p-2">
                  {t.chamber} — Congress {t.congress} ({t.startYear}–{t.endYear || "present"})
                  {t.district !== undefined && ` • District ${t.district}`}
                </div>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-2 gap-2 text-center">
            <Card>
              <CardContent className="p-3">
                <p className="text-2xl font-bold">{member.sponsoredLegislation?.count ?? "—"}</p>
                <p className="text-xs text-muted-foreground">Bills Sponsored</p>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="p-3">
                <p className="text-2xl font-bold">{member.cosponsoredLegislation?.count ?? "—"}</p>
                <p className="text-xs text-muted-foreground">Bills Cosponsored</p>
              </CardContent>
            </Card>
          </div>

          {sponsored.length > 0 && (
            <div>
              <p className="font-semibold mb-2">Recent Sponsored Legislation</p>
              {sponsored.slice(0, 3).map((b, i) => (
                <p key={i} className="text-sm text-muted-foreground mb-1">
                  {b.type?.toUpperCase()} {b.number}: {(b.title || "").slice(0, 80)}…
                </p>
              ))}
            </div>
          )}

          {cosponsored.length > 0 && (
            <div>
              <p className="font-semibold mb-2">Recent Cosponsored Legislation</p>
              {cosponsored.slice(0, 3).map((b, i) => (
                <p key={i} className="text-sm text-muted-foreground mb-1">
                  {b.type?.toUpperCase()} {b.number}: {(b.title || "").slice(0, 80)}…
                </p>
              ))}
            </div>
          )}
        </div>
      </motion.div>
    </div>
  );
}

export default function FindOfficials() {
  const { location, locationLabel, setLocationFromSuggestion, requestLocationPrompt } = useLocationContext();
  const [address, setAddress] = useState(
    () => location?.addressQuery || (location ? `${location.city}, ${location.state}` : ""),
  );
  const [officials, setOfficials] = useState<Official[]>([]);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [searchLabel, setSearchLabel] = useState("");
  const [selectedMember, setSelectedMember] = useState<string | null>(null);

  const [congressNum, setCongressNum] = useState<number | null>(null);
  const [selectedState, setSelectedState] = useState("CA");
  const [stateMembers, setStateMembers] = useState<Official[]>([]);
  const [allMembers, setAllMembers] = useState<Official[]>([]);
  const [congressPage, setCongressPage] = useState(0);
  const [nameQuery, setNameQuery] = useState("");
  const [searchResults, setSearchResults] = useState<Official[]>([]);
  const [committees, setCommittees] = useState<CongressCommittee[]>([]);
  const [committeeChamber, setCommitteeChamber] = useState<"all" | "house" | "senate">("all");

  const [localBundle, setLocalBundle] = useState<LocalOfficialsResult | null>(null);
  const [localLoading, setLocalLoading] = useState(false);
  const [localError, setLocalError] = useState("");
  const [localMainTab, setLocalMainTab] = useState<"gov" | "school">("gov");
  const [govScope, setGovScope] = useState<"city" | "county" | "state">("city");
  const [schoolScope, setSchoolScope] = useState<"school-city" | "school-county">("school-city");

  const PAGE_SIZE = 20;

  useEffect(() => {
    if (location?.addressQuery) setAddress(location.addressQuery);
    else if (location) setAddress(`${location.city}, ${location.state}`);
  }, [location?.addressQuery, location?.city, location?.state]);

  useEffect(() => {
    getCongressNumber().then(setCongressNum).catch(() => setCongressNum(119));
  }, []);

  const activeLocalScope: LocalOfficialScope = localMainTab === "gov" ? govScope : schoolScope;
  const localOfficials = pickOfficials(localBundle, activeLocalScope);

  const runLocalLookup = async (queryOverride?: string) => {
    const q =
      queryOverride?.trim() ||
      address.trim() ||
      location?.addressQuery?.trim() ||
      (location ? `${location.city}, ${location.state} ${location.zip}` : "");
    if (q.length < 3) {
      setLocalError("Enter a city or street address first.");
      return;
    }
    setLocalError("");
    setLocalLoading(true);
    try {
      const bundle = await Promise.race([
        fetchLocalOfficialsBundle(q),
        new Promise<never>((_, reject) =>
          setTimeout(() => reject(new Error("Lookup timed out. Try again or use a fuller street address.")), 22000),
        ),
      ]);
      setLocalBundle(bundle);
      setSearchLabel(
        [
          bundle.geography.city,
          bundle.geography.county ? `${bundle.geography.county} County` : "",
          bundle.geography.state,
        ]
          .filter(Boolean)
          .join(", "),
      );
    } catch (e) {
      setLocalBundle(null);
      setLocalError(e instanceof Error ? e.message : "Could not load local officials.");
    } finally {
      setLocalLoading(false);
    }
  };

  // Auto-load when landing-page / saved address is available (not on every keystroke)
  useEffect(() => {
    const q =
      location?.addressQuery?.trim() ||
      (location ? `${location.city}, ${location.state} ${location.zip || ""}`.trim() : "");
    if (q.length < 3) return;
    let cancelled = false;
    (async () => {
      setLocalError("");
      setLocalLoading(true);
      try {
        const bundle = await Promise.race([
          fetchLocalOfficialsBundle(q),
          new Promise<never>((_, reject) =>
            setTimeout(() => reject(new Error("Lookup timed out. Try again or use a fuller street address.")), 22000),
          ),
        ]);
        if (cancelled) return;
        setLocalBundle(bundle);
        setSearchLabel(
          [
            bundle.geography.city,
            bundle.geography.county ? `${bundle.geography.county} County` : "",
            bundle.geography.state,
          ]
            .filter(Boolean)
            .join(", "),
        );
      } catch (e) {
        if (cancelled) return;
        setLocalBundle(null);
        setLocalError(e instanceof Error ? e.message : "Could not load local officials.");
      } finally {
        if (!cancelled) setLocalLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [location?.addressQuery, location?.city, location?.state, location?.zip]);

  const handleAddressSearch = async (zip?: string) => {
    const targetZip = zip || location?.zip;
    if (!targetZip || targetZip.length !== 5) {
      setError("Set your city or street address first, then search.");
      return;
    }
    setError("");
    setLoading(true);
    setOfficials([]);
    try {
      const { officials: results, stateName, city, district, regionLabel, districtSource } =
        await lookupOfficialsByZip(targetZip);
      if (results.length === 0) {
        setError("No officials found for that address. Try Browse by State or Congress Data tab.");
      } else {
        setOfficials(results);
        const regionPart =
          district != null
            ? `CD-${district}${regionLabel ? ` · ${regionLabel}` : ""}${districtSource === "gemini" ? " (AI-assisted)" : ""}`
            : regionLabel || "";
        setSearchLabel([city, stateName, regionPart].filter(Boolean).join(" · ") || "Your Area");
      }
    } catch {
      setError("Could not load officials. Check your connection and try again.");
    } finally {
      setLoading(false);
    }
  };

  const loadStateMembers = useCallback(async (state: string) => {
    setLoading(true);
    setError("");
    try {
      const members = await getMembersByState(state);
      setStateMembers(members.map((m, i) => congressMemberToOfficial(m, 40000 + i)));
      setSearchLabel(US_STATES.find((s) => s.code === state)?.name || state);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not load state delegation.");
    } finally {
      setLoading(false);
    }
  }, []);

  const loadAllCongress = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const members = await getAllCongressMembers();
      const sorted = [...members].sort((a, b) => {
        const sa = a.state || "";
        const sb = b.state || "";
        if (sa !== sb) return sa.localeCompare(sb);
        const ca = memberChamber(a);
        const cb = memberChamber(b);
        if (ca !== cb) return ca === "Senate" ? -1 : 1;
        return (a.district ?? 0) - (b.district ?? 0);
      });
      setAllMembers(sorted.map((m, i) => congressMemberToOfficial(m, 50000 + i)));
      setCongressPage(0);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not load Congress members.");
    } finally {
      setLoading(false);
    }
  }, []);

  const handleNameSearch = async () => {
    if (!nameQuery.trim()) return;
    setLoading(true);
    setError("");
    try {
      const members = await searchCongressMembers(nameQuery);
      setSearchResults(members.map((m, i) => congressMemberToOfficial(m, 60000 + i)));
      setSearchLabel(`Search: "${nameQuery.trim()}"`);
    } catch {
      setError("Search failed.");
    } finally {
      setLoading(false);
    }
  };

  const loadCommittees = useCallback(async (chamber: "all" | "house" | "senate") => {
    setLoading(true);
    setError("");
    try {
      const ch = chamber === "all" ? undefined : chamber;
      const list = await getCongressCommittees(ch);
      setCommittees(list);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not load committees.");
    } finally {
      setLoading(false);
    }
  }, []);

  const handleSelectOfficial = (official: Official) => {
    if (official.bioguideId) setSelectedMember(official.bioguideId);
  };

  const paginatedCongress = allMembers.slice(congressPage * PAGE_SIZE, (congressPage + 1) * PAGE_SIZE);
  const totalCongressPages = Math.ceil(allMembers.length / PAGE_SIZE);

  return (
    <div className="pb-20 min-h-screen bg-background">
      <div className="civic-gradient-primary text-white p-6">
        <div className="flex items-center space-x-3 mb-2">
          <div className="w-12 h-12 bg-white/20 rounded-full flex items-center justify-center">
            <User size={24} />
          </div>
          <div>
            <h1 className="text-2xl font-bold">Officials</h1>
            <p className="text-sm opacity-90">
              City, county, state &amp; school board — Congress.gov kept below
            </p>
          </div>
        </div>
      </div>

      <TabVoiceGuide tab="officials" />

      <div className="p-4 space-y-8">
        <motion.div className="space-y-4" initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }}>
          <div>
            <h2 className="text-lg font-bold text-foreground">Your local officials</h2>
            <p className="text-xs text-muted-foreground mt-1">
              Permanent address bar. We resolve your place, then pull current people from official
              local sites (name, role, website) — city, county, state, and school boards.
            </p>
          </div>

          <Card className="civic-card">
            <CardContent className="p-4 space-y-3">
              <p className="text-sm font-medium flex items-center gap-1">
                <MapPin size={14} /> Address
              </p>
              <LocationAddressInput
                value={address}
                onChange={(v) => {
                  setAddress(v);
                  setLocalError("");
                }}
                onSelectSuggestion={(s) => {
                  void (async () => {
                    setLocalError("");
                    setAddress(s.query);
                    const ok = await setLocationFromSuggestion(s);
                    if (!ok) {
                      setLocalError("Couldn’t save that place.");
                      return;
                    }
                    await runLocalLookup(s.query);
                  })();
                }}
                onSubmit={() => void runLocalLookup()}
                placeholder="City or street address"
                inputClassName="text-sm h-11"
              />
              <div className="flex flex-wrap gap-2">
                <Button
                  className="civic-button civic-button-primary"
                  disabled={localLoading || address.trim().length < 3}
                  onClick={() => void runLocalLookup()}
                >
                  {localLoading ? <Loader2 size={16} className="animate-spin" /> : <Search size={16} className="mr-1" />}
                  Find officials
                </Button>
                {!location && (
                  <Button variant="outline" size="sm" onClick={() => requestLocationPrompt()}>
                    Set saved address
                  </Button>
                )}
              </div>
              {localBundle?.note && (
                <p className="text-[11px] text-muted-foreground leading-relaxed">{localBundle.note}</p>
              )}
            </CardContent>
          </Card>

          <Tabs value={localMainTab} onValueChange={(v) => setLocalMainTab(v as "gov" | "school")} className="space-y-4">
            <TabsList className="grid grid-cols-2 w-full h-auto">
              <TabsTrigger value="gov" className="text-xs sm:text-sm py-2">
                <Users size={14} className="mr-1 shrink-0" />
                City, County, and State officials
              </TabsTrigger>
              <TabsTrigger value="school" className="text-xs sm:text-sm py-2">
                <GraduationCap size={14} className="mr-1 shrink-0" />
                School board officials
              </TabsTrigger>
            </TabsList>

            <TabsContent value="gov" className="space-y-3 mt-0">
              <Tabs value={govScope} onValueChange={(v) => setGovScope(v as "city" | "county" | "state")}>
                <TabsList className="grid grid-cols-3 w-full h-auto gap-1">
                  <TabsTrigger value="city" className="text-xs py-2">By City</TabsTrigger>
                  <TabsTrigger value="county" className="text-xs py-2">By County</TabsTrigger>
                  <TabsTrigger value="state" className="text-xs py-2">By State</TabsTrigger>
                </TabsList>
              </Tabs>
              <p className="text-xs text-muted-foreground">
                {govScope === "city" && "Mayor and city council for your city."}
                {govScope === "county" && "County supervisors / commissioners for your county."}
                {govScope === "state" &&
                  "Governor plus your state senator and assembly/house member (live CIV.IQ / OpenStates)."}
              </p>
            </TabsContent>

            <TabsContent value="school" className="space-y-3 mt-0">
              <Tabs
                value={schoolScope}
                onValueChange={(v) => setSchoolScope(v as "school-city" | "school-county")}
              >
                <TabsList className="grid grid-cols-2 w-full h-auto gap-1">
                  <TabsTrigger value="school-city" className="text-xs py-2">By City</TabsTrigger>
                  <TabsTrigger value="school-county" className="text-xs py-2">By County</TabsTrigger>
                </TabsList>
              </Tabs>
              <p className="text-xs text-muted-foreground">
                {schoolScope === "school-city" &&
                  `School board / trustees for district(s) serving your city${
                    localBundle?.geography.schoolDistricts.length
                      ? `: ${localBundle.geography.schoolDistricts.map((s) => s.name).join("; ")}`
                      : " (Census school-district layers)."
                  }`}
                {schoolScope === "school-county" &&
                  "County Board of Education (and county-level school trustees) for your county."}
              </p>
            </TabsContent>
          </Tabs>

          {localError && (
            <div className="bg-amber-50 border border-amber-200 rounded-2xl p-4 flex items-start gap-3">
              <AlertCircle size={18} className="text-amber-600 mt-0.5 flex-shrink-0" />
              <p className="text-sm text-amber-800">{localError}</p>
            </div>
          )}

          {localLoading ? (
            <div className="civic-card flex items-center justify-center gap-2 py-10 text-sm text-muted-foreground">
              <Loader2 size={16} className="animate-spin" /> Loading officials for your address…
            </div>
          ) : localOfficials.length > 0 ? (
            <div className="space-y-3">
              <div className="flex items-center justify-between gap-2">
                <h3 className="font-bold text-sm">
                  {localMainTab === "gov"
                    ? govScope === "city"
                      ? "City officials"
                      : govScope === "county"
                        ? "County officials"
                        : "State officials"
                    : schoolScope === "school-city"
                      ? "School board (city / district)"
                      : "School / county education board"}{" "}
                  ({localOfficials.length})
                </h3>
                <Badge>{searchLabel || locationLabel || "Your area"}</Badge>
              </div>
              {localOfficials.map((o, i) => (
                <OfficialCard key={o.id} official={o} index={i} />
              ))}
            </div>
          ) : localBundle ? (
            <div className="civic-card text-center py-8 text-sm text-muted-foreground">
              No officials loaded for this filter yet. Try another tab or a more specific street address.
            </div>
          ) : null}
        </motion.div>

        <motion.div
          data-tab-orb="list"
          data-tab-label="Congress members tabs"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="space-y-4 border-t border-border pt-8"
        >
          <div>
            <h2 className="text-lg font-bold text-foreground">Officials &amp; Congress</h2>
            <p className="text-xs text-muted-foreground mt-1">
              Saved prior Congress.gov lookup (Address / By State / All Congress) kept here for safety.
              {congressNum ? ` · ${congressNum}th Congress` : ""}
            </p>
          </div>

          <Tabs defaultValue="members" className="space-y-4">
            <TabsList className="grid grid-cols-2 w-full">
              <TabsTrigger value="members" className="text-sm" data-tab-orb="officials-members" data-tab-label="Members tab">
                <Users size={14} className="mr-1" />
                Members
              </TabsTrigger>
              <TabsTrigger value="explore" className="text-sm" data-tab-orb="info" data-tab-label="Congress Data tab">
                <Landmark size={14} className="mr-1" />
                Congress Data
              </TabsTrigger>
            </TabsList>

            <TabsContent value="explore">
              <CongressResourcePanel congress={congressNum ?? 119} />
            </TabsContent>

            <TabsContent value="members" className="space-y-4">
              <Tabs defaultValue="address" className="space-y-4">
                <TabsList className="grid grid-cols-3 w-full h-auto gap-1">
                  <TabsTrigger value="address" className="text-xs px-2 py-2" data-tab-orb="search" data-tab-label="Address lookup tab">
                    <MapPin size={14} className="mr-1" />
                    Address
                  </TabsTrigger>
                  <TabsTrigger
                    value="state"
                    className="text-xs px-2 py-2"
                    data-tab-orb="officials-state"
                    data-tab-label="By State tab"
                    onClick={() => stateMembers.length === 0 && loadStateMembers(selectedState)}
                  >
                    <Landmark size={14} className="mr-1" />
                    By State
                  </TabsTrigger>
                  <TabsTrigger
                    value="congress"
                    className="text-xs px-2 py-2"
                    data-tab-orb="officials-congress"
                    data-tab-label="All Congress tab"
                    onClick={() => allMembers.length === 0 && loadAllCongress()}
                  >
                    <Users size={14} className="mr-1" />
                    All Congress
                  </TabsTrigger>
                </TabsList>
                <TabsList className="grid grid-cols-2 w-full h-auto gap-1">
                  <TabsTrigger value="search" className="text-xs px-2 py-2" data-tab-orb="tools" data-tab-label="Search Name tab">
                    <Search size={14} className="mr-1" />
                    Search Name
                  </TabsTrigger>
                  <TabsTrigger
                    value="committees"
                    className="text-xs px-2 py-2"
                    data-tab-orb="officials-committees"
                    data-tab-label="Committees tab"
                    onClick={() => committees.length === 0 && loadCommittees(committeeChamber)}
                  >
                    <Building2 size={14} className="mr-1" />
                    Committees
                  </TabsTrigger>
                </TabsList>

                <TabsContent value="address" className="space-y-4">
                  <Card className="civic-card">
                    <CardContent className="p-4 space-y-3">
                      <p className="text-sm text-muted-foreground">
                        Enter your city or street address to find your U.S. senators and House representative.
                      </p>
                      <LocationAddressInput
                        value={address}
                        onChange={setAddress}
                        onSelectSuggestion={(s) => {
                          void (async () => {
                            setAddress(s.query);
                            const ok = await setLocationFromSuggestion(s);
                            if (!ok) {
                              setError("Couldn’t save that place.");
                              return;
                            }
                            if (s.zip) await handleAddressSearch(s.zip);
                          })();
                        }}
                        onSubmit={() => void handleAddressSearch()}
                        placeholder="City or street address"
                        inputClassName="text-sm h-11"
                      />
                      <div className="flex gap-2 flex-wrap">
                        <Button
                          onClick={() => void handleAddressSearch()}
                          disabled={loading || !location?.zip}
                          className="civic-button civic-button-primary"
                        >
                          {loading ? <Loader2 size={16} className="animate-spin" /> : <Search size={16} className="mr-1" />}
                          Find my representatives
                        </Button>
                      </div>
                    </CardContent>
                  </Card>
                  {officials.length > 0 && (
                    <div className="space-y-3">
                      <div className="flex items-center justify-between">
                        <h3 className="font-bold">Your Representatives</h3>
                        <Badge>{searchLabel || locationLabel}</Badge>
                      </div>
                      {officials.map((o, i) => (
                        <OfficialCard key={o.id} official={o} index={i} onSelect={handleSelectOfficial} />
                      ))}
                    </div>
                  )}
                </TabsContent>

                <TabsContent value="state" className="space-y-4">
                  <div className="flex gap-2">
                    <Select value={selectedState} onValueChange={setSelectedState}>
                      <SelectTrigger className="flex-1">
                        <SelectValue placeholder="Select state" />
                      </SelectTrigger>
                      <SelectContent className="max-h-60">
                        {US_STATES.map((s) => (
                          <SelectItem key={s.code} value={s.code}>
                            {s.name}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    <Button onClick={() => loadStateMembers(selectedState)} disabled={loading}>
                      Load
                    </Button>
                  </div>
                  {stateMembers.length > 0 && (
                    <div className="space-y-3">
                      <Badge>
                        {searchLabel} — {stateMembers.length} members
                      </Badge>
                      {stateMembers.map((o, i) => (
                        <OfficialCard key={o.id} official={o} index={i} onSelect={handleSelectOfficial} />
                      ))}
                    </div>
                  )}
                </TabsContent>

                <TabsContent value="congress" className="space-y-4">
                  {allMembers.length > 0 && (
                    <>
                      <div className="flex items-center justify-between">
                        <Button size="sm" variant="outline" disabled={congressPage === 0} onClick={() => setCongressPage((p) => p - 1)}>
                          <ChevronLeft size={16} />
                        </Button>
                        <span className="text-sm">
                          Page {congressPage + 1} of {totalCongressPages}
                        </span>
                        <Button
                          size="sm"
                          variant="outline"
                          disabled={congressPage >= totalCongressPages - 1}
                          onClick={() => setCongressPage((p) => p + 1)}
                        >
                          <ChevronRight size={16} />
                        </Button>
                      </div>
                      {paginatedCongress.map((o, i) => (
                        <OfficialCard key={o.id} official={o} index={i} onSelect={handleSelectOfficial} />
                      ))}
                    </>
                  )}
                </TabsContent>

                <TabsContent value="search" className="space-y-4">
                  <div className="flex gap-2">
                    <Input
                      placeholder="Search by name or state…"
                      value={nameQuery}
                      onChange={(e) => setNameQuery(e.target.value)}
                      onKeyDown={(e) => e.key === "Enter" && handleNameSearch()}
                    />
                    <Button onClick={handleNameSearch} disabled={loading || !nameQuery.trim()}>
                      Search
                    </Button>
                  </div>
                  {searchResults.length > 0 && (
                    <div className="space-y-3">
                      <Badge>
                        {searchResults.length} results for {searchLabel}
                      </Badge>
                      {searchResults.map((o, i) => (
                        <OfficialCard key={o.id} official={o} index={i} onSelect={handleSelectOfficial} />
                      ))}
                    </div>
                  )}
                </TabsContent>

                <TabsContent value="committees" className="space-y-4">
                  <div className="flex gap-2">
                    {(["all", "house", "senate"] as const).map((ch) => (
                      <Button
                        key={ch}
                        size="sm"
                        variant={committeeChamber === ch ? "default" : "outline"}
                        onClick={() => {
                          setCommitteeChamber(ch);
                          loadCommittees(ch);
                        }}
                      >
                        {ch === "all" ? "All" : ch === "house" ? "House" : "Senate"}
                      </Button>
                    ))}
                  </div>
                  <div className="space-y-2">
                    {committees.map((c, i) => (
                      <Card key={c.systemCode || i} className="civic-card">
                        <CardContent className="p-3 flex items-center justify-between gap-2">
                          <div>
                            <p className="font-medium text-sm">{c.name}</p>
                            {c.chamber && (
                              <Badge variant="outline" className="mt-1 text-xs">
                                {c.chamber}
                              </Badge>
                            )}
                          </div>
                          {c.name && (
                            <Button
                              size="sm"
                              variant="ghost"
                              onClick={() =>
                                openLink(`https://www.congress.gov/search?q=${encodeURIComponent(c.name!)}`)
                              }
                            >
                              <ExternalLink size={14} />
                            </Button>
                          )}
                        </CardContent>
                      </Card>
                    ))}
                  </div>
                </TabsContent>
              </Tabs>
            </TabsContent>
          </Tabs>

          {error && (
            <div className="bg-amber-50 border border-amber-200 rounded-2xl p-4 flex items-start gap-3">
              <AlertCircle size={18} className="text-amber-600 mt-0.5 flex-shrink-0" />
              <p className="text-sm text-amber-800">{error}</p>
            </div>
          )}

          <Card className="border-l-4 border-l-purple-500">
            <CardContent className="p-4 text-sm text-muted-foreground space-y-2">
              <p className="font-semibold text-foreground">Data sources</p>
              <p>
                <strong>New local section:</strong> U.S. Census Geocoder + Google Civic divisionsByAddress
                (Representatives API retired Apr 2025) + CIV.IQ/OpenStates state legislators + civic AI
                roster for city/county/school boards.
              </p>
              <p>
                <strong>Congress section:</strong> Live Congress.gov via api.data.gov —{" "}
                {CONGRESS_RESOURCE_GROUPS.map((g) => g.label).join(", ")}.
              </p>
            </CardContent>
          </Card>
        </motion.div>
      </div>

      {selectedMember && (
        <MemberDetailPanel bioguideId={selectedMember} onClose={() => setSelectedMember(null)} />
      )}
    </div>
  );
}
