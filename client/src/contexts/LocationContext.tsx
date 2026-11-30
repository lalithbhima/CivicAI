import { createContext, useContext, useState, useCallback, useEffect, type ReactNode } from "react";
import {
  loadUserLocation,
  saveUserLocation,
  lookupZip,
  lookupAddress,
  lookupCityRegion,
  buildRegionLabel,
  formatLocationLabel,
  type UserLocation,
} from "@/lib/userLocation";
import type { AddressSuggestion } from "@/lib/addressSuggest";

interface LocationContextType {
  location: UserLocation | null;
  locationLabel: string;
  isLoading: boolean;
  /** Keep for internal geocoding (Officials, events radius, etc.) */
  setLocationByZip: (zip: string) => Promise<boolean>;
  /** Free-text city/address; resolved internally */
  setLocationByAddress: (query: string) => Promise<boolean>;
  /** Dropdown pick — replace saved location immediately */
  setLocationFromSuggestion: (suggestion: AddressSuggestion) => Promise<boolean>;
  clearLocation: () => void;
  showLocationPrompt: boolean;
  dismissLocationPrompt: () => void;
  requestLocationPrompt: () => void;
}

const LocationContext = createContext<LocationContextType | undefined>(undefined);

export function LocationProvider({ children }: { children: ReactNode }) {
  const [location, setLocation] = useState<UserLocation | null>(() => loadUserLocation());
  const [isLoading, setIsLoading] = useState(false);
  const [showLocationPrompt, setShowLocationPrompt] = useState(false);
  const [promptChecked, setPromptChecked] = useState(false);

  useEffect(() => {
    if (!promptChecked) {
      setShowLocationPrompt(!loadUserLocation());
      setPromptChecked(true);
    }
  }, [promptChecked]);

  const applyResolved = useCallback(
    (resolved: Omit<UserLocation, "regionLabel"> & { addressQuery?: string }) => {
      const next: UserLocation = {
        zip: resolved.zip,
        city: resolved.city,
        state: resolved.state,
        regionLabel: buildRegionLabel(resolved.city, resolved.state),
        addressQuery: resolved.addressQuery,
      };
      saveUserLocation(next);
      setLocation(next);
      setShowLocationPrompt(false);
      return true;
    },
    [],
  );

  const setLocationByZip = useCallback(
    async (zip: string): Promise<boolean> => {
      setIsLoading(true);
      try {
        const resolved = await lookupZip(zip);
        if (!resolved) return false;
        return applyResolved(resolved);
      } finally {
        setIsLoading(false);
      }
    },
    [applyResolved],
  );

  const setLocationByAddress = useCallback(
    async (query: string): Promise<boolean> => {
      setIsLoading(true);
      try {
        const resolved = await lookupAddress(query);
        if (!resolved) return false;
        return applyResolved(resolved);
      } finally {
        setIsLoading(false);
      }
    },
    [applyResolved],
  );

  const setLocationFromSuggestion = useCallback(
    async (suggestion: AddressSuggestion): Promise<boolean> => {
      setIsLoading(true);
      try {
        if (suggestion.city && suggestion.state) {
          if (suggestion.zip && suggestion.zip.length === 5) {
            return applyResolved({
              zip: suggestion.zip,
              city: suggestion.city,
              state: suggestion.state,
              addressQuery: suggestion.query,
            });
          }
          const byCity = await lookupCityRegion(suggestion.city, suggestion.state);
          if (byCity) {
            return applyResolved({ ...byCity, addressQuery: suggestion.query });
          }
        }
        if (suggestion.zip && suggestion.zip.length === 5) {
          const byZip = await lookupZip(suggestion.zip);
          if (!byZip) return false;
          return applyResolved({ ...byZip, addressQuery: suggestion.query });
        }
        const resolved = await lookupAddress(suggestion.query);
        if (!resolved) return false;
        return applyResolved({ ...resolved, addressQuery: suggestion.query });
      } finally {
        setIsLoading(false);
      }
    },
    [applyResolved],
  );

  const clearLocation = useCallback(() => {
    setLocation(null);
    localStorage.removeItem("civicai-user-location");
    setShowLocationPrompt(true);
  }, []);

  const dismissLocationPrompt = useCallback(() => {
    setShowLocationPrompt(false);
  }, []);

  const requestLocationPrompt = useCallback(() => {
    setShowLocationPrompt(true);
  }, []);

  return (
    <LocationContext.Provider
      value={{
        location,
        locationLabel: location ? formatLocationLabel(location) : "",
        isLoading,
        setLocationByZip,
        setLocationByAddress,
        setLocationFromSuggestion,
        clearLocation,
        showLocationPrompt,
        dismissLocationPrompt,
        requestLocationPrompt,
      }}
    >
      {children}
    </LocationContext.Provider>
  );
}

export function useLocationContext() {
  const ctx = useContext(LocationContext);
  if (!ctx) throw new Error("useLocationContext must be used within LocationProvider");
  return ctx;
}
