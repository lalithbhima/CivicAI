import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { AnimatePresence, motion } from "framer-motion";
import { Volume2, VolumeX, X } from "lucide-react";
import CivicOrb from "./CivicOrb";
import type { OrbAnchor, OrbSpeechBeat } from "@/lib/curriculumOrbScript";

interface Props {
  open: boolean;
  onClose: () => void;
  onToggleMute: () => void;
  muted: boolean;
  speaking: boolean;
  beatIndex: number;
  beats: OrbSpeechBeat[];
  bubble: string;
}

interface Pos {
  x: number;
  y: number;
}

function measureAnchor(anchor: OrbAnchor): Pos {
  const el = document.querySelector(`[data-civic-orb="${anchor}"]`);
  if (!el) {
    const fallbacks: Record<OrbAnchor, Pos> = {
      guide: { x: 48, y: 120 },
      stage: { x: 72, y: 220 },
      brief: { x: 56, y: 320 },
      work: { x: 64, y: 420 },
    };
    return fallbacks[anchor];
  }
  const r = el.getBoundingClientRect();
  return {
    x: Math.min(window.innerWidth - 88, Math.max(16, r.left + 8)),
    y: Math.min(window.innerHeight - 160, Math.max(72, r.top + Math.min(24, r.height / 4))),
  };
}

/** Presentational floating orb + speech bubble (speech is driven by parent click). */
export default function CurriculumOrbSession({
  open,
  onClose,
  onToggleMute,
  muted,
  speaking,
  beatIndex,
  beats,
  bubble,
}: Props) {
  const [pos, setPos] = useState<Pos>({ x: 40, y: 110 });

  useEffect(() => {
    if (!open) return;
    const beat = beats[beatIndex];
    if (beat) setPos(measureAnchor(beat.anchor));
  }, [open, beatIndex, beats]);

  useEffect(() => {
    if (!open) return;
    const onResize = () => {
      const beat = beats[beatIndex];
      if (beat) setPos(measureAnchor(beat.anchor));
    };
    window.addEventListener("resize", onResize);
    window.addEventListener("scroll", onResize, true);
    return () => {
      window.removeEventListener("resize", onResize);
      window.removeEventListener("scroll", onResize, true);
    };
  }, [open, beatIndex, beats]);

  if (typeof document === "undefined") return null;

  const bubbleOnLeft = pos.x > window.innerWidth * 0.45;

  return createPortal(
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
            initial={{ opacity: 0, scale: 0.75 }}
            animate={{ opacity: 1, scale: 1, x: pos.x, y: pos.y }}
            exit={{ opacity: 0, scale: 0.6 }}
            transition={{ type: "spring", stiffness: 160, damping: 18 }}
            style={{ left: 0, top: 0 }}
          >
            <div className="relative">
              <CivicOrb
                size="lg"
                speaking={speaking}
                active
                layoutId="civicai-guide-orb"
                label="CIVICAI guide"
              />

              <motion.div
                key={beatIndex}
                initial={{ opacity: 0, y: 8, scale: 0.96 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                className={`absolute top-0 w-[min(18rem,calc(100vw-5.5rem))] rounded-2xl border border-border/80 bg-background/95 backdrop-blur-md shadow-xl p-3 ${
                  bubbleOnLeft ? "right-[5.5rem] left-auto" : "left-[5.5rem]"
                }`}
              >
                <div className="flex items-center justify-between gap-2 mb-1.5">
                  <p className="text-[10px] font-semibold uppercase tracking-wide text-secondary">
                    {speaking ? "CIVICAI is speaking" : "CIVICAI guide"}
                  </p>
                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      onClick={onToggleMute}
                      className="p-1 rounded-md text-muted-foreground hover:text-foreground hover:bg-muted"
                      aria-label={muted ? "Unmute" : "Mute"}
                    >
                      {muted ? <VolumeX size={14} /> : <Volume2 size={14} />}
                    </button>
                    <button
                      type="button"
                      onClick={onClose}
                      className="p-1 rounded-md text-muted-foreground hover:text-foreground hover:bg-muted"
                      aria-label="End guide"
                    >
                      <X size={14} />
                    </button>
                  </div>
                </div>
                <p className="text-sm leading-snug text-foreground">{bubble}</p>
                <div className="mt-2 flex gap-1">
                  {beats.map((_, i) => (
                    <span
                      key={i}
                      className={`h-1 flex-1 rounded-full transition-colors ${
                        i <= beatIndex ? "bg-secondary" : "bg-muted"
                      }`}
                    />
                  ))}
                </div>
                <p className="mt-1.5 text-[10px] text-muted-foreground">
                  CIVICAI voice speaking
                </p>
              </motion.div>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>,
    document.body,
  );
}
