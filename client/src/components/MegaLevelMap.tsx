import { useRef, useEffect } from "react";
import { motion } from "framer-motion";
import { Lock, Star } from "lucide-react";
import {
  MEGA_MAP_LEVELS,
  MEGA_ZONES,
  MEGA_MAP_HEIGHT,
  MEGA_MAP_TOP,
  MEGA_LEVEL_STEP,
  getMegaLevelPathPoints,
  getMegaZoneTops,
} from "@/data/civicMegaLevelData";
import {
  isMegaLevelUnlocked,
  isMegaLevelCompleted,
  type MegaLevelProgress,
} from "@/lib/megaLevelProgress";

interface MegaLevelMapProps {
  progress: MegaLevelProgress;
  onSelectLevel: (levelId: number) => void;
}

/** Decorations spaced for the taller 100-level map */
const DECORATIONS = [
  { emoji: "🌸", top: 60, left: "8%" },
  { emoji: "🏛️", top: 400, left: "85%" },
  { emoji: "📄", top: 750, left: "6%" },
  { emoji: "⏰", top: 1100, left: "88%" },
  { emoji: "🗳️", top: 1450, left: "10%" },
  { emoji: "🎓", top: 1800, left: "82%" },
  { emoji: "💰", top: 2150, left: "8%" },
  { emoji: "💚", top: 2500, left: "86%" },
  { emoji: "🏆", top: 2850, left: "12%" },
  { emoji: "🌟", top: 3200, left: "84%" },
  { emoji: "🎯", top: 3550, left: "9%" },
  { emoji: "✨", top: 3900, left: "83%" },
  { emoji: "🦋", top: 4250, left: "11%" },
  { emoji: "🌈", top: 4600, left: "85%" },
  { emoji: "🎪", top: 4950, left: "7%" },
  { emoji: "🎡", top: 5300, left: "87%" },
  { emoji: "🌉", top: 5650, left: "10%" },
  { emoji: "📜", top: 6000, left: "84%" },
  { emoji: "🤝", top: 6350, left: "8%" },
  { emoji: "⚖️", top: 6700, left: "86%" },
];

