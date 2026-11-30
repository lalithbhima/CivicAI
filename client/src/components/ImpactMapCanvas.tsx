import { useEffect, useRef } from "react";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import type { ImpactPin, ImpactPinKind } from "@/data/impactMapData";

const KIND_HEX: Record<ImpactPinKind, string> = {
  project: "#0ea5e9",
  volunteer: "#10b981",
  housing: "#f59e0b",
  "funding-win": "#8b5cf6",
  "pro-youth": "#e11d48",
};

/** Classic map pin for the user's entered address */
const USER_LOCATION_PIN_BODY = "#e57373";
const USER_LOCATION_PIN_HOLE = "#5c3a32";

function userLocationPinSvg(width = 36, height = 44): string {
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 36 44" aria-hidden="true">
    <path d="M18 0C8.06 0 0 8.06 0 18c0 13.5 18 26 18 26s18-12.5 18-26C36 8.06 27.94 0 18 0z" fill="${USER_LOCATION_PIN_BODY}"/>
    <circle cx="18" cy="17" r="7" fill="${USER_LOCATION_PIN_HOLE}"/>
  </svg>`;
}

function leafletUserLocationIcon() {
  const w = 36;
  const h = 44;
  return L.divIcon({
    className: "civicai-user-location-pin",
    html: `<div style="line-height:0;filter:drop-shadow(0 2px 5px rgba(0,0,0,.35))">${userLocationPinSvg()}</div>`,
    iconSize: [w, h],
    iconAnchor: [w / 2, h],
  });
}

function googleUserLocationIcon() {
  const w = 36;
  const h = 44;
  return {
    url: "data:image/svg+xml;charset=UTF-8," + encodeURIComponent(userLocationPinSvg(w, h)),
    scaledSize: { width: w, height: h },
    anchor: { x: w / 2, y: h },
  };
}

function markerIcon(kind: ImpactPinKind, active: boolean, featured?: boolean) {
  const isProYouth = kind === "pro-youth" || featured;
  const color = KIND_HEX[kind] || "#7c3aed";

  if (isProYouth || active) {
    const size = isProYouth ? 40 : 36;
    const core = isProYouth ? 20 : 18;
    const ring = isProYouth ? "#f59e0b" : "#0f172a";
    return L.divIcon({
      className: `civicai-impact-pin ${active ? "civicai-impact-pin-active" : ""} ${isProYouth ? "civicai-impact-pin-pro" : ""}`,
      html: `<div style="
        width:${size}px;height:${size}px;display:flex;align-items:center;justify-content:center;
        filter:drop-shadow(0 3px 10px rgba(0,0,0,.5));
      ">
        <div style="
          width:${size - 2}px;height:${size - 2}px;border-radius:9999px;
          background:#fff;
          border:3px solid ${ring};
          display:flex;align-items:center;justify-content:center;
          box-shadow:0 0 0 ${isProYouth ? 5 : 4}px rgba(255,255,255,.95);
        ">
          <div style="
            width:${core}px;height:${core}px;border-radius:9999px;
            background:${color};
            border:2px solid #fff;
          "></div>
        </div>
      </div>`,
      iconSize: [size, size],
      iconAnchor: [size / 2, size / 2],
    });
  }

  return L.divIcon({
    className: "civicai-impact-pin",
    html: `<div style="
      width:14px;height:14px;border-radius:9999px;
      background:${color};border:2px solid #fff;
      box-shadow:0 1px 4px rgba(0,0,0,.4);
    "></div>`,
    iconSize: [14, 14],
    iconAnchor: [7, 7],
  });
}

type GoogleMapsNs = {
  maps: {
    Map: new (el: HTMLElement, opts: Record<string, unknown>) => {
      setCenter: (c: { lat: number; lng: number }) => void;
      setZoom: (z: number) => void;
      fitBounds: (b: unknown, padding?: number) => void;
    };
    Marker: new (opts: Record<string, unknown>) => {
      addListener: (event: string, fn: () => void) => void;
      setMap: (map: unknown) => void;
    };
    LatLngBounds: new () => {
      extend: (c: { lat: number; lng: number }) => void;
    };
    SymbolPath: { CIRCLE: unknown };
  };
};

declare global {
  interface Window {
    google?: GoogleMapsNs;
  }
}

