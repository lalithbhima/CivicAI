import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import type { LevelQuestion } from "@/data/levelMapData";

interface LevelQuestionViewProps {
  question: LevelQuestion;
  showFeedback: boolean;
  isCorrect: boolean;
  onAnswer: (correct: boolean) => void;
}

export default function LevelQuestionView({
  question,
  showFeedback,
  isCorrect,
  onAnswer,
}: LevelQuestionViewProps) {
  const [selectedAnswer, setSelectedAnswer] = useState<string | null>(null);
  const [sequenceOrder, setSequenceOrder] = useState<string[]>([]);
  const [availableItems, setAvailableItems] = useState<string[]>([]);

  useEffect(() => {
    setSelectedAnswer(null);
    setSequenceOrder([]);
    setAvailableItems(question.sequence ? [...question.sequence].sort(() => Math.random() - 0.5) : []);
  }, [question.id, question.sequence]);

  const handleMcqOrScenario = (choice: string) => {
    if (showFeedback) return;
    setSelectedAnswer(choice);
    onAnswer(choice === question.correctAnswer);
  };

  const handleSequenceItem = (item: string) => {
    if (showFeedback) return;
    const newAvailable = availableItems.filter((i) => i !== item);
    const newSequence = [...sequenceOrder, item];
    setAvailableItems(newAvailable);
    setSequenceOrder(newSequence);

    if (newSequence.length === (question.sequence?.length || 0)) {
      const expected = question.correctSequence || question.sequence || [];
      const correct =
        newSequence.length === expected.length &&
        newSequence.every((step, i) => step === expected[i]);
      onAnswer(correct);
    }
  };

  const resetSequence = () => {
    setSequenceOrder([]);
    setAvailableItems(question.sequence ? [...question.sequence].sort(() => Math.random() - 0.5) : []);
  };

  if (question.type === "scenario") {
    return (
      <div className="space-y-5">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-bold text-foreground">Civic Scenario</h2>
          <Badge className="bg-orange-100 text-orange-700 dark:bg-orange-900 dark:text-orange-300">
            {question.difficulty === "hard" ? "Hard" : "Challenge"}
          </Badge>
        </div>

        {question.image && <div className="text-center text-5xl">{question.image}</div>}

        <Card className="civic-card">
          <CardContent className="p-4">
            <h3 className="font-semibold text-foreground mb-2 text-sm">Situation</h3>
            <p className="text-sm text-muted-foreground mb-4">{question.scenario}</p>
            <h3 className="font-semibold text-foreground mb-1 text-sm">Question</h3>
            <p className="text-foreground text-sm">{question.question}</p>
          </CardContent>
        </Card>

        <p className="font-semibold text-sm text-foreground">What would you do?</p>
        <div className="grid gap-3">
          {question.options?.map((option, index) => (
            <Button
              key={option}
              onClick={() => handleMcqOrScenario(option)}
              disabled={showFeedback}
              className={`w-full p-4 text-left h-auto whitespace-normal justify-start ${
                selectedAnswer === option
                  ? showFeedback
                    ? isCorrect
                      ? "bg-success text-white"
                      : "bg-warning text-white"
                    : "bg-primary text-white"
                  : "bg-white dark:bg-card border-2 border-gray-200 dark:border-gray-700 text-foreground hover:border-primary"
              }`}
            >
              <span className="w-7 h-7 rounded-full bg-primary/10 flex items-center justify-center text-xs font-bold mr-3 shrink-0">
                {String.fromCharCode(65 + index)}
              </span>
              {option}
            </Button>
          ))}
        </div>
      </div>
    );
  }

  if (question.type === "sequence") {
    return (
      <div className="space-y-5">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-bold text-foreground">Sort in Order</h2>
          <Badge className="bg-purple-100 text-purple-700 dark:bg-purple-900 dark:text-purple-300">
            Tap steps in order
          </Badge>
        </div>

        {question.image && <div className="text-center text-5xl">{question.image}</div>}
        <p className="text-center text-foreground font-medium">{question.question}</p>

        <Card className="civic-card">
          <CardContent className="p-4">
            <h3 className="font-semibold text-sm mb-3">Your order:</h3>
            <div className="space-y-2 min-h-[80px]">
              {sequenceOrder.map((item, index) => (
                <div
                  key={`${item}-${index}`}
                  className="p-3 bg-success/10 border border-success/20 rounded-xl flex items-center gap-3 text-sm"
                >
                  <span className="w-6 h-6 bg-success rounded-full flex items-center justify-center text-white text-xs font-bold shrink-0">
                    {index + 1}
                  </span>
                  {item}
                </div>
              ))}
              {sequenceOrder.length === 0 && (
                <p className="text-center text-muted-foreground text-sm py-6">
                  Tap the steps below in the correct order
                </p>
              )}
            </div>
            {sequenceOrder.length > 0 && !showFeedback && (
              <Button onClick={resetSequence} variant="outline" size="sm" className="mt-3">
                Reset
              </Button>
            )}
          </CardContent>
        </Card>

        <div className="space-y-2">
          <h3 className="font-semibold text-sm">Available steps:</h3>
          {availableItems.map((item) => (
            <Button
              key={item}
              onClick={() => handleSequenceItem(item)}
              disabled={showFeedback}
              className="w-full p-3 text-left h-auto whitespace-normal bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 text-foreground hover:bg-blue-100"
            >
              {item}
            </Button>
          ))}
        </div>

        <p className="text-center text-xs text-muted-foreground">
          {sequenceOrder.length} / {question.sequence?.length || 0} steps placed
        </p>
      </div>
    );
  }

  // multiple-choice (default)
  return (
    <div className="space-y-5">
      {question.image && <div className="text-center text-5xl">{question.image}</div>}
      <h2 className="text-xl font-bold text-foreground text-center">{question.question}</h2>
      <div className="grid gap-3">
        {question.options?.map((option, index) => (
          <Button
            key={option}
            onClick={() => handleMcqOrScenario(option)}
            disabled={showFeedback}
            className={`w-full p-4 text-left h-auto whitespace-normal justify-start ${
              selectedAnswer === option
                ? showFeedback
                  ? isCorrect
                    ? "bg-success text-white"
                    : "bg-warning text-white"
                  : "bg-primary text-white"
                : "bg-white dark:bg-card border-2 border-gray-200 dark:border-gray-700 text-foreground hover:border-primary hover:scale-[1.02]"
            }`}
          >
            <span className="w-7 h-7 rounded-full bg-primary/10 flex items-center justify-center text-xs font-bold mr-3 shrink-0">
              {String.fromCharCode(65 + index)}
            </span>
            {option}
          </Button>
        ))}
      </div>
    </div>
  );
}