export default function MegaLevelMap({ progress, onSelectLevel }: MegaLevelMapProps) {
  const pathPoints = getMegaLevelPathPoints();
  const zoneTops = getMegaZoneTops();
  const scrollRef = useRef<HTMLDivElement>(null);

  // Scroll to current level on load
  useEffect(() => {
    const current = Math.min(progress.highestUnlocked, 100);
    const top = MEGA_MAP_TOP + (current - 1) * MEGA_LEVEL_STEP - 80;
    scrollRef.current?.scrollTo({ top: Math.max(0, top), behavior: "smooth" });
  }, [progress.highestUnlocked]);

  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between gap-2 px-1">
        <p className="text-[11px] text-muted-foreground">
          <span className="font-semibold text-foreground">All 100 levels</span> are on this path — scroll down inside the map
        </p>
        <span className="text-[10px] font-medium text-primary shrink-0">↓ scroll</span>
      </div>
    <div className="relative rounded-3xl overflow-hidden shadow-inner border border-white/40">
      <div
        ref={scrollRef}
        className="overflow-y-auto overscroll-y-contain -webkit-overflow-scrolling-touch"
        style={{ maxHeight: "min(620px, calc(100vh - 300px))" }}
      >
        <div className="relative w-full" style={{ height: MEGA_MAP_HEIGHT, paddingBottom: 96 }}>
          <div
            className="absolute inset-0 pointer-events-none"
            style={{
              background:
                "linear-gradient(180deg, #7dd3fc 0%, #bae6fd 12%, #bbf7d0 35%, #a7f3d0 55%, #99f6e4 75%, #c4b5fd 100%)",
            }}
          />

          <div className="absolute bottom-0 left-0 right-0 h-56 bg-gradient-to-t from-emerald-400/25 to-transparent pointer-events-none" />

          {MEGA_ZONES.map((zone, i) => (
            <div
              key={zone.name}
              className="absolute left-1/2 -translate-x-1/2 z-[2] pointer-events-none"
              style={{ top: zoneTops[i] }}
            >
              <div
                className="px-3 py-1 rounded-full shadow-md text-white font-bold text-[10px] flex items-center gap-1 border-2 border-white/50 whitespace-nowrap"
                style={{ background: `linear-gradient(90deg, ${zone.from}, ${zone.to})` }}
              >
                <span>{zone.emoji}</span>
                {zone.name}
              </div>
            </div>
          ))}

          {DECORATIONS.map((d, i) => (
            <motion.div
              key={i}
              className="absolute pointer-events-none text-xl opacity-60 z-[1]"
              style={{ top: d.top, left: d.left }}
              animate={{ y: [0, -4, 0] }}
              transition={{ duration: 3 + i * 0.15, repeat: Infinity, ease: "easeInOut" }}
            >
              {d.emoji}
            </motion.div>
          ))}

          <svg
            className="absolute inset-0 w-full pointer-events-none z-[1]"
            style={{ height: MEGA_MAP_HEIGHT }}
            viewBox={`0 0 100 ${MEGA_MAP_HEIGHT}`}
            preserveAspectRatio="none"
          >
            <polyline
              points={pathPoints}
              fill="none"
              stroke="url(#megaPathGradient)"
              strokeWidth="2.5"
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeDasharray="6 5"
            />
            <defs>
              <linearGradient id="megaPathGradient" x1="0%" y1="0%" x2="0%" y2="100%">
                <stop offset="0%" stopColor="#f97316" />
                <stop offset="35%" stopColor="#a855f7" />
                <stop offset="70%" stopColor="#14b8a6" />
                <stop offset="100%" stopColor="#eab308" />
              </linearGradient>
            </defs>
          </svg>

          {MEGA_MAP_LEVELS.map((level, index) => {
            const unlocked = isMegaLevelUnlocked(level.id, progress);
            const completed = isMegaLevelCompleted(level.id, progress);
            const isCurrent = unlocked && !completed;
            const top = MEGA_MAP_TOP + index * MEGA_LEVEL_STEP;

            return (
              <motion.button
                key={level.id}
                type="button"
                disabled={!unlocked}
                onClick={() => unlocked && onSelectLevel(level.id)}
                className="absolute z-[3] flex flex-col items-center -translate-x-1/2 focus:outline-none"
                style={{ left: `${level.pathX}%`, top }}
                initial={{ scale: 0, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                transition={{ delay: Math.min(index * 0.008, 0.8), type: "spring", stiffness: 280 }}
                whileHover={unlocked ? { scale: 1.06 } : undefined}
                whileTap={unlocked ? { scale: 0.94 } : undefined}
              >
                {isCurrent && (
                  <motion.div
                    className="absolute w-14 h-14 rounded-full border-3 border-yellow-300/60"
                    animate={{ scale: [1, 1.12, 1] }}
                    transition={{ duration: 1.6, repeat: Infinity }}
                  />
                )}

                <div
                  className={`relative w-11 h-11 rounded-full flex items-center justify-center shadow-lg border-[3px] text-xs font-bold transition-all ${
                    completed
                      ? "bg-gradient-to-br from-green-400 to-emerald-500 border-green-200 text-white"
                      : unlocked
                        ? "bg-gradient-to-br from-orange-400 to-pink-500 border-white text-white"
                        : "bg-gray-300/90 border-gray-200 text-gray-500"
                  }`}
                >
                  {completed ? (
                    <Star size={18} fill="currentColor" className="text-yellow-200" />
                  ) : (
                    <>
                      <span className={`text-[9px] ${unlocked ? "" : "opacity-60"}`}>{level.id}</span>
                      {!unlocked && (
                        <Lock size={10} className="absolute -bottom-0.5 -right-0.5 bg-gray-400 rounded-full p-0.5 text-white" />
                      )}
                    </>
                  )}
                </div>

                {level.id % 5 === 1 && (
                  <span className="mt-1 text-[8px] font-semibold text-gray-800 bg-white/90 px-1.5 py-0.5 rounded-full shadow-sm max-w-[72px] truncate">
                    {level.emoji} {level.title}
                  </span>
                )}
              </motion.button>
            );
          })}
        </div>
      </div>
    </div>
    </div>
  );
}
