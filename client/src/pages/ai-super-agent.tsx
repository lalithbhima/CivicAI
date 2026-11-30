/**
 * Dedicated Super Agent screen — ask here, then orb flies out to the destination.
 */
import { useCallback, useEffect, useRef, useState } from "react";
import { useLocation } from "wouter";
import { motion } from "framer-motion";
import { ArrowLeft, Loader2, Mic, MicOff, Send, Sparkles, Volume2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import CivicOrb from "@/components/curriculum/CivicOrb";
import { isSpeechRecognitionSupported, listenForSpeech } from "@/lib/speech";
import {
  browserSpeechSupported,
  preloadBrowserVoice,
  speakBrowserText,
  stopBrowserSpeak,
  unlockFreeTtsAudio,
} from "@/lib/browserSpeak";
import {
  AGENT_ROUTES,
  getRouteByPath,
  resolveAgentMission,
  saveAgentHandoff,
} from "@/lib/globalAgent";

const PAGE_ORB_ID = "super-agent-mission-orb";

export default function AISuperAgent() {
  const [, navigate] = useLocation();
  const sttOk = isSpeechRecognitionSupported();

  const [typed, setTyped] = useState("");
  const [bubble, setBubble] = useState(
    "I’m your Super Agent. Tell me where to go — Judging, News, Voting, Curriculum — and I’ll fly you there.",
  );
  const [heard, setHeard] = useState("");
  const [listening, setListening] = useState(false);
  const [thinking, setThinking] = useState(false);
  const [speaking, setSpeaking] = useState(false);
  const [launching, setLaunching] = useState(false);
  const [error, setError] = useState("");

  const stopListenRef = useRef<(() => void) | null>(null);
  const stopSpeechRef = useRef<(() => void) | null>(null);
  const busyRef = useRef(false);
  const lastSpokenRef = useRef(bubble);

  useEffect(() => {
    preloadBrowserVoice();
    void unlockFreeTtsAudio();
    return () => {
      stopListenRef.current?.();
      stopSpeechRef.current?.();
      stopBrowserSpeak();
    };
  }, []);

  const startSpeaking = useCallback((text: string) => {
    const spoken = text.replace(/\s+/g, " ").trim();
    if (!spoken || !browserSpeechSupported()) return;
    void unlockFreeTtsAudio();
    lastSpokenRef.current = spoken;
    stopSpeechRef.current = speakBrowserText(spoken, {
      onStart: () => setSpeaking(true),
      onEnd: () => setSpeaking(false),
      onError: () => setSpeaking(false),
    });
  }, []);

  useEffect(() => {
    startSpeaking(bubble);
    // greet once on mount
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const runMission = useCallback(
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
      setThinking(true);
      setError("");
      setHeard(q);
      setBubble("Got it — planning your path…");

      try {
        const mission = await resolveAgentMission(q, "/ai-super-agent");
        const dest = getRouteByPath(mission.route);
        setBubble(`Launching to ${dest?.label || mission.route}…`);
        setThinking(false);
        setLaunching(true);

        // Brief on-page speak, then hand off to floating orb at destination
        startSpeaking(`Taking you to ${dest?.label || "that screen"} now.`);

        saveAgentHandoff({
          route: mission.route,
          area: mission.area,
          spoken: mission.spoken,
          orbLayoutId: PAGE_ORB_ID,
        });

        await new Promise((r) => window.setTimeout(r, 700));
        navigate(mission.route);
      } catch (err) {
        setError(err instanceof Error ? err.message : "Something went wrong.");
        setBubble("I hit a snag — try again.");
        setThinking(false);
        setLaunching(false);
        busyRef.current = false;
      }
    },
    [navigate, startSpeaking],
  );

  const startListening = () => {
    if (!sttOk) {
      setError("Voice needs Chrome (or type below).");
      return;
    }
    stopSpeechRef.current?.();
    stopBrowserSpeak();
    setSpeaking(false);
    setListening(true);
    setBubble("Listening…");
    stopListenRef.current = listenForSpeech(
      (text, isFinal) => {
        setHeard(text);
        setBubble(text || "Listening…");
        if (isFinal && text.trim()) {
          stopListenRef.current?.();
          stopListenRef.current = null;
          setListening(false);
          void runMission(text);
        }
      },
      (err) => {
        setError(err);
        setListening(false);
        setBubble("Couldn’t hear you — type instead.");
      },
    );
  };

  return (
    <div className="civicai-overlay h-[100dvh] max-h-[100dvh] flex flex-col overflow-hidden">
      <div className="shrink-0 border-b px-4 py-3 flex items-center gap-2 bg-background/95 backdrop-blur">
        <Button size="icon" variant="ghost" onClick={() => navigate("/")}>
          <ArrowLeft size={20} />
        </Button>
        <div className="flex-1 min-w-0">
          <h1 className="font-bold text-sm flex items-center gap-2">
            <Sparkles size={16} className="text-sky-600" /> Super Agent
          </h1>
          <p className="text-[11px] text-muted-foreground truncate">
            Ask here — then the orb flies you to the right place
          </p>
        </div>
      </div>

      <div className="flex-1 min-h-0 overflow-y-auto overscroll-contain p-4 pb-8">
        <div className="max-w-lg mx-auto space-y-6">
          <motion.div
            className="rounded-3xl border border-sky-200/80 bg-gradient-to-br from-sky-50 via-white to-indigo-50 dark:from-sky-950/40 dark:via-background dark:to-indigo-950/30 p-6 text-center space-y-4 shadow-sm"
            animate={launching ? { scale: 0.96, opacity: 0.85 } : { scale: 1, opacity: 1 }}
            transition={{ type: "spring", stiffness: 160, damping: 20 }}
          >
            <div className="flex justify-center">
              <CivicOrb
                size="lg"
                speaking={speaking || listening || launching}
                active
                layoutId={PAGE_ORB_ID}
                label="Super Agent orb"
                onClick={() => {
                  if (listening) {
                    stopListenRef.current?.();
                    setListening(false);
                  } else if (!thinking && !launching) {
                    startListening();
                  }
                }}
              />
            </div>
            <p className="text-sm font-medium text-foreground leading-snug min-h-[3rem]">
              {bubble}
            </p>
            {heard && (
              <p className="text-[11px] text-muted-foreground">You said: {heard}</p>
            )}
            {(thinking || launching) && (
              <p className="text-xs text-sky-700 dark:text-sky-300 flex items-center justify-center gap-1.5">
                <Loader2 size={12} className="animate-spin" />
                {launching ? "Flying out to your destination…" : "Thinking…"}
              </p>
            )}
            {error && <p className="text-xs text-red-600">{error}</p>}

            <div className="flex justify-center gap-2">
              <Button
                size="sm"
                variant="outline"
                className="border-sky-300 text-sky-800"
                disabled={thinking || launching}
                onClick={() => {
                  if (listening) {
                    stopListenRef.current?.();
                    setListening(false);
                    setBubble("Ready when you are.");
                  } else startListening();
                }}
              >
                {listening ? (
                  <>
                    <MicOff size={14} className="mr-1" /> Stop
                  </>
                ) : (
                  <>
                    <Mic size={14} className="mr-1" /> Speak
                  </>
                )}
              </Button>
              <Button
                size="sm"
                variant="ghost"
                disabled={thinking || launching}
                onClick={() => startSpeaking(lastSpokenRef.current)}
              >
                <Volume2 size={14} className="mr-1" /> Hear
              </Button>
            </div>
          </motion.div>

          <div className="space-y-2">
            <label className="text-xs font-medium text-muted-foreground">Or type your mission</label>
            <div className="flex gap-2">
              <Textarea
                value={typed}
                onChange={(e) => setTyped(e.target.value)}
                placeholder="e.g. Take me to Judging Simulation"
                className="min-h-[72px] text-sm"
                disabled={thinking || launching}
              />
            </div>
            <Button
              className="w-full bg-sky-600 hover:bg-sky-700 text-white"
              disabled={thinking || launching || !typed.trim()}
              onClick={() => {
                const q = typed.trim();
                setTyped("");
                void runMission(q);
              }}
            >
              {thinking || launching ? (
                <>
                  <Loader2 size={16} className="mr-2 animate-spin" /> Working…
                </>
              ) : (
                <>
                  <Send size={16} className="mr-2" /> Go — fly me there
                </>
              )}
            </Button>
          </div>

          <div>
            <p className="text-xs font-semibold text-muted-foreground mb-2">Quick destinations</p>
            <div className="flex flex-wrap gap-2">
              {AGENT_ROUTES.filter((r) =>
                ["/", "/news", "/events", "/voter-tools", "/curriculum", "/games", "/ai-judging", "/settings"].includes(
                  r.path,
                ),
              ).map((r) => (
                <button
                  key={r.path}
                  type="button"
                  disabled={thinking || launching}
                  className="text-xs rounded-full border border-sky-200 bg-sky-50/80 dark:bg-sky-950/40 px-3 py-1.5 text-sky-900 dark:text-sky-100 hover:bg-sky-100"
                  onClick={() => void runMission(`Take me to ${r.label}`)}
                >
                  {r.label}
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