type Props = {
  pins: ImpactPin[];
  selectedId: string | null;
  onSelect: (id: string) => void;
  /** When address filter is active — center map here */
  center?: { lat: number; lng: number } | null;
  /** Geocoded address from the filter input — shown with the user-location pin */
  userLocation?: { lat: number; lng: number; label?: string } | null;
  /** Optional radius ring context (miles) for zoom level */
  radiusMiles?: number;
};

/**
 * Real interactive map:
 * - Google Maps JS when VITE_GOOGLE_MAPS_API_KEY is set
 * - Leaflet + OpenStreetMap otherwise (still real geography / tiles)
 */
export default function ImpactMapCanvas({
  pins,
  selectedId,
  onSelect,
  center,
  userLocation,
  radiusMiles,
}: Props) {
  const containerRef = useRef<HTMLDivElement>(null);
  const googleKey = (import.meta.env.VITE_GOOGLE_MAPS_API_KEY as string | undefined)?.trim();

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;

    let cancelled = false;
    let cleanup: (() => void) | undefined;

    const defaultUS = { lat: 39.8283, lng: -98.5795 };
    const fallbackCenter = center || defaultUS;
    const fallbackZoom = center ? (radiusMiles && radiusMiles >= 80 ? 8 : 10) : pins.length ? 5 : 4;

    const runLeaflet = () => {
      el.innerHTML = "";
      const map = L.map(el, {
        scrollWheelZoom: true,
        zoomControl: true,
      });
      L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
        attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>',
        maxZoom: 19,
      }).addTo(map);

      const layer = L.layerGroup().addTo(map);
      const bounds = L.latLngBounds([]);

      if (userLocation) {
        L.marker([userLocation.lat, userLocation.lng], {
          icon: leafletUserLocationIcon(),
          title: userLocation.label || "Your address",
          zIndexOffset: 2500,
          interactive: false,
        }).addTo(layer);
        bounds.extend([userLocation.lat, userLocation.lng]);
      }

      for (const pin of pins) {
        const active = pin.id === selectedId;
        const m = L.marker([pin.lat, pin.lng], {
          icon: markerIcon(pin.kind, active, pin.featured),
          title: pin.title,
          zIndexOffset: active ? 2000 : pin.featured ? 1500 : 0,
          riseOnHover: true,
        });
        m.on("click", () => onSelect(pin.id));
        m.addTo(layer);
        bounds.extend([pin.lat, pin.lng]);
      }
      if (pins.length === 1 && !userLocation) {
        map.setView([pins[0].lat, pins[0].lng], 12);
      } else if ((pins.length > 1 || userLocation) && bounds.isValid()) {
        map.fitBounds(bounds.pad(center ? 0.12 : 0.08));
      } else if (center) {
        map.setView([center.lat, center.lng], fallbackZoom);
      } else {
        map.setView([fallbackCenter.lat, fallbackCenter.lng], fallbackZoom);
      }
      setTimeout(() => map.invalidateSize(), 80);
      return () => {
        map.remove();
      };
    };

    const runGoogle = async (): Promise<() => void> => {
      if (!googleKey) return runLeaflet();
      try {
        await loadGoogleMaps(googleKey);
      } catch {
        return runLeaflet();
      }
      if (cancelled || !el || !window.google?.maps) return runLeaflet();

      el.innerHTML = "";
      const g = window.google;
      const defaultUS = { lat: 39.8283, lng: -98.5795 };
      const fallbackCenter = center || defaultUS;
      const fallbackZoom = center ? (radiusMiles && radiusMiles >= 80 ? 8 : 10) : pins.length ? 5 : 4;
      const map = new g.maps.Map(el, {
        center: fallbackCenter,
        zoom: fallbackZoom,
        mapTypeControl: false,
        streetViewControl: false,
        fullscreenControl: true,
      });

      const markers: Array<{ setMap: (map: unknown) => void }> = [];
      const bounds = new g.maps.LatLngBounds();

      if (userLocation) {
        const userMarker = new g.maps.Marker({
          map,
          position: { lat: userLocation.lat, lng: userLocation.lng },
          title: userLocation.label || "Your address",
          zIndex: 2500,
          clickable: false,
          icon: googleUserLocationIcon(),
        });
        markers.push(userMarker);
        bounds.extend({ lat: userLocation.lat, lng: userLocation.lng });
      }

      for (const pin of pins) {
        const active = pin.id === selectedId;
        const isProYouth = pin.kind === "pro-youth" || pin.featured;
        const color = KIND_HEX[pin.kind] || "#7c3aed";
        const marker = new g.maps.Marker({
          map,
          position: { lat: pin.lat, lng: pin.lng },
          title: pin.title,
          zIndex: active ? 2000 : isProYouth ? 1500 : 1,
          icon: active || isProYouth
            ? {
                url:
                  "data:image/svg+xml;charset=UTF-8," +
                  encodeURIComponent(
                    `<svg xmlns="http://www.w3.org/2000/svg" width="${isProYouth ? 44 : 40}" height="${isProYouth ? 44 : 40}" viewBox="0 0 44 44">
                      <circle cx="22" cy="22" r="20" fill="#fff" stroke="${isProYouth ? "#f59e0b" : "#0f172a"}" stroke-width="3"/>
                      <circle cx="22" cy="22" r="${isProYouth ? 11 : 9}" fill="${color}" stroke="#fff" stroke-width="2"/>
                    </svg>`,
                  ),
                scaledSize: { width: isProYouth ? 44 : 40, height: isProYouth ? 44 : 40 },
                anchor: { x: isProYouth ? 22 : 20, y: isProYouth ? 22 : 20 },
              }
            : {
                path: g.maps.SymbolPath.CIRCLE,
                scale: 8,
                fillColor: color,
                fillOpacity: 1,
                strokeColor: "#ffffff",
                strokeWeight: 2,
              },
        });
        marker.addListener("click", () => onSelect(pin.id));
        markers.push(marker);
        bounds.extend({ lat: pin.lat, lng: pin.lng });
      }

      if (pins.length === 1 && !userLocation) {
        map.setCenter({ lat: pins[0].lat, lng: pins[0].lng });
        map.setZoom(12);
      } else if (pins.length > 1 || userLocation) {
        map.fitBounds(bounds, center ? 56 : 48);
      } else if (center) {
        map.setCenter(center);
        map.setZoom(fallbackZoom);
      }

      return () => {
        markers.forEach((m) => m.setMap(null));
      };
    };

    void (async () => {
      cleanup = await runGoogle();
    })();

    return () => {
      cancelled = true;
      cleanup?.();
    };
  }, [pins, selectedId, onSelect, googleKey, center, userLocation, radiusMiles]);

  return (
    <div className="relative h-72 w-full">
      <style>{`
        .civicai-impact-pin {
          background: transparent !important;
          border: none !important;
        }
        .civicai-impact-pin-active {
          z-index: 2000 !important;
        }
        .civicai-impact-pin-pro {
          z-index: 1500 !important;
        }
        .civicai-user-location-pin {
          background: transparent !important;
          border: none !important;
          z-index: 2500 !important;
        }
      `}</style>
      <div ref={containerRef} className="absolute inset-0 z-0 bg-muted/30" />
      <div className="absolute top-2 left-2 z-[500] text-[10px] bg-white/90 rounded px-1.5 py-0.5 text-muted-foreground shadow">
        {googleKey ? "Google Maps" : "Interactive map"} · Legistar · {pins.length} meeting
        {pins.length === 1 ? "" : "s"}
      </div>
      {pins.length === 0 && (
        <div className="absolute inset-0 z-[500] flex items-center justify-center pointer-events-none">
          <p className="text-sm text-muted-foreground bg-white/90 px-3 py-2 rounded-lg shadow">
            No pins match this filter
          </p>
        </div>
      )}
    </div>
  );
}

let googleLoadPromise: Promise<void> | null = null;

function loadGoogleMaps(apiKey: string): Promise<void> {
  if (window.google?.maps) return Promise.resolve();
  if (googleLoadPromise) return googleLoadPromise;
  googleLoadPromise = new Promise((resolve, reject) => {
    const existing = document.querySelector<HTMLScriptElement>("script[data-civicai-gmaps]");
    if (existing) {
      existing.addEventListener("load", () => resolve());
      existing.addEventListener("error", () => reject(new Error("Google Maps failed to load")));
      return;
    }
    const script = document.createElement("script");
    script.src = `https://maps.googleapis.com/maps/api/js?key=${encodeURIComponent(apiKey)}`;
    script.async = true;
    script.defer = true;
    script.dataset.civicaiGmaps = "1";
    script.onload = () => resolve();
    script.onerror = () => {
      googleLoadPromise = null;
      reject(new Error("Google Maps failed to load"));
    };
    document.head.appendChild(script);
  });
  return googleLoadPromise;
}
