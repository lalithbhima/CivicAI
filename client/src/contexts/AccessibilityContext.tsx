import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import { useAuth } from "@/contexts/AuthContext";
import {
  applyAccessibilityToDocument,
  DEFAULT_ACCESSIBILITY_PREFS,
  loadAccessibilityPrefs,
  saveAccessibilityPrefs,
  type AccessibilityPrefs,
} from "@/lib/accessibilityPrefs";

interface AccessibilityContextType {
  prefs: AccessibilityPrefs;
  setPrefs: (next: Partial<AccessibilityPrefs>) => void;
  resetPrefs: () => void;
}

const AccessibilityContext = createContext<AccessibilityContextType | undefined>(undefined);

export function AccessibilityProvider({ children }: { children: ReactNode }) {
  const { firebaseUser } = useAuth();
  const uid = firebaseUser?.uid;
  const [prefs, setPrefsState] = useState<AccessibilityPrefs>(() =>
    loadAccessibilityPrefs(uid),
  );

  useEffect(() => {
    const loaded = loadAccessibilityPrefs(uid);
    setPrefsState(loaded);
    applyAccessibilityToDocument(loaded);
  }, [uid]);

  useEffect(() => {
    applyAccessibilityToDocument(prefs);
  }, [prefs]);

  const setPrefs = useCallback(
    (next: Partial<AccessibilityPrefs>) => {
      setPrefsState((prev) => {
        const merged = { ...prev, ...next };
        saveAccessibilityPrefs(merged, uid);
        applyAccessibilityToDocument(merged);
        return merged;
      });
    },
    [uid],
  );

  const resetPrefs = useCallback(() => {
    const fresh = { ...DEFAULT_ACCESSIBILITY_PREFS };
    saveAccessibilityPrefs(fresh, uid);
    applyAccessibilityToDocument(fresh);
    setPrefsState(fresh);
  }, [uid]);

  const value = useMemo(
    () => ({ prefs, setPrefs, resetPrefs }),
    [prefs, setPrefs, resetPrefs],
  );

  return (
    <AccessibilityContext.Provider value={value}>{children}</AccessibilityContext.Provider>
  );
}

export function useAccessibility(): AccessibilityContextType {
  const ctx = useContext(AccessibilityContext);
  if (!ctx) {
    return {
      prefs: DEFAULT_ACCESSIBILITY_PREFS,
      setPrefs: (next) => {
        const merged = { ...DEFAULT_ACCESSIBILITY_PREFS, ...next };
        try {
          saveAccessibilityPrefs(merged, undefined);
        } catch {
          /* ignore */
        }
        applyAccessibilityToDocument(merged);
      },
      resetPrefs: () => applyAccessibilityToDocument(DEFAULT_ACCESSIBILITY_PREFS),
    };
  }
  return ctx;
}
