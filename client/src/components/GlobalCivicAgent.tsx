/**
 * Global CIVICAI multi-task agent — floating orb with voice + type.
 * Navigates across screens, animates to features, and speaks back.
 */
import { useCallback, useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { AnimatePresence, motion } from "framer-motion";
import { useLocation } from "wouter";
import { Loader2, Mic, MicOff, Send, Volume2, X } from "lucide-react";
import CivicOrb from "@/components/curriculum/CivicOrb";
import { chatWithGeminiStudio } from "@/lib/aiClient";
import { isSpeechRecognitionSupported, listenForSpeech } from "@/lib/speech";
import {
  browserSpeechSupported,
  preloadBrowserVoice,
  speakBrowserText,
  stopBrowserSpeak,
  unlockFreeTtsAudio,
} from "@/lib/browserSpeak";
import { stripAiFormatting } from "@shared/aiText";
import {
  AGENT_ROUTES,
  GLOBAL_AGENT_SYSTEM,
  buildGlobalAgentMessage,
  getRouteByPath,
  listAgentOrbTargets,
  parseAgentTags,
  resolveRouteFromText,
  OPEN_SUPER_AGENT_EVENT,
  consumeAgentHandoff,
  type AgentHandoff,
} from "@/lib/globalAgent";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";

interface Pos {
  x: number;
  y: number;
}

function clearFocus() {
  document.querySelectorAll(".agent-orb-focus").forEach((el) => {
    el.classList.remove("agent-orb-focus", "ring-2", "ring-secondary", "ring-offset-2", "rounded-xl");
  });
}

function queryTarget(id: string): HTMLElement | null {
  const selectors = [
    `[data-agent-orb="${CSS.escape(id)}"]`,
    `[data-tab-orb="${CSS.escape(id)}"]`,
    `[data-civic-orb="${CSS.escape(id)}"]`,
  ];
  for (const sel of selectors) {
    try {
      const el = document.querySelector(sel) as HTMLElement | null;
      if (el) return el;
    } catch {
      /* ignore bad escape */
    }
  }
  return null;
}

function focusTarget(id: string): HTMLElement | null {
  clearFocus();
  const el = queryTarget(id);
  if (!el) return null;
  const role = el.getAttribute("role");
  if (role === "tab" || el.tagName === "BUTTON" || el.getAttribute("data-agent-click") === "true") {
    try {
      el.click();
    } catch {
      /* ignore */
    }
  }
  el.classList.add("agent-orb-focus", "ring-2", "ring-secondary", "ring-offset-2", "rounded-xl");
  el.scrollIntoView({ behavior: "smooth", block: "center", inline: "nearest" });
  return el;
}

function measureTarget(id: string | null): Pos {
  const fallback = () => ({
    x: Math.max(16, window.innerWidth - 120),
    y: Math.max(80, window.innerHeight - 280),
  });
  if (!id) return fallback();
  const el = queryTarget(id);
  if (!el) return fallback();
  const r = el.getBoundingClientRect();
  return {
    x: Math.min(window.innerWidth - 110, Math.max(12, r.left + Math.min(36, r.width * 0.12))),
    y: Math.min(window.innerHeight - 240, Math.max(72, r.top + Math.min(r.height * 0.35, 48))),
  };
}

function wait(ms: number) {
  return new Promise<void>((r) => window.setTimeout(r, ms));
}

const HIDDEN_PATHS = ["/auth"];

export default function GlobalCivicAgent() {
  const [location, navigate] = useLocation();
  const sttOk = isSpeechRecognitionSupported();

  const [open, setOpen] = useState(false);
  const [listening, setListening] = useState(false);
  const [thinking, setThinking] = useState(false);
  const [speaking, setSpeaking] = useState(false);
  const [voiceLoading, setVoiceLoading] = useState(false);
  const [bubble, setBubble] = useState("");
  const [heard, setHeard] = useState("");
  const [typed, setTyped] = useState("");
  const [error, setError] = useState("");
  const [areaLabel, setAreaLabel] = useState("");
  const [anchor, setAnchor] = useState<string | null>(null);
  const [pos, setPos] = useState<Pos>({ x: 36, y: 120 });
  const [tourStep, setTourStep] = useState("");
  const [orbLayoutId, setOrbLayoutId] = useState("global-civic-agent-orb");

  const lastAnswerRef = useRef("");
  const busyRef = useRef(false);
  const stopListenRef = useRef<(() => void) | null>(null);
  const stopSpeechRef = useRef<(() => void) | null>(null);
  const locationRef = useRef(location);
  const handoffBusyRef = useRef(false);
  locationRef.current = location;

  const hidden =
    HIDDEN_PATHS.some((p) => location === p || location.startsWith(p + "/")) ||
    location === "/ai-super-agent";

  const moveTo = useCallback((id: string | null, label?: string) => {
    if (id) {
      focusTarget(id);
      setAnchor(id);
      setAreaLabel(label || id);
    }
    const paint = () => setPos(measureTarget(id));
    paint();
    requestAnimationFrame(paint);
    window.setTimeout(paint, 280);
    window.setTimeout(paint, 560);
  }, []);

  useEffect(() => {
    if (!open) return;
    const onResize = () => setPos(measureTarget(anchor));
    window.addEventListener("resize", onResize);
    window.addEventListener("scroll", onResize, true);
    return () => {
      window.removeEventListener("resize", onResize);
      window.removeEventListener("scroll", onResize, true);
    };
  }, [open, anchor]);

  useEffect(() => {
    preloadBrowserVoice();
    return () => {
      stopSpeechRef.current?.();
      stopListenRef.current?.();
      stopBrowserSpeak();
      clearFocus();
    };
  }, []);

  const startSpeaking = useCallback((text: string) => {
    const spoken = text.replace(/\s+/g, " ").trim();
    if (!spoken) return;
    if (!browserSpeechSupported()) {
      setError("This browser cannot play audio.");
      return;
    }
    void unlockFreeTtsAudio();
    setVoiceLoading(true);
    setSpeaking(false);
    setError("");
    stopSpeechRef.current = speakBrowserText(spoken, {
      onLoading: (loading) => {
        setVoiceLoading(loading);
        if (loading) setSpeaking(false);
      },
      onStart: () => {
        setVoiceLoading(false);
        setSpeaking(true);
      },
      onEnd: () => {
        setSpeaking(false);
        setVoiceLoading(false);
      },
      onError: (reason) => {
        setSpeaking(false);
        setVoiceLoading(false);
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

  const close = useCallback(() => {
    stopAll();
    clearFocus();
    setOpen(false);
    setBubble("");
    setHeard("");
    setError("");
    setTourStep("");
    setAnchor(null);
  }, [stopAll]);

  const goToRoute = useCallback(
    async (path: string, area?: string | null) => {
      const route = getRouteByPath(path) || AGENT_ROUTES.find((r) => r.path === path);
      const dest = route?.path || path;
      setTourStep(`Flying to ${route?.label || dest}…`);
      // Park orb near bottom nav while transitioning
      setPos({
        x: Math.min(window.innerWidth - 100, Math.max(40, window.innerWidth * 0.45)),
        y: Math.max(100, window.innerHeight - 200),
      });

      if (locationRef.current !== dest) {
        navigate(dest);
        await wait(450);
        await wait(200);
      }

      const targetArea = area || route?.defaultArea || null;
      if (targetArea) {
        setTourStep(`Highlighting ${targetArea}…`);
        moveTo(targetArea, route?.label);
        await wait(400);
      } else {
        moveTo(null);
      }
      setTourStep("");
      return route;
    },
    [moveTo, navigate],
  );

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
      setBubble("On it…");
      setTourStep("Understanding your request…");

      // Instant keyword hop for snappy feel
      const quick = resolveRouteFromText(q);
      if (quick && quick.path !== locationRef.current) {
        setTourStep(`Heading to ${quick.label}…`);
        void goToRoute(quick.path, quick.defaultArea);
      }

      try {
        const areas = listAgentOrbTargets().map((t) => t.id);
        const userMessage = buildGlobalAgentMessage({
          question: q,
          currentPath: locationRef.current,
          areaIds: areas,
        });
        const reply = await Promise.race([
          chatWithGeminiStudio(GLOBAL_AGENT_SYSTEM, userMessage, 0.35),
          new Promise<string>((_, reject) =>
            window.setTimeout(() => reject(new Error("Took too long — try again.")), 14000),
          ),
        ]);
        const cleaned = stripAiFormatting(reply).trim();
        let { route, area, spoken } = parseAgentTags(cleaned);

        if ((!route || route === "SAME") && quick) {
          route = quick.path;
          area = area || quick.defaultArea || null;
        }
        if (route === "SAME") route = locationRef.current;

        if (!route) {
          const fallback = resolveRouteFromText(q);
          route = fallback?.path || locationRef.current;
          area = area || fallback?.defaultArea || null;
        }

        if (!spoken) {
          const r = getRouteByPath(route);
          spoken = r
            ? `Here is what I found. Taking you to ${r.label}. ${r.blurb}`
            : "Here is what I found. Follow the highlight on screen.";
        }

        const landed = await goToRoute(route, area);
        if (area) {
          // Re-measure after navigation paint
          await wait(100);
          moveTo(area, landed?.label);
        }

        lastAnswerRef.current = spoken;
        setBubble(spoken);
        setThinking(false);
        busyRef.current = false;
        setTourStep("");
        startSpeaking(spoken);
      } catch (err) {
        const msg = err instanceof Error ? err.message : "Something went wrong.";
        // Still try keyword navigation
        if (quick) {
          await goToRoute(quick.path, quick.defaultArea);
          const spoken = `Here is what I found. I opened ${quick.label} for you. ${quick.blurb}`;
          lastAnswerRef.current = spoken;
          setBubble(spoken);
          startSpeaking(spoken);
          setError("");
        } else {
          setError(msg);
          setBubble("Sorry — try again with voice or type a place like News or Judging.");
        }
        setThinking(false);
        busyRef.current = false;
        setTourStep("");
      }
    },
    [goToRoute, moveTo, startSpeaking],
  );

  const startListening = useCallback(() => {
    if (!sttOk) {
      setError("Voice needs Chrome (or a browser with speech recognition). You can still type.");
      return;
    }
    stopSpeechRef.current?.();
    stopBrowserSpeak();
    setSpeaking(false);
    setError("");
    setHeard("");
    setListening(true);
    setBubble("Listening… tell me where to go or what to do.");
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
        setBubble("Couldn’t hear you — tap the mic or type below.");
      },
    );
  }, [ask, sttOk]);

  const openSession = useCallback(() => {
    void unlockFreeTtsAudio();
    setOrbLayoutId("global-civic-agent-orb");
    setOpen(true);
    setPos({
      x: Math.max(16, window.innerWidth - 120),
      y: Math.max(90, window.innerHeight - 300),
    });
    const greet =
      "Hi — I’m your CIVICAI agent. Say or type where to go — News, Voting, Judging Simulation, Curriculum — and I’ll fly there and explain.";
    setBubble(greet);
    lastAnswerRef.current = greet;
    startSpeaking(greet);
  }, [startSpeaking]);

  const runHandoff = useCallback(
    async (handoff: AgentHandoff) => {
      if (handoffBusyRef.current) return;
      handoffBusyRef.current = true;
      void unlockFreeTtsAudio();
      setOrbLayoutId(handoff.orbLayoutId || "super-agent-mission-orb");
      setOpen(true);
      setTourStep("Arriving…");
      setBubble(handoff.spoken);
      lastAnswerRef.current = handoff.spoken;
      setError("");
      // Start mid-screen then spring to the feature
      setPos({
        x: Math.max(40, window.innerWidth * 0.42),
        y: Math.max(100, window.innerHeight * 0.35),
      });
      await wait(180);
      const routeMeta = getRouteByPath(handoff.route);
      if (handoff.area) {
        moveTo(handoff.area, routeMeta?.label);
        await wait(500);
      } else {
        moveTo(null, routeMeta?.label);
      }
      setTourStep("");
      setAreaLabel(routeMeta?.label || handoff.area || "Here");
      startSpeaking(handoff.spoken);
      handoffBusyRef.current = false;
    },
    [moveTo, startSpeaking],
  );

  useEffect(() => {
    const onOpen = () => openSession();
    window.addEventListener(OPEN_SUPER_AGENT_EVENT, onOpen);
    return () => window.removeEventListener(OPEN_SUPER_AGENT_EVENT, onOpen);
  }, [openSession]);

  useEffect(() => {
    if (location === "/ai-super-agent" || location === "/auth") return;
    const handoff = consumeAgentHandoff();
    if (!handoff) return;
    const dest = handoff.route.replace(/\/$/, "") || "/";
    const here = location.replace(/\/$/, "") || "/";
    if (here === dest || (dest !== "/" && here.startsWith(dest))) {
      void runHandoff(handoff);
    } else {
      // Not on dest yet — put it back for the next paint
      try {
        sessionStorage.setItem(
          "civicai-agent-handoff",
          JSON.stringify(handoff),
        );
      } catch {
        /* ignore */
      }
    }
  }, [location, runHandoff]);

  const submitTyped = () => {
    if (!typed.trim()) return;
    const q = typed.trim();
    setTyped("");
    void ask(q);
  };

  if (hidden || typeof document === "undefined") return null;

  const bubbleOnLeft = pos.x > window.innerWidth * 0.45;

  return createPortal(
    <>
      {/* Collapsed launcher — above bottom nav */}
      {!open && (
        <motion.button
          type="button"
          className="fixed z-[55] right-3 bottom-24 md:bottom-28 flex items-center gap-2 rounded-full border border-border/80 bg-background/95 backdrop-blur px-2.5 py-2 shadow-lg pointer-events-auto"
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          onClick={openSession}
          aria-label="Open CIVICAI agent"
        >
          <CivicOrb size="sm" active label="Open CIVICAI agent" layoutId="global-civic-agent-orb" />
          <span className="pr-1 text-xs font-semibold text-foreground hidden sm:inline">Ask CIVICAI</span>
        </motion.button>
      )}

      <AnimatePresence>
        {open && (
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
              initial={{ opacity: 0, scale: 0.85 }}
              animate={{ opacity: 1, scale: 1, x: pos.x, y: pos.y }}
              exit={{ opacity: 0, scale: 0.85 }}
              transition={{ type: "spring", stiffness: 150, damping: 18 }}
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
                  layoutId={orbLayoutId}
                />

                {/* Controls under orb */}
                <div className="absolute left-1/2 -translate-x-1/2 top-[64px] flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => {
                      if (listening) stopAll();
                      else startListening();
                    }}
                    className="h-8 w-8 rounded-full bg-background border shadow flex items-center justify-center"
                    aria-label={listening ? "Stop" : "Mic"}
                  >
                    {listening ? <MicOff size={14} /> : <Mic size={14} />}
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      const t = lastAnswerRef.current || bubble;
                      if (t && !t.startsWith("Listening") && t !== "On it…" && t !== "Thinking…") {
                        startSpeaking(t);
                      }
                    }}
                    className="h-8 w-8 rounded-full bg-background border shadow flex items-center justify-center"
                    aria-label="Hear again"
                  >
                    {voiceLoading ? <Loader2 size={14} className="animate-spin" /> : <Volume2 size={14} />}
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      close();
                      setOrbLayoutId("global-civic-agent-orb");
                    }}
                    className="h-8 w-8 rounded-full bg-background border shadow flex items-center justify-center"
                    aria-label="Close agent"
                  >
                    <X size={14} />
                  </button>
                </div>

                {/* Speech bubble */}
                <div
                  className={`absolute top-0 w-[min(260px,70vw)] ${
                    bubbleOnLeft ? "right-[72px]" : "left-[72px]"
                  }`}
                >
                  <div className="rounded-2xl border bg-background/95 backdrop-blur shadow-lg px-3 py-2 text-xs space-y-1">
                    {(thinking || tourStep) && (
                      <p className="text-[10px] text-primary font-medium flex items-center gap-1">
                        <Loader2 size={10} className="animate-spin" />
                        {tourStep || "Working…"}
                      </p>
                    )}
                    {areaLabel && !thinking && (
                      <p className="text-[10px] text-muted-foreground">At · {areaLabel}</p>
                    )}
                    <p className="text-foreground leading-snug max-h-28 overflow-y-auto">
                      {bubble || "Ask me anything…"}
                    </p>
                    {heard && (
                      <p className="text-[10px] text-muted-foreground truncate">You: {heard}</p>
                    )}
                    {error && <p className="text-[10px] text-red-600">{error}</p>}
                  </div>
                </div>
              </div>
            </motion.div>

            {/* Type bar */}
            <div className="absolute left-3 right-3 bottom-24 md:bottom-28 pointer-events-auto flex gap-2 max-w-lg mx-auto">
              <Input
                value={typed}
                onChange={(e) => setTyped(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter") submitTyped();
                }}
                placeholder="Type: go to Judging, open News, take me to Voting…"
                className="bg-background/95 backdrop-blur shadow-md h-10 text-sm"
                disabled={thinking || listening}
              />
              <Button
                size="icon"
                className="shrink-0 h-10 w-10 shadow-md"
                onClick={submitTyped}
                disabled={thinking || listening || !typed.trim()}
              >
                <Send size={16} />
              </Button>
            </div>
          </div>
        )}
      </AnimatePresence>
    </>,
    document.body,
  );
}
