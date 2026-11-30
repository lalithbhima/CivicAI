import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { X, Star, RotateCcw, Home } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { MAP_LEVELS, type MapLevel } from "@/data/levelMapData";
import LevelQuestionView from "./LevelQuestionView";

interface LevelEngineProps {
  levelId: number;
  /** When omitted, uses the 10-level Civic Quest map */
  levels?: MapLevel[];
  onComplete: (levelId: number, correctAnswers: number, stars: number) => void;
  onExit: () => void;
}

export default function LevelEngine({ levelId, levels = MAP_LEVELS, onComplete, onExit }: LevelEngineProps) {
  const level: MapLevel | undefined = levels.find((l) => l.id === levelId);
  const [currentQuestion, setCurrentQuestion] = useState(0);
  const [score, setScore] = useState(0);
  const [lives, setLives] = useState(3);
  const [gameState, setGameState] = useState<"playing" | "complete" | "game-over">("playing");
  const [showFeedback, setShowFeedback] = useState(false);
  const [feedbackMessage, setFeedbackMessage] = useState("");
  const [isCorrect, setIsCorrect] = useState(false);

  if (!level) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center p-4">
        <div className="text-center">
          <h2 className="text-xl font-bold mb-2">Level Not Found</h2>
          <Button onClick={onExit}>Back to Map</Button>
        </div>
      </div>
    );
  }

  const question = level.questions[currentQuestion];
  const totalQuestions = level.questions.length;
  const progress = ((currentQuestion + (showFeedback ? 1 : 0)) / totalQuestions) * 100;

  const correctMessages = ["Awesome!", "You got it!", "Great civic thinking!", "Nice work!"];
  const incorrectMessages = ["Almost!", "Try again next time!", "Keep learning!", "Good effort!"];

  const handleAnswer = (correct: boolean) => {
    if (showFeedback) return;
    const newLives = correct ? lives : lives - 1;
    setIsCorrect(correct);
    setFeedbackMessage(
      correct
        ? correctMessages[Math.floor(Math.random() * correctMessages.length)]
        : incorrectMessages[Math.floor(Math.random() * incorrectMessages.length)]
    );
    if (correct) setScore((s) => s + 10);
    else setLives(newLives);
    setShowFeedback(true);
  };

  const handleFeedbackNext = () => {
    setShowFeedback(false);
    if (!isCorrect && lives <= 0) {
      setGameState("game-over");
    } else if (currentQuestion + 1 >= totalQuestions) {
      setGameState("complete");
    } else {
      setCurrentQuestion((q) => q + 1);
    }
  };

  const handleRestart = () => {
    setCurrentQuestion(0);
    setScore(0);
    setLives(3);
    setGameState("playing");
    setShowFeedback(false);
  };

  const calcStars = () => {
    const accuracy = score / 10 / totalQuestions;
    if (accuracy >= 1) return 3;
    if (accuracy >= 0.66) return 2;
    return 1;
  };

  if (gameState === "complete") {
    const stars = calcStars();
    return (
      <div className="fixed inset-0 z-[60] min-h-screen bg-gradient-to-br from-emerald-400 to-teal-500 flex items-center justify-center p-4">
        <motion.div
          className="bg-white dark:bg-card rounded-3xl p-8 text-center max-w-md w-full shadow-2xl"
          initial={{ scale: 0.8, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
        >
          <div className="text-5xl mb-4">{level.emoji}</div>
          <h2 className="text-2xl font-bold mb-1">Level {level.id} Complete!</h2>
          <p className="text-muted-foreground mb-4">{level.title}</p>
          <div className="flex justify-center gap-2 mb-6">
            {[1, 2, 3].map((s) => (
              <Star
                key={s}
                size={32}
                className={s <= stars ? "text-yellow-400" : "text-gray-300"}
                fill={s <= stars ? "currentColor" : "none"}
              />
            ))}
          </div>
          <div className="space-y-2 mb-6 text-sm">
            <div className="flex justify-between">
              <span className="text-muted-foreground">Score</span>
              <span className="font-bold">{score} pts</span>
            </div>
            <div className="flex justify-between">
              <span className="text-muted-foreground">Reward</span>
              <span className="font-bold">+{level.points} pts</span>
            </div>
          </div>
          <div className="flex gap-3">
            <Button onClick={handleRestart} variant="outline" className="flex-1">
              <RotateCcw size={16} className="mr-2" /> Replay
            </Button>
            <Button
              onClick={() => onComplete(levelId, Math.round(score / 10), stars)}
              className="flex-1 civic-button civic-button-primary"
            >
              <Home size={16} className="mr-2" /> Continue
            </Button>
          </div>
        </motion.div>
      </div>
    );
  }

  if (gameState === "game-over") {
    return (
      <div className="fixed inset-0 z-[60] min-h-screen bg-gradient-to-br from-orange-400 to-pink-500 flex items-center justify-center p-4">
        <motion.div
          className="bg-white dark:bg-card rounded-3xl p-8 text-center max-w-md w-full shadow-2xl"
          initial={{ scale: 0.8, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
        >
          <div className="text-5xl mb-4">💪</div>
          <h2 className="text-2xl font-bold mb-2">Keep Trying!</h2>
          <p className="text-muted-foreground mb-6">Learning civics takes practice.</p>
          <div className="flex gap-3">
            <Button onClick={handleRestart} className="flex-1 civic-button civic-button-primary">
              <RotateCcw size={16} className="mr-2" /> Try Again
            </Button>
            <Button onClick={onExit} variant="outline" className="flex-1">
              <Home size={16} className="mr-2" /> Map
            </Button>
          </div>
        </motion.div>
      </div>
    );
  }

  return (
    <div className="fixed inset-0 z-[60] min-h-screen bg-background">
      <div className={`text-white p-4 ${level.challenge ? "bg-gradient-to-r from-orange-500 to-purple-600" : "civic-gradient-primary"}`}>
        <div className="flex items-center justify-between mb-3">
          <div>
            <p className="text-xs opacity-80">
              Level {level.id}{level.challenge ? " · Challenge" : ""}
            </p>
            <h1 className="text-lg font-bold">{level.title}</h1>
          </div>
          <Button variant="ghost" size="sm" onClick={onExit} className="text-white hover:bg-white/20">
            <X size={20} />
          </Button>
        </div>
        <div className="flex items-center justify-between text-sm mb-2">
          <span>Question {currentQuestion + 1} / {totalQuestions}</span>
          <div className="flex items-center gap-2">
            <span>{score} pts</span>
            <div className="flex gap-1">
              {[...Array(3)].map((_, i) => (
                <div key={i} className={`w-2.5 h-2.5 rounded-full ${i < lives ? "bg-red-400" : "bg-white/30"}`} />
              ))}
            </div>
          </div>
        </div>
        <Progress value={progress} className="bg-white/20 h-2" />
      </div>

      <div className="p-4 pb-28 overflow-y-auto" style={{ minHeight: "calc(100vh - 140px)" }}>
        <AnimatePresence mode="wait">
          {showFeedback ? (
            <motion.div
              key="feedback"
              className={`fixed inset-0 z-50 flex items-center justify-center p-4 ${isCorrect ? "bg-success/90" : "bg-warning/90"}`}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
            >
              <motion.div
                className="bg-white dark:bg-card rounded-3xl p-8 text-center max-w-sm w-full"
                initial={{ scale: 0.85 }}
                animate={{ scale: 1 }}
              >
                <div className={`w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4 ${isCorrect ? "bg-success" : "bg-warning"}`}>
                  <Star size={32} className="text-white" />
                </div>
                <h3 className={`text-xl font-bold mb-2 ${isCorrect ? "text-success" : "text-warning"}`}>
                  {isCorrect ? "Correct!" : "Not quite!"}
                </h3>
                <p className="text-foreground mb-2">{feedbackMessage}</p>
                {question.explanation && (
                  <p className="text-sm text-muted-foreground mb-4">{question.explanation}</p>
                )}
                <Button
                  size="sm"
                  onClick={handleFeedbackNext}
                  className="civic-button civic-button-primary min-w-[88px]"
                >
                  Next
                </Button>
              </motion.div>
            </motion.div>
          ) : (
            <motion.div
              key={`q-${currentQuestion}`}
              initial={{ opacity: 0, x: 40 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -40 }}
            >
              <LevelQuestionView
                question={question}
                showFeedback={showFeedback}
                isCorrect={isCorrect}
                onAnswer={handleAnswer}
              />
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
