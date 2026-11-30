import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useLocation } from "wouter";
import { ArrowLeft, DollarSign, ExternalLink, Handshake, Loader2, MapPin, RefreshCw } from "lucide-react";
import { Button } from "@/components/ui/button";
import ImpactMapCanvas from "@/components/ImpactMapCanvas";
import LocationAddressInput from "@/components/LocationAddressInput";
import CivicAcademyThinkDeeper from "@/components/CivicAcademyThinkDeeper";
import { useLocationContext } from "@/contexts/LocationContext";
import { loadUserLocation } from "@/lib/userLocation";
import {
  appleMapsUrl,
  buildProYouthFeaturedPins,
  filterMapPins,
  googleMapsUrl,
  type ImpactPin,
  type ImpactPinKind,
} from "@/data/impactMapData";
import {
  fetchAllLegistarImpactPins,
  fetchNearbyLegistarImpactPins,
  IMPACT_MAP_RADIUS_MILES,
  IMPACT_MAP_REFRESH_MS,
} from "@/lib/impactMapLegistar";

const KINDS: Array<ImpactPinKind | "all"> = [
  "all",
  "project",
  "volunteer",
  "housing",
  "funding-win",
];

const KIND_COLOR: Record<string, string> = {
  project: "bg-sky-500",
  volunteer: "bg-emerald-500",
  housing: "bg-amber-500",
  "funding-win": "bg-violet-500",
  "pro-youth": "bg-rose-500 ring-2 ring-amber-400",
};

