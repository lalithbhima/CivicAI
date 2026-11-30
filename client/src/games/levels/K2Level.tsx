import { motion } from "framer-motion";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { useState } from "react";

interface Question {
  id: string;
  type: "matching" | "drag-drop" | "multiple-choice";
  question: string;
  options?: string[];
  correctAnswer: string | boolean;
  explanation?: string;
  items?: { left: string[]; right: string[] };
  image?: string;
}

interface K2LevelProps {
  question: Question;
  onAnswer: (answer: string | boolean, correct: boolean) => void;
  showFeedback: boolean;
  isCorrect: boolean;
}

export default function K2Level({ question, onAnswer, showFeedback, isCorrect }: K2LevelProps) {
  const [selectedAnswer, setSelectedAnswer] = useState<string | null>(null);
  const [draggedItem, setDraggedItem] = useState<string | null>(null);
  const [matches, setMatches] = useState<Record<string, string>>({});

  const handleMultipleChoice = (answer: string) => {
    if (showFeedback) return;
    
    setSelectedAnswer(answer);
    const correct = answer === question.correctAnswer;
    onAnswer(answer, correct);
  };

  const handleDragStart = (item: string) => {
    setDraggedItem(item);
  };

  const handleDrop = (target: string) => {
    if (!draggedItem) return;
    
    const newMatches = { ...matches, [draggedItem]: target };
    setMatches(newMatches);
    setDraggedItem(null);
    
    // Check if all items are matched
    if (question.items && Object.keys(newMatches).length === question.items.left.length) {
      // Simple validation for demo - in real app, would check correct matches
      const correct = Object.keys(newMatches).length > 0;
      onAnswer("completed", correct);
    }
  };

  if (question.type === "multiple-choice") {
    return (
      <div className="space-y-6">
        <motion.div
          className="text-center"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
        >
          {question.image && (
            <div className="text-6xl mb-4">{question.image}</div>
          )}
          <h2 className="text-2xl font-bold text-foreground mb-4">{question.question}</h2>
        </motion.div>

        <div className="grid gap-4">
          {question.options?.map((option, index) => (
            <motion.div
              key={option}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1 * index }}
            >
              <Button
                onClick={() => handleMultipleChoice(option)}
                className={`w-full p-6 text-lg font-semibold rounded-2xl transition-all duration-300 ${
                  selectedAnswer === option
                    ? showFeedback
                      ? isCorrect
                        ? "bg-success text-white"
                        : "bg-warning text-white"
                      : "bg-primary text-white"
                    : "bg-white dark:bg-card border-2 border-gray-200 dark:border-gray-700 text-foreground hover:border-primary hover:scale-105"
                }`}
                disabled={showFeedback}
              >
                {option}
              </Button>
            </motion.div>
          ))}
        </div>

        {question.explanation && showFeedback && (
          <motion.div
            className="bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 rounded-2xl p-4"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
          >
            <p className="text-sm text-blue-800 dark:text-blue-200">{question.explanation}</p>
          </motion.div>
        )}
      </div>
    );
  }

  if (question.type === "matching") {
    return (
      <div className="space-y-6">
        <motion.div
          className="text-center"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
        >
          <h2 className="text-xl font-bold text-foreground mb-2">{question.question}</h2>
          <p className="text-muted-foreground">Drag items from the left to match with the right!</p>
        </motion.div>

        <div className="grid md:grid-cols-2 gap-6">
          {/* Left side - draggable items */}
          <div className="space-y-3">
            <h3 className="font-semibold text-foreground text-center">Drag from here:</h3>
            {question.items?.left.map((item, index) => (
              <motion.div
                key={item}
                className={`p-4 bg-blue-100 dark:bg-blue-900 rounded-xl cursor-grab active:cursor-grabbing text-center font-medium transition-all duration-300 ${
                  matches[item] ? "opacity-50" : "hover:scale-105"
                }`}
                draggable
                onDragStart={() => handleDragStart(item)}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.1 * index }}
              >
                {item}
              </motion.div>
            ))}
          </div>

          {/* Right side - drop targets */}
          <div className="space-y-3">
            <h3 className="font-semibold text-foreground text-center">Drop here:</h3>
            {question.items?.right.map((item, index) => (
              <motion.div
                key={item}
                className="p-4 bg-green-100 dark:bg-green-900 rounded-xl text-center font-medium min-h-[60px] flex items-center justify-center border-2 border-dashed border-green-300 dark:border-green-700 transition-all duration-300"
                onDragOver={(e) => e.preventDefault()}
                onDrop={() => handleDrop(item)}
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.1 * index }}
              >
                {Object.entries(matches).find(([_, target]) => target === item)?.[0] || item}
              </motion.div>
            ))}
          </div>
        </div>

        <div className="text-center text-sm text-muted-foreground">
          Matched: {Object.keys(matches).length} / {question.items?.left.length || 0}
        </div>
      </div>
    );
  }

  if (question.type === "drag-drop") {
    return (
      <div className="space-y-6">
        <motion.div
          className="text-center"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
        >
          <h2 className="text-xl font-bold text-foreground mb-4">{question.question}</h2>
        </motion.div>

        <Card className="civic-card">
          <CardContent className="p-6">
            <div className="grid grid-cols-2 gap-4">
              {question.options?.map((option, index) => (
                <motion.div
                  key={option}
                  className="p-4 bg-yellow-100 dark:bg-yellow-900 rounded-xl text-center font-medium cursor-pointer hover:scale-105 transition-all duration-300"
                  onClick={() => handleMultipleChoice(option)}
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ delay: 0.1 * index }}
                >
                  {option}
                </motion.div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="text-center">
      <p className="text-muted-foreground">Game type not supported</p>
    </div>
  );
}
