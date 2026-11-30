import { motion } from "framer-motion";
import { Lock, Star, Crown } from "lucide-react";
import { MAP_LEVELS, LEVEL_ZONES, getLevelPathPoints } from "@/data/levelMapData";
import { isLevelCompleted, isLevelUnlocked, type LevelProgress } from "@/lib/levelProgress";

interface LevelMapProps {
  progress: LevelProgress;
  onSelectLevel: (levelId: number) => void;
}

const MAP_HEIGHT = 1380;

const DECORATIONS = [
  { emoji: "🌸", top: 40, left: "8%" },
  { emoji: "🏛️", top: 120, left: "82%" },
  { emoji: "🌻", top: 320, left: "6%" },
  { emoji: "🎪", top: 420, left: "88%" },
  { emoji: "🗽", top: 620, left: "10%" },
  { emoji: "☁️", top: 700, left: "78%" },
  { emoji: "🌈", top: 900, left: "12%" },
  { emoji: "🎡", top: 980, left: "84%" },
  { emoji: "🦋", top: 1180, left: "8%" },
  { emoji: "🏆", top: 1280, left: "80%" },
];

const ZONE_TOPS = [50, 400, 780];

export default function LevelMap({ progress, onSelectLevel }: LevelMapProps) {
  const pathPoints = getLevelPathPoints();

  return (
    <div className="relative rounded-3xl overflow-hidden shadow-inner border border-white/40 isolate">
      <div
        className="overflow-y-auto overscroll-y-contain"
        style={{ maxHeight: "min(520px, calc(100vh - 320px))" }}
      >
        <div className="relative w-full pb-24" style={{ height: MAP_HEIGHT }}>
          {/* Sky background */}
          <div
            className="absolute inset-0 pointer-events-none"
            style={{
              background:
                "linear-gradient(180deg, #7dd3fc 0%, #bae6fd 18%, #bbf7d0 45%, #a7f3d0 70%, #99f6e4 100%)",
            }}
          />

          {/* Soft hills */}
          <div className="absolute bottom-0 left-0 right-0 h-48 bg-gradient-to-t from-emerald-400/30 to-transparent pointer-events-none" />
          <div className="absolute top-32 -left-10 w-40 h-40 rounded-full bg-white/20 blur-2xl pointer-events-none" />
          <div className="absolute top-[480px] -right-8 w-36 h-36 rounded-full bg-purple-200/30 blur-2xl pointer-events-none" />

          {/* Zone banners — inside scroll content */}
          {LEVEL_ZONES.map((zone, i) => (
            <div
              key={zone.name}
              className="absolute left-1/2 -translate-x-1/2 z-10 pointer-events-none"
              style={{ top: ZONE_TOPS[i] }}
            >
              <div
                className="px-4 py-1.5 rounded-full shadow-md text-white font-bold text-xs flex items-center gap-1.5 border-2 border-white/50 whitespace-nowrap"
                style={{ background: `linear-gradient(90deg, ${zone.from}, ${zone.to})` }}
              >
                <span>{zone.emoji}</span>
                {zone.name}
              </div>
            </div>
          ))}

          {/* Decorations */}
          {DECORATIONS.map((d, i) => (
            <motion.div
              key={i}
              className="absolute pointer-events-none text-2xl opacity-75"
              style={{ top: d.top, left: d.left }}
              animate={{ y: [0, -5, 0] }}
              transition={{ duration: 2.5 + i * 0.2, repeat: Infinity, ease: "easeInOut" }}
            >
              {d.emoji}
            </motion.div>
          ))}

          {/* Path */}
          <svg
            className="absolute inset-0 w-full pointer-events-none"
            style={{ height: MAP_HEIGHT }}
            viewBox={`0 0 100 ${MAP_HEIGHT}`}
            preserveAspectRatio="none"
          >
            <polyline
              points={pathPoints}
              fill="none"
              stroke="url(#pathGradient)"
              strokeWidth="3.5"
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeDasharray="8 6"
            />
            <defs>
              <linearGradient id="pathGradient" x1="0%" y1="0%" x2="0%" y2="100%">
                <stop offset="0%" stopColor="#f97316" />
                <stop offset="50%" stopColor="#a855f7" />
                <stop offset="100%" stopColor="#14b8a6" />
              </linearGradient>
            </defs>
          </svg>

          {/* Level nodes */}
          {MAP_LEVELS.map((level, index) => {
            const unlocked = isLevelUnlocked(level.id, progress);
            const completed = isLevelCompleted(level.id, progress);
            const isCurrent = unlocked && !completed;
            const top = 90 + index * 130;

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
                transition={{ delay: index * 0.06, type: "spring", stiffness: 260 }}
                whileHover={unlocked ? { scale: 1.08 } : undefined}
                whileTap={unlocked ? { scale: 0.95 } : undefined}
              >
                {isCurrent && (
                  <motion.div
                    className="absolute w-20 h-20 rounded-full border-4 border-yellow-300/70"
                    animate={{ scale: [1, 1.15, 1] }}
                    transition={{ duration: 1.5, repeat: Infinity }}
                  />
                )}

                <div
                  className={`relative w-16 h-16 rounded-full flex items-center justify-center shadow-xl border-4 text-lg font-bold transition-all ${
                    completed
                      ? "bg-gradient-to-br from-green-400 to-emerald-500 border-green-200 text-white"
                      : unlocked
                      ? "bg-gradient-to-br from-orange-400 to-pink-500 border-white text-white"
                      : "bg-gray-300 border-gray-200 text-gray-500"
                  }`}
                >
                  {completed ? (
                    <Star size={28} fill="currentColor" className="text-yellow-200" />
                  ) : unlocked ? (
                    level.id
                  ) : (
                    <Lock size={22} />
                  )}

                  {level.id === 1 && completed && (
                    <Crown size={16} className="absolute -top-3 text-yellow-400" fill="currentColor" />
                  )}
                </div>

                <span className="mt-2 text-[10px] font-semibold text-gray-800 bg-white/90 px-2 py-0.5 rounded-full shadow-sm max-w-[88px] truncate">
                  {level.emoji} {level.title}
                </span>
                {level.challenge && (
                  <span className="mt-1 text-[9px] font-bold text-orange-600 bg-orange-100 px-1.5 py-0.5 rounded-full">
                    Challenge
                  </span>
                )}
              </motion.button>
            );
          })}

          {/* Bottom padding so last level clears scroll edge */}
          <div className="absolute bottom-0 left-0 right-0 h-8 pointer-events-none" />
        </div>
      </div>
    </div>
  );
}