export default function ImpactMap() {
  const [, navigate] = useLocation();
  const { location, locationLabel, setLocationFromSuggestion, isLoading } = useLocationContext();
  const [kind, setKind] = useState<ImpactPinKind | "all">("all");
  const [address, setAddress] = useState(
    () => location?.addressQuery || (location ? `${location.city}, ${location.state}` : ""),
  );
  const [addressFilterZip, setAddressFilterZip] = useState<string | null>(location?.zip ?? null);
  const [allPins, setAllPins] = useState<ImpactPin[]>([]);
  const [mapCenter, setMapCenter] = useState<{ lat: number; lng: number } | null>(null);
  const [loadingPins, setLoadingPins] = useState(true);
  const [pinError, setPinError] = useState("");
  const [lastUpdated, setLastUpdated] = useState<Date | null>(null);
  const [sitesMatched, setSitesMatched] = useState(0);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [locationError, setLocationError] = useState("");
  const fetchGen = useRef(0);

  useEffect(() => {
    if (location?.addressQuery) setAddress(location.addressQuery);
    else if (location) setAddress(`${location.city}, ${location.state}`);
  }, [location?.addressQuery, location?.city, location?.state]);

  const loadPins = useCallback(async () => {
    const gen = ++fetchGen.current;
    setLoadingPins(true);
    setPinError("");
    try {
      if (addressFilterZip) {
        const result = await fetchNearbyLegistarImpactPins({
          zip: addressFilterZip,
          city: location?.city,
          state: location?.state,
          addressQuery: location?.addressQuery || address,
          radiusMiles: IMPACT_MAP_RADIUS_MILES,
        });
        if (gen !== fetchGen.current) return;
        setAllPins(result.pins);
        setMapCenter(result.center);
        setSitesMatched(result.sitesMatched);
        if (!result.pins.length) {
          setPinError(
            `No upcoming Legistar meetings within ${IMPACT_MAP_RADIUS_MILES} miles — PRO Youth is still on the map. Try Show all or another city.`,
          );
        }
      } else {
        const pins = await fetchAllLegistarImpactPins();
        if (gen !== fetchGen.current) return;
        setAllPins(pins);
        setMapCenter(null);
        setSitesMatched(new Set(pins.map((p) => p.legistarClient).filter(Boolean)).size);
      }
      setLastUpdated(new Date());
    } catch (err) {
      if (gen !== fetchGen.current) return;
      setPinError(err instanceof Error ? err.message : "Could not load Legistar meetings.");
      setAllPins([]);
    } finally {
      if (gen === fetchGen.current) setLoadingPins(false);
    }
  }, [addressFilterZip, location?.city, location?.state, location?.addressQuery, address]);

  useEffect(() => {
    void loadPins();
    const timer = window.setInterval(() => void loadPins(), IMPACT_MAP_REFRESH_MS);
    return () => window.clearInterval(timer);
  }, [loadPins]);

  const pins: ImpactPin[] = useMemo(() => {
    const proYouth = buildProYouthFeaturedPins();
    return filterMapPins([...proYouth, ...allPins], kind);
  }, [allPins, kind]);

  useEffect(() => {
    if (!pins.length) {
      setSelectedId(null);
      return;
    }
    if (!selectedId || !pins.some((p) => p.id === selectedId)) {
      setSelectedId(pins[0].id);
    }
  }, [pins, selectedId]);

  const selected = pins.find((p) => p.id === selectedId) || pins[0] || null;

  const onSelect = useCallback((id: string) => setSelectedId(id), []);

  const impactToolContext = useMemo(() => {
    const lines = [
      `Data: live Legistar public meetings (refreshed every ${IMPACT_MAP_REFRESH_MS / 60000} min).`,
      `Filter: ${kind === "all" ? "all meeting types" : kind}.`,
      addressFilterZip
        ? `Address filter: within ${IMPACT_MAP_RADIUS_MILES} mi of ${locationLabel || addressFilterZip} (${sitesMatched} Legistar cities).`
        : "Address filter: off — showing attendable meetings nationwide.",
      `Pins visible: ${pins.length} of ${allPins.length} loaded.`,
    ];
    if (selected) {
      lines.push(
        `Selected: ${selected.title} · ${selected.city}${selected.state ? `, ${selected.state}` : ""} — ${selected.summary}`,
      );
    }
    return lines.join("\n");
  }, [kind, addressFilterZip, locationLabel, sitesMatched, pins.length, allPins.length, selected]);

  const headerSubtitle = addressFilterZip
    ? `Live Legistar meetings + venues within ${IMPACT_MAP_RADIUS_MILES} mi${locationLabel ? ` of ${locationLabel}` : ""}`
    : "Live Legistar public meetings nationwide — real addresses, auto-refresh";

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
          <MapPin size={24} />
          <h1 className="text-xl font-bold">Impact Map</h1>
        </div>
        <p className="text-sm opacity-90 pl-10">{headerSubtitle}</p>
        {lastUpdated && (
          <p className="text-[11px] opacity-75 pl-10 mt-0.5">
            Updated {lastUpdated.toLocaleTimeString()} · auto-refresh every {IMPACT_MAP_REFRESH_MS / 60000} min
          </p>
        )}
      </div>

      <div className="p-4 space-y-4">
        <div className="civic-card border border-primary/20 bg-primary/5 space-y-2">
          <p className="text-sm font-semibold">Attendable public meetings (Legistar)</p>
          <p className="text-xs text-muted-foreground leading-relaxed">
            Each pin is a live city or county meeting you can attend — geocoded from Legistar venue
            addresses across the USA. Filter by any US address to see meetings surrounding that area.
          </p>
          <div className="flex flex-wrap gap-2 pt-1">
            <Button size="sm" variant="outline" onClick={() => navigate("/connections")}>
              <Handshake size={12} className="mr-1" /> Connections
            </Button>
            <Button size="sm" variant="outline" onClick={() => navigate("/funding")}>
              <DollarSign size={12} className="mr-1" /> Funding
            </Button>
            <Button size="sm" variant="outline" disabled={loadingPins} onClick={() => void loadPins()}>
              {loadingPins ? (
                <Loader2 size={12} className="mr-1 animate-spin" />
              ) : (
                <RefreshCw size={12} className="mr-1" />
              )}
              Refresh now
            </Button>
          </div>
        </div>

        <div className="flex gap-2 overflow-x-auto pb-1">
          {KINDS.map((k) => (
            <button
              key={k}
              type="button"
              onClick={() => setKind(k)}
              className={`px-3 py-1 rounded-full text-xs font-medium whitespace-nowrap capitalize ${
                kind === k
                  ? "bg-primary text-white"
                  : "bg-gray-100 dark:bg-gray-800 text-muted-foreground"
              }`}
            >
              {k === "all" ? "All" : k.replace("-", " ")}
            </button>
          ))}
        </div>

        <div className="civic-card space-y-2">
          <p className="text-sm font-medium flex items-center gap-1">
            <MapPin size={14} /> Filter by address
          </p>
          <LocationAddressInput
            value={address}
            onChange={(v) => {
              setAddress(v);
              setLocationError("");
              if (!v.trim()) setAddressFilterZip(null);
            }}
            onSelectSuggestion={(s) => {
              void (async () => {
                setLocationError("");
                setAddress(s.query);
                const ok = await setLocationFromSuggestion(s);
                if (!ok) {
                  setLocationError("Couldn’t save that place.");
                  return;
                }
                const saved = loadUserLocation();
                setAddressFilterZip(saved?.zip || s.zip || null);
              })();
            }}
            placeholder="City or street address"
            inputClassName="text-sm h-11"
            disabled={isLoading}
          />
          {locationError && <p className="text-xs text-destructive">{locationError}</p>}
          <div className="flex items-center justify-between gap-2">
            <p className="text-xs text-muted-foreground">
              {addressFilterZip
                ? `Showing Legistar meetings within ${IMPACT_MAP_RADIUS_MILES} mi of your address.`
                : "No address filter — nationwide Legistar meetings + PRO Youth HQ."}
            </p>
            {addressFilterZip && (
              <Button
                size="sm"
                variant="ghost"
                className="h-7 text-xs shrink-0"
                onClick={() => setAddressFilterZip(null)}
              >
                Show all
              </Button>
            )}
          </div>
        </div>

        {pinError && !loadingPins && (
          <p className="text-xs text-amber-800 bg-amber-50 border border-amber-200 rounded-lg px-3 py-2">
            {pinError}
          </p>
        )}

        <div className="civic-card p-0 overflow-hidden relative">
          {loadingPins && (
            <div className="absolute inset-0 z-[600] flex items-center justify-center bg-white/70 dark:bg-black/40">
              <Loader2 className="animate-spin text-primary" size={28} />
            </div>
          )}
          <ImpactMapCanvas
            pins={pins}
            selectedId={selected?.id || null}
            onSelect={onSelect}
            center={mapCenter}
            userLocation={
              addressFilterZip && mapCenter
                ? {
                    lat: mapCenter.lat,
                    lng: mapCenter.lng,
                    label: locationLabel || address,
                  }
                : null
            }
            radiusMiles={addressFilterZip ? IMPACT_MAP_RADIUS_MILES : undefined}
          />
          {selected && (
            <div className="p-3 border-t space-y-2">
              <p className="font-medium text-sm">{selected.title}</p>
              <p className="text-[11px] text-muted-foreground capitalize">
                {selected.kind.replace("-", " ")} · {selected.city}
                {selected.state ? `, ${selected.state}` : ""}
                {selected.org ? ` · ${selected.org}` : ""}
              </p>
              {selected.venue && (
                <p className="text-xs text-muted-foreground">{selected.venue}</p>
              )}
              {(selected.eventDate || selected.eventTime) && (
                <p className="text-xs font-medium text-primary">
                  {[selected.eventDate, selected.eventTime].filter(Boolean).join(" · ")}
                </p>
              )}
              <p className="text-xs leading-relaxed">{selected.summary}</p>
              <div className="flex flex-wrap gap-2 pt-1">
                {selected.source === "pro-youth" && (
                  <Button size="sm" variant="outline" onClick={() => navigate("/connections")}>
                    <Handshake size={12} className="mr-1" /> Youth Connections
                  </Button>
                )}
                {selected.url && (
                  <a href={selected.url} target="_blank" rel="noopener noreferrer">
                    <Button size="sm" variant="default">
                      <ExternalLink size={12} className="mr-1" /> Agenda on Legistar
                    </Button>
                  </a>
                )}
                <a href={googleMapsUrl(selected)} target="_blank" rel="noopener noreferrer">
                  <Button size="sm" variant="outline">
                    <ExternalLink size={12} className="mr-1" /> Google Maps
                  </Button>
                </a>
                <a href={appleMapsUrl(selected)} target="_blank" rel="noopener noreferrer">
                  <Button size="sm" variant="outline">
                    <ExternalLink size={12} className="mr-1" /> Apple Maps
                  </Button>
                </a>
              </div>
            </div>
          )}
        </div>

        <h3 className="font-bold text-sm">
          Meetings ({pins.length}
          {addressFilterZip ? ` near you` : " nationwide"})
        </h3>
        {pins.length === 0 && !loadingPins ? (
          <div className="civic-card text-center py-8">
            <p className="text-sm text-muted-foreground">
              No Legistar meetings match this filter. Try another category, Show all, or a major city address.
            </p>
          </div>
        ) : (
          pins.slice(0, 40).map((pin) => (
            <button
              key={pin.id}
              type="button"
              onClick={() => setSelectedId(pin.id)}
              className={`civic-card w-full text-left space-y-1 ${
                selected?.id === pin.id ? "ring-2 ring-primary/40" : ""
              }`}
            >
              <div className="flex items-center gap-2">
                <span
                  className={`w-2.5 h-2.5 rounded-full shrink-0 ${KIND_COLOR[pin.kind] || "bg-primary"}`}
                />
                <p className={`font-medium text-sm ${pin.featured ? "text-rose-700" : ""}`}>
                  {pin.title}
                </p>
              </div>
              <p className="text-xs text-muted-foreground">
                {pin.city}
                {pin.state ? `, ${pin.state}` : ""}
                {pin.eventDate ? ` · ${pin.eventDate}` : ""}
                {typeof pin.distanceMiles === "number" ? ` · ${pin.distanceMiles.toFixed(0)} mi` : ""}
              </p>
              <p className="text-xs line-clamp-2">{pin.summary}</p>
            </button>
          ))
        )}
        {pins.length > 40 && (
          <p className="text-xs text-muted-foreground text-center">
            Showing 40 of {pins.length} meetings — use the map to explore more.
          </p>
        )}

        <CivicAcademyThinkDeeper
          topic="attending public meetings near me"
          slideContent="Impact Map plots live Legistar public meetings you can attend — filtered by address or nationwide."
          activityType="impact map"
          coachingFocus="Help the student pick one meeting to attend, prepare a comment, and connect it to civic learning."
          toolContext={impactToolContext}
        />
      </div>
    </div>
  );
}
