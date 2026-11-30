import { useCallback, useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { AnimatePresence, motion } from "framer-motion";
import { Loader2, Mic, MicOff, Volume2, X } from "lucide-react";
import CivicOrb from "@/components/curriculum/CivicOrb";
import { chatWithGeminiStudio } from "@/lib/aiClient";
import {
  isSpeechRecognitionSupported,
  listenForSpeech,
} from "@/lib/speech";
import {
  browserSpeechSupported,
  preloadBrowserVoice,
  speakBrowserText,
  stopBrowserSpeak,
  unlockFreeTtsAudio,
} from "@/lib/browserSpeak";
import { stripAiFormatting } from "@shared/aiText";
import {
  buildTabGuideUserMessage,
  parseAreaTag,
  resolveOrbTarget,
  tipForAnchor,
  TAB_GUIDE_CONFIG,
  type TabGuideId,
  type TabOrbAnchor,
} from "@/lib/tabVoiceGuide";

interface Props {
  tab: TabGuideId;
}

interface Pos {
  x: number;
  y: number;
}

function clearFocusRings() {
  document.querySelectorAll("[data-tab-orb].tab-orb-focus").forEach((el) => {
    el.classList.remove("tab-orb-focus", "ring-2", "ring-secondary", "ring-offset-2", "rounded-xl");
  });
}

function queryOrb(anchor: TabOrbAnchor): HTMLElement | null {
  try {
    return document.querySelector(
      `[data-tab-orb="${CSS.escape(anchor)}"]`,
    ) as HTMLElement | null;
  } catch {
    return document.querySelector(`[data-tab-orb="${anchor}"]`) as HTMLElement | null;
  }
}

function focusAnchor(anchor: TabOrbAnchor) {
  clearFocusRings();
  const el = queryOrb(anchor);
  if (!el) return null;
  // Only auto-activate real tabs / filter chips (not every nested button)
  const role = el.getAttribute("role");
  const isTab = role === "tab";
  const isFilterChip =
    el.tagName === "BUTTON" &&
    (anchor.startsWith("cat-") ||
      el.getAttribute("data-tab-label")?.toLowerCase().includes("category") ||
      el.getAttribute("data-tab-label")?.toLowerCase().includes("tab"));
  if (isTab || isFilterChip) {
    el.click();
  }
  el.classList.add("tab-orb-focus", "ring-2", "ring-secondary", "ring-offset-2", "rounded-xl");
  el.scrollIntoView({ behavior: "smooth", block: "center", inline: "nearest" });
  return el;
}

function measureAnchor(anchor: TabOrbAnchor): Pos {
  const el = queryOrb(anchor);
  if (!el) return { x: 36, y: 120 };
  const r = el.getBoundingClientRect();
  // Point near the visual center-left of the target so the orb sits on it
  const x = Math.min(
    window.innerWidth - 110,
    Math.max(12, r.left + Math.min(36, Math.max(8, r.width * 0.12))),
  );
  const y = Math.min(
    window.innerHeight - 220,
    Math.max(72, r.top + Math.min(r.height * 0.4, 48)),
  );
  return { x, y };
}

/**
 * Screen guide: Gemini Flash-Lite text → move orb → Gemini AI Studio TTS (Kore).
 * Voice name is never shown — UI says CIVICAI only.
 */
export default function TabVoiceGuide({ tab }: Props) {
  const config = TAB_GUIDE_CONFIG[tab];
  const sttOk = isSpeechRecognitionSupported();

  const [sessionOpen, setSessionOpen] = useState(false);
  const [listening, setListening] = useState(false);
  const [thinking, setThinking] = useState(false);
  const [speaking, setSpeaking] = useState(false);
  const [bubble, setBubble] = useState("");
  const [heard, setHeard] = useState("");
  const [error, setError] = useState("");
  const [hearHint, setHearHint] = useState(false);
  const [voiceLoading, setVoiceLoading] = useState(false);
  const [areaLabel, setAreaLabel] = useState("");
  const [anchor, setAnchor] = useState<TabOrbAnchor>("guide");
  const [pos, setPos] = useState<Pos>({ x: 36, y: 120 });

  const lastAnswerRef = useRef("");
  const busyRef = useRef(false);
  const stopListenRef = useRef<(() => void) | null>(null);
  const stopSpeechRef = useRef<(() => void) | null>(null);

  const moveToAnchor = useCallback(
    (next: TabOrbAnchor) => {
      let resolved = next;
      let el = focusAnchor(next);
      if (!el) {
        resolved = resolveOrbTarget(tab, next);
        el = focusAnchor(resolved);
      }
      setAnchor(resolved);
      setAreaLabel(tipForAnchor(tab, resolved));
      const paint = () => setPos(measureAnchor(resolved));
      paint();
      // Remeasure after smooth scroll / tab switch layout
      window.requestAnimationFrame(paint);
      window.setTimeout(paint, 280);
      window.setTimeout(paint, 520);
    },
    [tab],
  );

  useEffect(() => {
    if (!sessionOpen) return;
    const onResize = () => setPos(measureAnchor(anchor));
    window.addEventListener("resize", onResize);
    window.addEventListener("scroll", onResize, true);
    return () => {
      window.removeEventListener("resize", onResize);
      window.removeEventListener("scroll", onResize, true);
    };
  }, [sessionOpen, anchor]);

  useEffect(() => {
    preloadBrowserVoice();
    return () => {
      stopSpeechRef.current?.();
      stopListenRef.current?.();
      stopBrowserSpeak();
      clearFocusRings();
    };
  }, []);

  /** Hear / orb: Google AI Studio TTS */
  const startSpeaking = useCallback((text: string) => {
    const spoken = text.replace(/\s+/g, " ").trim();
    if (!spoken) return;
    if (!browserSpeechSupported()) {
      setError("This browser cannot play audio.");
      return;
    }
    void unlockFreeTtsAudio();
    setSpeaking(false);
    setVoiceLoading(true);
    setError("");
    setHearHint(false);
    stopSpeechRef.current = speakBrowserText(spoken, {
      onLoading: (loading) => {
        setVoiceLoading(loading);
        if (loading) setSpeaking(false);
      },
      onStart: () => {
        setVoiceLoading(false);
        setSpeaking(true);
        setError("");
      },
      onEnd: () => {
        setSpeaking(false);
        setVoiceLoading(false);
      },
      onError: (reason) => {
        setSpeaking(false);
        setVoiceLoading(false);
        setHearHint(true);
        setError(`Voice failed: ${reason}. Tap Hear again.`);
      },
    });
  }, []);

  const stopAll = useCallback(() => {
    stopListenRef.current?.();
    stopListenRef.current = null;
    stopSpeechRef.current?.();
    stopSpeechRef.current = null;
    stopBrowserSpeak();
    setListening(false);
    setSpeaking(false);
    setThinking(false);
    busyRef.current = false;
  }, []);

  const endSession = useCallback(() => {
    stopAll();
    clearFocusRings();
    setSessionOpen(false);
    setHeard("");
    setError("");
    setHearHint(false);
    setBubble("");
    setAreaLabel("");
    setAnchor("guide");
    lastAnswerRef.current = "";
  }, [stopAll]);

  const ask = useCallback(
    async (question: string) => {
      const q = question.trim();
      if (!q || busyRef.current) return;
      busyRef.current = true;
      stopListenRef.current?.();
      stopListenRef.current = null;
      setListening(false);
      stopSpeechRef.current?.();
      stopBrowserSpeak();
      setSpeaking(false);
      setError("");
      setThinking(true);
      setHeard(q);
      setBubble("Thinking…");

      // Instant move from the question; refined after Gemini [AREA:…] tag
      moveToAnchor(resolveOrbTarget(tab, q));

      try {
        // Google AI Studio only — same Flash-Lite as AI Assistant, short reply
        const userMessage = buildTabGuideUserMessage(tab, q);
        const reply = await Promise.race([
          chatWithGeminiStudio(config.systemPrompt, userMessage, 0.4),
          new Promise<string>((_, reject) =>
            window.setTimeout(
              () => reject(new Error("Took too long — tap the mic and try again.")),
              12000,
            ),
          ),
        ]);
        const cleaned = stripAiFormatting(reply).trim();
        const { anchor: tagged, spoken } = parseAreaTag(cleaned);
        const text =
          spoken ||
          "I could not get an answer just now. Try asking again in a moment.";
        const target = resolveOrbTarget(tab, `${q} ${text}`, tagged);
        lastAnswerRef.current = text;
        setBubble(text);
        setThinking(false);
        busyRef.current = false;
        // Move orb to Gemini's area, then same voice flow as before
        moveToAnchor(target);
        startSpeaking(text);
      } catch (err) {
        const msg = err instanceof Error ? err.message : "Something went wrong.";
        setError(msg);
        setBubble("Sorry — I hit a snag. Tap the mic to try again.");
        setThinking(false);
        busyRef.current = false;
      }
    },
    [config.systemPrompt, moveToAnchor, startSpeaking, tab],
  );

  const startListening = useCallback(() => {
    if (!sttOk) {
      setError("Voice input needs Chrome (or a browser with speech recognition).");
      return;
    }
    stopSpeechRef.current?.();
    stopBrowserSpeak();
    setSpeaking(false);
    setError("");
    setHeard("");
    setListening(true);
    setBubble("Listening… ask your question.");
    stopListenRef.current = listenForSpeech(
      (text, isFinal) => {
        setHeard(text);
        setBubble(text || "Listening…");
        if (isFinal && text.trim()) {
          stopListenRef.current?.();
          stopListenRef.current = null;
          setListening(false);
          void ask(text);
        }
      },
      (err) => {
        setError(err);
        setListening(false);
        setBubble("Couldn’t hear you — tap the mic again.");
      },
    );
  }, [ask, sttOk]);

  const startSession = () => {
    stopListenRef.current?.();
    stopListenRef.current = null;
    setListening(false);
    setThinking(false);
    busyRef.current = false;
    void unlockFreeTtsAudio();
    setSessionOpen(true);
    setAnchor("guide");
    focusAnchor("guide");
    setPos(measureAnchor("guide"));
    setAreaLabel("Guide");
    setBubble(config.greeting);
    setHeard("");
    setError("");
    setHearHint(false);
    lastAnswerRef.current = config.greeting;
    startSpeaking(config.greeting);
  };

  const replayAnswer = () => {
    const text = lastAnswerRef.current || bubble;
    if (!text || text === "Thinking…" || text.startsWith("Listening")) return;
    setError("");
    setHearHint(false);
    startSpeaking(text);
  };

  const bubbleOnLeft = pos.x > (typeof window !== "undefined" ? window.innerWidth * 0.45 : 200);

  return (
    <>
      <div
        data-tab-orb="guide"
        className="mx-4 mt-3 mb-1 rounded-2xl border border-border/70 bg-muted/40 px-3 py-2.5 flex items-center gap-3"
      >
        <CivicOrb
          size="sm"
          speaking={speaking && sessionOpen}
          active={sessionOpen}
          onClick={() => {
            if (!sessionOpen) startSession();
            else if (listening) stopAll();
            else startListening();
          }}
          label={sessionOpen ? "Tap to listen" : "Start CIVICAI voice guide"}
          layoutId={`tab-voice-orb-${tab}`}
        />
        <div className="min-w-0 flex-1">
          <p className="text-sm font-semibold text-foreground">CIVICAI voice guide</p>
          <p className="text-[11px] text-muted-foreground leading-snug truncate">
            {sessionOpen
              ? listening
                ? "Listening…"
                : thinking
                  ? "Thinking…"
                  : speaking
                    ? `Speaking · at ${areaLabel || "this area"}`
                    : bubble && !bubble.startsWith("Listening")
                      ? "Tap Hear to replay"
                      : "Tap orb or mic to ask"
              : `Ask about this ${config.title} screen — tap the orb`}
          </p>
        </div>
        {sessionOpen && (
          <button
            type="button"
            onClick={endSession}
            className="h-8 w-8 rounded-full bg-muted flex items-center justify-center text-muted-foreground hover:text-foreground"
            aria-label="Close guide"
          >
            <X size={14} />
          </button>
        )}
      </div>

      {typeof document !== "undefined" &&
        createPortal(
          <AnimatePresence>
            {sessionOpen && (
              <div className="fixed inset-0 z-[60] pointer-events-none" aria-live="polite">
                <motion.div
                  className="absolute rounded-full pointer-events-none"
                  animate={{ x: pos.x - 70, y: pos.y - 70 }}
                  transition={{ type: "spring", stiffness: 120, damping: 18 }}
                  style={{
                    width: 220,
                    height: 220,
                    left: 0,
                    top: 0,
                    background:
                      "radial-gradient(circle, hsla(188,95%,43%,0.14) 0%, hsla(262,83%,58%,0.08) 40%, transparent 70%)",
                  }}
                />

                <motion.div
                  className="absolute pointer-events-auto"
                  initial={{ opacity: 0, scale: 0.8 }}
                  animate={{ opacity: 1, scale: 1, x: pos.x, y: pos.y }}
                  exit={{ opacity: 0, scale: 0.8 }}
                  transition={{ type: "spring", stiffness: 160, damping: 18 }}
                >
                  <div className="relative">
                    <CivicOrb
                      size="md"
                      speaking={speaking || listening}
                      active
                      onClick={() => {
                        if (listening) stopAll();
                        else startListening();
                      }}
                      label={listening ? "Stop listening" : "Ask with voice"}
                      layoutId={`tab-voice-orb-float-${tab}`}
                    />

                    <div
                      className={`absolute top-0 w-[min(260px,70vw)] ${
                        bubbleOnLeft ? "right-full mr-3" : "left-full ml-3"
                      }`}
                    >
                      <div className="rounded-2xl border border-border bg-background/95 backdrop-blur shadow-lg p-3">
                        <div className="flex items-center justify-between gap-2 mb-1">
                          <span className="text-[10px] font-semibold uppercase tracking-wide text-muted-foreground flex items-center gap-1">
                            {thinking ? (
                              <>
                                <Loader2 size={10} className="animate-spin" /> Thinking
                              </>
                            ) : listening ? (
                              <>
                                <Mic size={10} className="text-rose-500 animate-pulse" /> Listening
                              </>
                            ) : speaking ? (
                              <>
                                <Volume2 size={10} className="animate-pulse" /> Speaking
                              </>
                            ) : (
                              "CIVICAI"
                            )}
                          </span>
                          <div className="flex items-center gap-1">
                            <button
                              type="button"
                              onClick={replayAnswer}
                              className={`h-7 px-2.5 rounded-full text-[10px] font-semibold inline-flex items-center gap-1 ${
                                speaking
                                  ? "bg-secondary text-secondary-foreground animate-pulse"
                                  : "bg-secondary text-secondary-foreground"
                              }`}
                              aria-label="Replay answer aloud"
                              title="Hear CIVICAI"
                            >
                              <Volume2 size={12} />
                              {voiceLoading ? "…" : speaking ? "…" : "Hear"}
                            </button>
                            {sttOk && (
                              <button
                                type="button"
                                onClick={() => {
                                  if (listening) stopAll();
                                  else startListening();
                                }}
                                className="h-6 w-6 rounded-full bg-muted flex items-center justify-center"
                                aria-label={listening ? "Stop mic" : "Start mic"}
                              >
                                {listening ? <MicOff size={12} /> : <Mic size={12} />}
                              </button>
                            )}
                            <button
                              type="button"
                              onClick={endSession}
                              className="h-6 w-6 rounded-full bg-muted flex items-center justify-center"
                              aria-label="Close"
                            >
                              <X size={12} />
                            </button>
                          </div>
                        </div>
                        {areaLabel && (
                          <p className="text-[10px] text-secondary font-medium mb-1">
                            At: {areaLabel}
                          </p>
                        )}
                        {heard && (
                          <p className="text-[10px] text-muted-foreground mb-1 line-clamp-2">
                            You: {heard}
                          </p>
                        )}
                        <p className="text-sm leading-snug text-foreground max-h-40 overflow-y-auto">
                          {bubble}
                        </p>
                        {hearHint && !speaking && !voiceLoading && (
                          <p className="mt-1 text-[10px] text-secondary font-medium">
                            Tap Hear if you want CIVICAI to repeat that.
                          </p>
                        )}
                        {error && <p className="mt-1 text-[10px] text-destructive">{error}</p>}
                      </div>
                    </div>
                  </div>
                </motion.div>
              </div>
            )}
          </AnimatePresence>,
          document.body,
        )}
    </>
  );
}
