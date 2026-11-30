import { motion } from "framer-motion";
import { Map, Trophy, Gamepad2, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { useState, useEffect } from "react";
import MegaLevelMap from "@/components/MegaLevelMap";
import LevelEngine from "@/games/LevelEngine";
import {
  MEGA_MAP_LEVELS,
  MEGA_TOTAL_LEVELS,
  MEGA_TOTAL_QUESTIONS,
  getMegaLevelById,
} from "@/data/civicMegaLevelData";
import {
  loadMegaLevelProgress,
  saveMegaLevelProgress,
  completeMegaLevel,
  getMegaCurrentLevel,
  type MegaLevelProgress,
} from "@/lib/megaLevelProgress";
import { logActivity } from "@/lib/activityLog";
import { useAuth } from "@/contexts/AuthContext";
import { getGameBadges } from "@/lib/gameBadges";
import { useToast } from "@/hooks/use-toast";

export default function CivicMegaQuiz() {
  const { firebaseUser } = useAuth();
  const userId = firebaseUser?.uid;
  const [activeLevel, setActiveLevel] = useState<number | null>(null);
  const [progress, setProgress] = useState<MegaLevelProgress>(() => loadMegaLevelProgress());
  const { toast } = useToast();

  useEffect(() => {
    saveMegaLevelProgress(progress);
  }, [progress]);

  const handleLevelComplete = (levelId: number, correctAnswers: number, stars: number) => {
    const beforeCount = progress.completedLevels.length;
    const updated = completeMegaLevel(levelId, stars);
    setProgress(updated);

    const level = getMegaLevelById(levelId);
    const totalQ = level?.questions.length || 3;
    const correct = Math.min(totalQ, Math.max(0, correctAnswers));
    logActivity(
      {
        category: "mega-level",
        title: `Level ${levelId} complete — ${level?.title ?? "Civic Path"}`,
        detail: [
          `Module: ${level?.module ?? level?.subtitle ?? "Civic"}`,
          `Score: ${correct}/${totalQ}`,
          `Stars: ${stars}/3`,
          `Total stars: ${updated.totalStars}`,
          `Progress: ${updated.completedLevels.length} / ${MEGA_TOTAL_LEVELS} levels`,
          `Current level: ${getMegaCurrentLevel(updated)} of ${MEGA_TOTAL_LEVELS}`,
          "",
          `Questions in level: ${level?.questions.map((q) => q.question).join("\n• ") ?? ""}`,
        ].join("\n"),
        grade: {
          correct,
          total: totalQ,
          assignmentKey: `mega-level:${levelId}`,
          assignmentLabel: `Level ${levelId} — ${level?.title ?? "Civic Path"}`,
        },
      },
      userId,
    );

    const newlyUnlocked = getGameBadges(updated).filter(
      (b) => b.unlocked && b.milestone > beforeCount && b.milestone <= updated.completedLevels.length,
    );
    for (const badge of newlyUnlocked) {
      toast({
        title: `Badge unlocked: ${badge.title}`,
        description: badge.description,
      });
    }

    if (updated.completedLevels.length === MEGA_TOTAL_LEVELS) {
      logActivity(
        {
          category: "mega-level",
          title: `Civic Path complete — all ${MEGA_TOTAL_LEVELS} levels!`,
          detail: [
            `Total stars: ${updated.totalStars}`,
            `Total questions mastered: ${MEGA_TOTAL_QUESTIONS}`,
            `Completed: ${new Date().toLocaleString()}`,
          ].join("\n"),
        },
        userId
      );
    }

    setActiveLevel(null);
  };

  if (activeLevel !== null) {
    return (
      <LevelEngine
        levelId={activeLevel}
        levels={MEGA_MAP_LEVELS}
        onComplete={handleLevelComplete}
        onExit={() => setActiveLevel(null)}
      />
    );
  }

  const completedCount = progress.completedLevels.length;
  const currentLevel = getMegaCurrentLevel(progress);
  const allComplete = completedCount >= MEGA_TOTAL_LEVELS;

  return (
    <div className="pb-28 min-h-screen bg-background">
      <div className="civic-gradient-primary text-white p-6">
        <div className="flex items-center space-x-3 mb-4">
          <div className="w-12 h-12 bg-white/20 rounded-full flex items-center justify-center">
            <Gamepad2 size={24} />
          </div>
          <div>
            <h1 className="text-2xl font-bold">Civic Quest</h1>
            <p className="text-sm opacity-90">
              Follow the path — beat all {MEGA_TOTAL_LEVELS} levels!
            </p>
          </div>
        </div>

        <div className="grid grid-cols-3 gap-3">
          <div className="bg-white/10 rounded-xl p-3 text-center">
            <div className="text-lg font-bold">{progress.totalStars}</div>
            <div className="text-xs opacity-75">Stars</div>
          </div>
          <div className="bg-white/10 rounded-xl p-3 text-center">
            <div className="text-lg font-bold">
              {completedCount}/{MEGA_TOTAL_LEVELS}
            </div>
            <div className="text-xs opacity-75">Levels</div>
          </div>
          <div className="bg-white/10 rounded-xl p-3 text-center">
            <div className="text-lg font-bold">{progress.highestUnlocked}</div>
            <div className="text-xs opacity-75">Unlocked</div>
          </div>
        </div>
      </div>

      <div className="p-4 space-y-4">
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          className="flex items-center justify-between gap-2"
        >
          <div className="flex items-center gap-2 min-w-0">
            <Map size={18} className="text-primary shrink-0" />
            <h3 className="text-lg font-bold text-foreground truncate">Adventure Map</h3>
          </div>
          <Badge className="bg-primary/10 text-primary border-primary/20 shrink-0">
            Level {currentLevel} of {MEGA_TOTAL_LEVELS}
          </Badge>
        </motion.div>

        <motion.p
          className="text-xs text-muted-foreground -mt-2"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
        >
          Resume, government, LCAP, funding, research, policy, wellness & more — {MEGA_TOTAL_QUESTIONS} questions total.
        </motion.p>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
        >
          <MegaLevelMap progress={progress} onSelectLevel={setActiveLevel} />
        </motion.div>

        {!allComplete && (
          <Button className="w-full" onClick={() => setActiveLevel(currentLevel)}>
            <Sparkles size={16} className="mr-2" />
            Continue Level {currentLevel}
          </Button>
        )}

        <motion.div
          className="civic-card"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
        >
          <h3 className="text-lg font-bold text-foreground mb-3">Your Progress</h3>
          <div className="flex items-center justify-between mb-2 text-sm">
            <span className="text-muted-foreground">Levels completed</span>
            <span className="font-medium">
              {completedCount} / {MEGA_TOTAL_LEVELS}
            </span>
          </div>
          <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-2.5 mb-3">
            <div
              className="bg-success h-2.5 rounded-full transition-all duration-500"
              style={{ width: `${(completedCount / MEGA_TOTAL_LEVELS) * 100}%` }}
            />
          </div>
          <p className="text-xs text-muted-foreground">
            Each level has 3 civic questions. Complete a level to unlock the <strong>next</strong> one (not batches of 10).
            All 100 level circles are on the map — scroll down to see levels 11–100. Progress saves to your activity log in Settings.
          </p>
        </motion.div>

        {allComplete && (
          <motion.div
            className="rounded-2xl border-2 border-amber-300 bg-amber-50 p-4 text-center"
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
          >
            <Trophy size={32} className="mx-auto text-amber-500 mb-2" />
            <h4 className="font-bold text-amber-900">Democracy Peak — You did it!</h4>
            <p className="text-sm text-amber-800 mt-1">
              All {MEGA_TOTAL_LEVELS} levels complete. {MEGA_TOTAL_QUESTIONS} civic questions mastered.
            </p>
          </motion.div>
        )}

        <motion.div
          className="bg-primary/10 border border-primary/20 rounded-2xl p-4"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
        >
          <div className="flex items-start space-x-3">
            <div className="w-8 h-8 bg-primary rounded-full flex items-center justify-center flex-shrink-0">
              <Trophy size={16} className="text-white" />
            </div>
            <div>
              <h4 className="font-semibold text-primary mb-1">Path Tip!</h4>
              <p className="text-sm text-foreground">
                Scroll the map to explore all 100 levels. Tap an unlocked bubble to play 3 questions.
                Level circles stay behind the bottom navigation bar as you scroll.
              </p>
            </div>
          </div>
        </motion.div>
      </div>
    </div>
  );
}
