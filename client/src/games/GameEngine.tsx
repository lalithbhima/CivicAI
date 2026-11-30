import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { X, Star, RotateCcw, Home } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import K2Level from "./levels/K2Level";
import Grade35Level from "./levels/Grade35Level";
import Grade68Level from "./levels/Grade68Level";
import { gameContent } from "@/data/gameContent";

interface GameEngineProps {
  gameId: string;
  gradeLevel: string;
  onComplete: (gameId: string, score: number) => void;
  onExit: () => void;
}

export default function GameEngine({ gameId, gradeLevel, onComplete, onExit }: GameEngineProps) {
  const [currentQuestion, setCurrentQuestion] = useState(0);
  const [score, setScore] = useState(0);
  const [lives, setLives] = useState(3);
  const [gameState, setGameState] = useState<"playing" | "paused" | "complete" | "game-over">("playing");
  const [showFeedback, setShowFeedback] = useState(false);
  const [feedbackMessage, setFeedbackMessage] = useState("");
  const [isCorrect, setIsCorrect] = useState(false);

  const game = gameContent[gradeLevel]?.find(g => g.id === gameId);
  
  if (!game) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center p-4">
        <div className="text-center">
          <h2 className="text-xl font-bold text-foreground mb-2">Game Not Found</h2>
          <p className="text-muted-foreground mb-4">The requested game could not be loaded.</p>
          <Button onClick={onExit}>Return to Games</Button>
        </div>
      </div>
    );
  }

  const totalQuestions = game.questions.length;
  const progress = (currentQuestion / totalQuestions) * 100;

  const handleAnswer = (answer: string | boolean, correct: boolean) => {
    setIsCorrect(correct);
    
    if (correct) {
      setScore(prev => prev + 10);
      setFeedbackMessage(game.feedback.correct[Math.floor(Math.random() * game.feedback.correct.length)]);
    } else {
      setLives(prev => prev - 1);
      setFeedbackMessage(game.feedback.incorrect[Math.floor(Math.random() * game.feedback.incorrect.length)]);
    }
    
    setShowFeedback(true);
    
    // Auto-advance after showing feedback
    setTimeout(() => {
      setShowFeedback(false);
      if (currentQuestion + 1 >= totalQuestions) {
        setGameState("complete");
      } else if (lives <= 1 && !correct) {
        setGameState("game-over");
      } else {
        setCurrentQuestion(prev => prev + 1);
      }
    }, 2000);
  };

  const handleRestart = () => {
    setCurrentQuestion(0);
    setScore(0);
    setLives(3);
    setGameState("playing");
    setShowFeedback(false);
  };

  const handleComplete = () => {
    onComplete(gameId, score);
  };

  const renderGameLevel = () => {
    const question = game.questions[currentQuestion];
    
    switch (gradeLevel) {
      case "K-2":
        return (
          <K2Level
            question={question}
            onAnswer={handleAnswer}
            showFeedback={showFeedback}
            isCorrect={isCorrect}
          />
        );
      case "3-5":
        return (
          <Grade35Level
            question={question}
            onAnswer={handleAnswer}
            showFeedback={showFeedback}
            isCorrect={isCorrect}
          />
        );
      case "6-8":
        return (
          <Grade68Level
            question={question}
            onAnswer={handleAnswer}
            showFeedback={showFeedback}
            isCorrect={isCorrect}
          />
        );
      default:
        return null;
    }
  };

  if (gameState === "complete") {
    return (
      <div className="min-h-screen bg-gradient-to-br from-success to-success/80 flex items-center justify-center p-4">
        <motion.div
          className="bg-white dark:bg-card rounded-3xl p-8 text-center max-w-md w-full shadow-2xl"
          initial={{ scale: 0, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ duration: 0.5 }}
        >
          <div className="w-20 h-20 bg-success rounded-full flex items-center justify-center mx-auto mb-6 animate-bounce">
            <Star size={40} className="text-white" fill="currentColor" />
          </div>
          
          <h2 className="text-2xl font-bold text-foreground mb-2">Congratulations!</h2>
          <p className="text-muted-foreground mb-6">You completed {game.title}!</p>
          
          <div className="space-y-3 mb-6">
            <div className="flex justify-between items-center">
              <span className="text-sm text-muted-foreground">Final Score:</span>
              <span className="font-bold text-lg text-foreground">{score} points</span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-sm text-muted-foreground">Questions Answered:</span>
              <span className="font-medium text-foreground">{totalQuestions}</span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-sm text-muted-foreground">Accuracy:</span>
              <span className="font-medium text-foreground">
                {Math.round((score / 10 / totalQuestions) * 100)}%
              </span>
            </div>
          </div>
          
          <div className="flex space-x-3">
            <Button onClick={handleRestart} variant="outline" className="flex-1">
              <RotateCcw size={16} className="mr-2" />
              Play Again
            </Button>
            <Button onClick={handleComplete} className="flex-1 civic-button civic-button-primary">
              <Home size={16} className="mr-2" />
              Continue
            </Button>
          </div>
        </motion.div>
      </div>
    );
  }

  if (gameState === "game-over") {
    return (
      <div className="min-h-screen bg-gradient-to-br from-warning to-warning/80 flex items-center justify-center p-4">
        <motion.div
          className="bg-white dark:bg-card rounded-3xl p-8 text-center max-w-md w-full shadow-2xl"
          initial={{ scale: 0, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ duration: 0.5 }}
        >
          <div className="w-20 h-20 bg-warning rounded-full flex items-center justify-center mx-auto mb-6">
            <RotateCcw size={40} className="text-white" />
          </div>
          
          <h2 className="text-2xl font-bold text-foreground mb-2">Game Over</h2>
          <p className="text-muted-foreground mb-6">Don't worry! Learning takes practice.</p>
          
          <div className="space-y-3 mb-6">
            <div className="flex justify-between items-center">
              <span className="text-sm text-muted-foreground">Score:</span>
              <span className="font-bold text-lg text-foreground">{score} points</span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-sm text-muted-foreground">Questions Completed:</span>
              <span className="font-medium text-foreground">{currentQuestion + 1} / {totalQuestions}</span>
            </div>
          </div>
          
          <div className="flex space-x-3">
            <Button onClick={handleRestart} className="flex-1 civic-button civic-button-primary">
              <RotateCcw size={16} className="mr-2" />
              Try Again
            </Button>
            <Button onClick={onExit} variant="outline" className="flex-1">
              <Home size={16} className="mr-2" />
              Exit Game
            </Button>
          </div>
        </motion.div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      {/* Game Header */}
      <div className="civic-gradient-primary text-white p-4">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center space-x-3">
            <h1 className="text-xl font-bold">{game.title}</h1>
          </div>
          <Button
            variant="ghost"
            size="sm"
            onClick={onExit}
            className="text-white hover:bg-white/20"
          >
            <X size={20} />
          </Button>
        </div>
        
        <div className="space-y-3">
          <div className="flex items-center justify-between text-sm">
            <span>Progress: {currentQuestion + 1} / {totalQuestions}</span>
            <div className="flex items-center space-x-2">
              <span>Score: {score}</span>
              <div className="flex space-x-1">
                {[...Array(3)].map((_, i) => (
                  <div
                    key={i}
                    className={`w-2 h-2 rounded-full ${
                      i < lives ? "bg-red-400" : "bg-white/30"
                    }`}
                  />
                ))}
              </div>
            </div>
          </div>
          <Progress value={progress} className="bg-white/20" />
        </div>
      </div>

      {/* Game Content */}
      <div
        className="p-4"
        style={{
          height: "calc(100vh - 144px)", // adjust if your header/footer are taller
          overflowY: "auto",
          paddingBottom: 120, // ensures bottom answers are always visible above nav
          WebkitOverflowScrolling: "touch"
        }}
      >
        <AnimatePresence mode="wait">
          {showFeedback ? (
            <motion.div
              key="feedback"
              className={`fixed inset-0 z-50 flex items-center justify-center p-4 ${
                isCorrect ? "bg-success/90" : "bg-warning/90"
              }`}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
            >
              <motion.div
                className="bg-white dark:bg-card rounded-3xl p-8 text-center max-w-md w-full"
                initial={{ scale: 0.8, y: 50 }}
                animate={{ scale: 1, y: 0 }}
                exit={{ scale: 0.8, y: 50 }}
              >
                <div className={`w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4 ${
                  isCorrect ? "bg-success" : "bg-warning"
                }`}>
                  <Star size={32} className="text-white" />
                </div>
                <h3 className={`text-xl font-bold mb-2 ${
                  isCorrect ? "text-success" : "text-warning"
                }`}>
                  {isCorrect ? "Correct!" : "Not quite!"}
                </h3>
                <p className="text-foreground">{feedbackMessage}</p>
              </motion.div>
            </motion.div>
          ) : (
            <motion.div
              key={`question-${currentQuestion}`}
              initial={{ opacity: 0, x: 50 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -50 }}
              transition={{ duration: 0.3 }}
            >
              {renderGameLevel()}
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
