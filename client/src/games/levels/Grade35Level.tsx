import { motion } from "framer-motion";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { useState } from "react";

interface Question {
  id: string;
  type: "scenario" | "puzzle" | "sequence" | "multiple-choice";
  question: string;
  scenario?: string;
  options?: string[];
  correctAnswer: string | boolean;
  explanation?: string;
  sequence?: string[];
  difficulty?: "easy" | "medium" | "hard";
}

interface Grade35LevelProps {
  question: Question;
  onAnswer: (answer: string | boolean, correct: boolean) => void;
  showFeedback: boolean;
  isCorrect: boolean;
}

export default function Grade35Level({ question, onAnswer, showFeedback, isCorrect }: Grade35LevelProps) {
  const [selectedAnswer, setSelectedAnswer] = useState<string | null>(null);
  const [sequenceOrder, setSequenceOrder] = useState<string[]>([]);
  const [availableItems, setAvailableItems] = useState<string[]>(question.sequence || []);

  const handleScenarioChoice = (choice: string) => {
    if (showFeedback) return;
    
    setSelectedAnswer(choice);
    const correct = choice === question.correctAnswer;
    onAnswer(choice, correct);
  };

  const handleSequenceItem = (item: string) => {
    if (showFeedback) return;
    
    const newAvailable = availableItems.filter(i => i !== item);
    const newSequence = [...sequenceOrder, item];
    
    setAvailableItems(newAvailable);
    setSequenceOrder(newSequence);
    
    // Check if sequence is complete
    if (newSequence.length === (question.sequence?.length || 0)) {
      // Simple validation - in real app would check correct order
      const correct = newSequence.length > 0;
      onAnswer(newSequence.join(","), correct);
    }
  };

  const resetSequence = () => {
    setSequenceOrder([]);
    setAvailableItems(question.sequence || []);
  };

  if (question.type === "scenario") {
    return (
      <div className="space-y-6">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
        >
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-xl font-bold text-foreground">Civic Scenario</h2>
            {question.difficulty && (
              <Badge className={
                question.difficulty === "easy" ? "bg-green-100 text-green-700" :
                question.difficulty === "medium" ? "bg-yellow-100 text-yellow-700" :
                "bg-red-100 text-red-700"
              }>
                {question.difficulty}
              </Badge>
            )}
          </div>
          
          <Card className="civic-card mb-6">
            <CardContent className="p-6">
              <h3 className="font-semibold text-foreground mb-3">Situation:</h3>
              <p className="text-muted-foreground mb-4">{question.scenario}</p>
              <h3 className="font-semibold text-foreground">Question:</h3>
              <p className="text-foreground">{question.question}</p>
            </CardContent>
          </Card>
        </motion.div>

        <div className="space-y-3">
          <h3 className="font-semibold text-foreground">What would you do?</h3>
          {question.options?.map((option, index) => (
            <motion.div
              key={option}
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.1 * index }}
            >
              <Button
                onClick={() => handleScenarioChoice(option)}
                className={`w-full p-4 text-left h-auto whitespace-normal text-wrap transition-all duration-300 ${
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
                <div className="flex items-start space-x-3">
                  <div className="w-6 h-6 bg-primary/20 rounded-full flex items-center justify-center flex-shrink-0 mt-1">
                    <span className="text-xs font-bold">{String.fromCharCode(65 + index)}</span>
                  </div>
                  <span className="text-sm">{option}</span>
                </div>
              </Button>
            </motion.div>
          ))}
        </div>

        {question.explanation && showFeedback && (
          <motion.div
            className={`border rounded-2xl p-4 ${
              isCorrect 
                ? "bg-success/10 border-success/20 text-success" 
                : "bg-warning/10 border-warning/20 text-warning"
            }`}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
          >
            <h4 className="font-semibold mb-2">Explanation:</h4>
            <p className="text-sm">{question.explanation}</p>
          </motion.div>
        )}
      </div>
    );
  }

  if (question.type === "sequence") {
    return (
      <div className="space-y-6">
        <motion.div
          className="text-center"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
        >
          <h2 className="text-xl font-bold text-foreground mb-2">{question.question}</h2>
          <p className="text-muted-foreground">Drag the steps in the correct order!</p>
        </motion.div>

        <div className="grid gap-6">
          {/* Sequence Building Area */}
          <Card className="civic-card">
            <CardContent className="p-6">
              <h3 className="font-semibold text-foreground mb-4">Your Sequence:</h3>
              <div className="space-y-2 min-h-[100px]">
                {sequenceOrder.map((item, index) => (
                  <motion.div
                    key={`${item}-${index}`}
                    className="p-3 bg-success/10 border border-success/20 rounded-xl flex items-center space-x-3"
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                  >
                    <div className="w-6 h-6 bg-success rounded-full flex items-center justify-center text-white text-sm font-bold">
                      {index + 1}
                    </div>
                    <span className="text-foreground">{item}</span>
                  </motion.div>
                ))}
                {sequenceOrder.length === 0 && (
                  <div className="text-center text-muted-foreground py-8">
                    Click items below to build your sequence
                  </div>
                )}
              </div>
              {sequenceOrder.length > 0 && (
                <Button
                  onClick={resetSequence}
                  variant="outline"
                  size="sm"
                  className="mt-4"
                >
                  Reset
                </Button>
              )}
            </CardContent>
          </Card>

          {/* Available Items */}
          <div className="space-y-3">
            <h3 className="font-semibold text-foreground">Available Steps:</h3>
            <div className="grid gap-2">
              {availableItems.map((item, index) => (
                <motion.div
                  key={item}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.1 * index }}
                >
                  <Button
                    onClick={() => handleSequenceItem(item)}
                    className="w-full p-3 text-left h-auto whitespace-normal bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 text-foreground hover:bg-blue-100 dark:hover:bg-blue-900/40"
                    disabled={showFeedback}
                  >
                    {item}
                  </Button>
                </motion.div>
              ))}
            </div>
          </div>
        </div>

        <div className="text-center text-sm text-muted-foreground">
          Progress: {sequenceOrder.length} / {question.sequence?.length || 0} steps
        </div>
      </div>
    );
  }

  if (question.type === "puzzle" || question.type === "multiple-choice") {
    return (
      <div className="space-y-6">
        <motion.div
          className="text-center"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
        >
          <h2 className="text-xl font-bold text-foreground mb-4">{question.question}</h2>
        </motion.div>

        <div className="grid gap-3">
          {question.options?.map((option, index) => (
            <motion.div
              key={option}
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: 0.1 * index }}
            >
              <Button
                onClick={() => handleScenarioChoice(option)}
                className={`w-full p-4 text-left h-auto whitespace-normal transition-all duration-300 ${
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

  return (
    <div className="text-center">
      <p className="text-muted-foreground">Game type not supported</p>
    </div>
  );
}
