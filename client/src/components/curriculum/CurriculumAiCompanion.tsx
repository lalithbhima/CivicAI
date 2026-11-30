import { useEffect, useRef, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { ChevronDown, ChevronUp } from "lucide-react";
import { getCurriculumGuideBeat } from "@/lib/curriculumAiGuide";
import { getOrbSpeechBeats, type OrbSpeechBeat } from "@/lib/curriculumOrbScript";
import {
  speakWithFreeTts,
  stopFreeTtsAudio,
  unlockFreeTtsAudio,
} from "@/lib/freeTtsSpeak";
import CivicOrb from "./CivicOrb";
import CurriculumOrbSession from "./CurriculumOrbSession";

interface Props {
  moduleId: string;
  activityType: string;
  lessonTitle: string;
}

/**
 * CIVICAI Guide — orb tap speaks prebuilt Edge neural TTS (Aria). No login.
 */
export default function CurriculumAiCompanion({ moduleId, activityType, lessonTitle }: Props) {
  const beat = getCurriculumGuideBeat(moduleId, activityType);
  const [step, setStep] = useState(0);
  const [expanded, setExpanded] = useState(false);
  const [sessionOpen, setSessionOpen] = useState(false);
  const [beatIndex, setBeatIndex] = useState(0);
  const [speaking, setSpeaking] = useState(false);
  const [bubble, setBubble] = useState("");
  const [muted, setMuted] = useState(false);
  const [beats, setBeats] = useState<OrbSpeechBeat[]>([]);

  const stoppedRef = useRef(true);
  const mutedRef = useRef(false);
  const cancelSpeak = useRef<(() => void) | null>(null);
  const advanceTimer = useRef<number | null>(null);
  const beatsRef = useRef<OrbSpeechBeat[]>([]);
  const playGen = useRef(0);

  useEffect(() => {
    setStep(0);
    setExpanded(false);
    stopTour();
    setSessionOpen(false);
    const t1 = window.setTimeout(() => setStep(1), 700);
    const t2 = window.setTimeout(() => setStep(2), 1600);
    return () => {
      window.clearTimeout(t1);
      window.clearTimeout(t2);
      stopTour();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [moduleId, activityType, lessonTitle]);

  const stopTour = () => {
    stoppedRef.current = true;
    playGen.current += 1;
    if (advanceTimer.current) {
      window.clearTimeout(advanceTimer.current);
      advanceTimer.current = null;
    }
    cancelSpeak.current?.();
    cancelSpeak.current = null;
    stopFreeTtsAudio();
    setSpeaking(false);
  };

  const playBeat = async (index: number) => {
    if (stoppedRef.current) return;
    const gen = playGen.current;
    const list = beatsRef.current;

    if (index >= list.length) {
      advanceTimer.current = window.setTimeout(() => {
        if (playGen.current !== gen) return;
        stopTour();
        setSessionOpen(false);
      }, 500);
      return;
    }

    const item = list[index];
    setBeatIndex(index);
    setBubble(item.text);
    setSpeaking(true);

    if (mutedRef.current) {
      advanceTimer.current = window.setTimeout(() => {
        if (stoppedRef.current || playGen.current !== gen) return;
        setSpeaking(false);
        void playBeat(index + 1);
      }, Math.min(5200, 1800 + item.text.length * 28));
      return;
    }

    const stopFn = await speakWithFreeTts(item.text, {
      onStart: () => {
        if (stoppedRef.current || playGen.current !== gen) return;
        setSpeaking(true);
      },
      onEnd: () => {
        if (stoppedRef.current || playGen.current !== gen) return;
        setSpeaking(false);
        advanceTimer.current = window.setTimeout(() => {
          if (playGen.current !== gen) return;
          void playBeat(index + 1);
        }, 280);
      },
      onError: (reason) => {
        if (stoppedRef.current || playGen.current !== gen) return;
        console.warn("[CIVICAI Free TTS]", reason);
        setSpeaking(false);
        advanceTimer.current = window.setTimeout(() => {
          if (playGen.current !== gen) return;
          void playBeat(index + 1);
        }, 400);
      },
    });

    if (stoppedRef.current || playGen.current !== gen) {
      stopFn();
      return;
    }
    cancelSpeak.current = stopFn;
  };

  const startGuideFromClick = () => {
    stopTour();
    void unlockFreeTtsAudio();

    const nextBeats = getOrbSpeechBeats(moduleId, activityType, lessonTitle);
    beatsRef.current = nextBeats;
    setBeats(nextBeats);
    setMuted(false);
    mutedRef.current = false;
    stoppedRef.current = false;
    setSessionOpen(true);
    setBeatIndex(0);
    setBubble(nextBeats[0]?.text || "");
    setSpeaking(true);

    void playBeat(0);
  };

  const handleEnd = () => {
    stopTour();
    setSessionOpen(false);
  };

  const handleToggleMute = () => {
    const next = !muted;
    setMuted(next);
    mutedRef.current = next;
    if (advanceTimer.current) {
      window.clearTimeout(advanceTimer.current);
      advanceTimer.current = null;
    }
    cancelSpeak.current?.();
    cancelSpeak.current = null;
    stopFreeTtsAudio();
    setSpeaking(false);
    stoppedRef.current = false;
    void playBeat(beatIndex);
  };

  const lines = [
    { key: "g", text: beat.greeting },
    { key: "f", text: beat.focus },
    { key: "t", text: `Tip: ${beat.tip}` },
  ];

  return (
    <>
      <motion.div
        layout
        data-civic-orb="guide"
        className="relative overflow-hidden rounded-2xl border border-primary/20 bg-gradient-to-br from-primary/5 via-background to-secondary/10 p-3 shadow-sm"
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.35 }}
      >
        <div className="pointer-events-none absolute -right-6 -top-6 h-20 w-20 rounded-full bg-secondary/15 blur-2xl" />
        <div className="flex items-start gap-3">
          <div className="relative pt-0.5">
            {sessionOpen ? (
              <div className="h-10 w-10 rounded-full border border-dashed border-secondary/40 bg-secondary/5" />
            ) : (
              <CivicOrb
                size="sm"
                active
                onClick={startGuideFromClick}
                label="Tap the orb to hear guide"
              />
            )}
          </div>
          <div className="min-w-0 flex-1 space-y-1.5">
            <div className="flex items-center justify-between gap-2">
              <div>
                <p className="text-[11px] font-semibold uppercase tracking-wide text-primary">
                  CIVICAI Guide
                </p>
                <button
                  type="button"
                  onClick={startGuideFromClick}
                  className="text-[10px] text-secondary hover:underline"
                >
                  Tap the orb to hear your guide
                </button>
              </div>
              <button
                type="button"
                onClick={() => setExpanded((e) => !e)}
                className="text-[11px] text-muted-foreground hover:text-foreground inline-flex items-center gap-0.5"
              >
                {expanded ? (
                  <>
                    Less <ChevronUp size={12} />
                  </>
                ) : (
                  <>
                    Tips <ChevronDown size={12} />
                  </>
                )}
              </button>
            </div>
            <AnimatePresence mode="wait">
              {lines.slice(0, expanded ? 3 : Math.min(step + 1, 2)).map((line, i) => (
                <motion.p
                  key={`${line.key}-${i}`}
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.25 }}
                  className={`text-sm leading-snug ${i === 0 ? "font-medium text-foreground" : "text-muted-foreground"}`}
                >
                  {line.text}
                </motion.p>
              ))}
            </AnimatePresence>
            <p className="text-[10px] text-muted-foreground/80 pt-0.5 truncate">
              Now: {lessonTitle}
            </p>
          </div>
        </div>
      </motion.div>

      <CurriculumOrbSession
        open={sessionOpen}
        onClose={handleEnd}
        onToggleMute={handleToggleMute}
        muted={muted}
        speaking={speaking}
        beatIndex={beatIndex}
        beats={beats}
        bubble={bubble}
      />
    </>
  );
}
