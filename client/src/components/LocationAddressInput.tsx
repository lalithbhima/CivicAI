import { useEffect, useId, useRef, useState } from "react";
import { Loader2, Building2, Home } from "lucide-react";
import { Input } from "@/components/ui/input";
import { suggestAddresses, type AddressSuggestion } from "@/lib/addressSuggest";
import { addressesEquivalent, bestMatchingSuggestion } from "@/lib/addressNormalize";
import { cn } from "@/lib/utils";

interface LocationAddressInputProps {
  value: string;
  onChange: (value: string) => void;
  onSelectSuggestion?: (suggestion: AddressSuggestion) => void;
  onSubmit?: () => void;
  placeholder?: string;
  className?: string;
  inputClassName?: string;
  autoFocus?: boolean;
  disabled?: boolean;
  variant?: "default" | "onboarding";
}

export default function LocationAddressInput({
  value,
  onChange,
  onSelectSuggestion,
  onSubmit,
  placeholder = "City or street address",
  className,
  inputClassName,
  autoFocus,
  disabled,
  variant = "default",
}: LocationAddressInputProps) {
  const listId = useId();
  const rootRef = useRef<HTMLDivElement>(null);
  const lockRef = useRef<string | null>(null);
  const reqIdRef = useRef(0);
  const seededLock = useRef(false);
  const [focused, setFocused] = useState(false);
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [suggestions, setSuggestions] = useState<AddressSuggestion[]>([]);
  const [highlight, setHighlight] = useState(0);
  const abortRef = useRef<AbortController | null>(null);

  // Pre-filled saved addresses (e.g. Settings) stay locked until the user edits
  useEffect(() => {
    if (seededLock.current) return;
    const q = value.trim();
    if (q.length >= 2) {
      lockRef.current = q;
      seededLock.current = true;
    }
  }, [value]);

  useEffect(() => {
    const q = value.trim();

    // Hidden unless the user is actively in the field
    if (!focused) {
      setOpen(false);
      setLoading(false);
      abortRef.current?.abort();
      return;
    }

    // After a real pick / saved location, don't re-query for the same value
    if (lockRef.current && addressesEquivalent(q, lockRef.current)) {
      setSuggestions([]);
      setOpen(false);
      setLoading(false);
      abortRef.current?.abort();
      return;
    }

    if (q.length < 2) {
      setSuggestions([]);
      setLoading(false);
      setOpen(false);
      return;
    }

    setLoading(true);
    abortRef.current?.abort();
    const ac = new AbortController();
    abortRef.current = ac;
    const reqId = ++reqIdRef.current;

    const timer = window.setTimeout(() => {
      void suggestAddresses(q, ac.signal).then((list) => {
        if (ac.signal.aborted || reqId !== reqIdRef.current) return;
        if (!focused || (lockRef.current && addressesEquivalent(q, lockRef.current))) {
          setSuggestions([]);
          setOpen(false);
          setLoading(false);
          return;
        }
        const looksLikeStreet = /^\s*\d/.test(q) || /\d/.test(q);
        const filtered = list.filter((s) =>
          looksLikeStreet ? s.kind === "address" : s.kind === "address" || s.kind === "city",
        );
        setSuggestions(filtered);
        setHighlight(0);
        setOpen(filtered.length > 0);
        setLoading(false);
      });
    }, 280);

    return () => {
      window.clearTimeout(timer);
      ac.abort();
    };
  }, [value, focused]);

  useEffect(() => {
    const onDoc = (e: MouseEvent) => {
      if (!rootRef.current?.contains(e.target as Node)) {
        setOpen(false);
        setFocused(false);
      }
    };
    document.addEventListener("mousedown", onDoc);
    return () => document.removeEventListener("mousedown", onDoc);
  }, []);

  const pick = (s: AddressSuggestion) => {
    const locked = s.query.trim();
    lockRef.current = locked;
    seededLock.current = true;
    reqIdRef.current += 1;
    abortRef.current?.abort();
    setOpen(false);
    setSuggestions([]);
    setLoading(false);
    onChange(s.query);
    onSelectSuggestion?.(s);
  };

  const submitWithBestMatch = async () => {
    const q = value.trim();
    if (q.length < 2) {
      onSubmit?.();
      return;
    }

    const fromCache = bestMatchingSuggestion(q, suggestions);
    if (fromCache) {
      pick(fromCache);
      onSubmit?.();
      return;
    }

    try {
      const list = await suggestAddresses(q);
      const match = bestMatchingSuggestion(q, list);
      if (match) {
        pick(match);
      }
    } catch {
      // Parent submit still runs with typed text; geocoders try normalized variants
    }
    onSubmit?.();
  };

  const onKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (open && suggestions.length > 0) {
      if (e.key === "ArrowDown") {
        e.preventDefault();
        setHighlight((h) => (h + 1) % suggestions.length);
        return;
      }
      if (e.key === "ArrowUp") {
        e.preventDefault();
        setHighlight((h) => (h - 1 + suggestions.length) % suggestions.length);
        return;
      }
      if (e.key === "Enter" && suggestions[highlight]) {
        e.preventDefault();
        pick(suggestions[highlight]);
        return;
      }
      if (e.key === "Escape") {
        setOpen(false);
        return;
      }
    }
    if (e.key === "Enter" && !open) {
      e.preventDefault();
      void submitWithBestMatch();
    }
  };

  const dropdownBg =
    variant === "onboarding"
      ? "bg-white text-gray-900 border-white/40 shadow-xl"
      : "bg-popover text-popover-foreground border-border shadow-lg";

  return (
    <div ref={rootRef} className={cn("relative w-full", className)}>
      <div className="relative">
        <Input
          value={value}
          disabled={disabled}
          autoFocus={autoFocus}
          placeholder={placeholder}
          autoComplete="off"
          role="combobox"
          aria-expanded={open}
          aria-controls={listId}
          aria-autocomplete="list"
          className={inputClassName}
          onChange={(e) => {
            lockRef.current = null;
            onChange(e.target.value);
          }}
          onFocus={() => setFocused(true)}
          onBlur={() => {
            // Delay so suggestion mousedown can fire first
            window.setTimeout(() => {
              if (!rootRef.current?.contains(document.activeElement)) {
                setFocused(false);
                setOpen(false);
              }
            }, 150);
          }}
          onKeyDown={onKeyDown}
        />
        {loading && focused && (
          <Loader2
            size={14}
            className="absolute right-3 top-1/2 -translate-y-1/2 animate-spin text-muted-foreground pointer-events-none"
          />
        )}
      </div>

      {focused && open && suggestions.length > 0 && (
        <ul
          id={listId}
          role="listbox"
          className={cn(
            "absolute z-50 mt-1 w-full max-h-56 overflow-y-auto rounded-xl border py-1",
            dropdownBg,
          )}
        >
          {suggestions.map((s, i) => {
            const Icon = s.kind === "address" ? Home : Building2;
            return (
              <li key={s.id} role="option" aria-selected={i === highlight}>
                <button
                  type="button"
                  className={cn(
                    "w-full flex items-start gap-2 px-3 py-2 text-left text-sm hover:bg-primary/10",
                    i === highlight && "bg-primary/15",
                  )}
                  onMouseEnter={() => setHighlight(i)}
                  onMouseDown={(e) => {
                    e.preventDefault();
                    pick(s);
                  }}
                >
                  <Icon size={14} className="mt-0.5 shrink-0 text-primary" />
                  <span className="min-w-0">
                    <span className="block font-medium leading-snug">{s.label}</span>
                  </span>
                </button>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
