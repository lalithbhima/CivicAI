import { motion } from "framer-motion";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Textarea } from "@/components/ui/textarea";
import { useState } from "react";

interface Question {
  id: string;
  type: "simulation" | "debate" | "essay" | "complex-scenario" | "constitutional";
  question: string;
  context?: string;
  scenario?: string;
  options?: string[];
  correctAnswer: string | boolean;
  explanation?: string;
  sides?: string[];
  writingPrompt?: string;
  difficulty?: "medium" | "hard" | "expert";
}

interface Grade68LevelProps {
  question: Question;
  onAnswer: (answer: string | boolean, correct: boolean) => void;
  showFeedback: boolean;
  isCorrect: boolean;
}

export default function Grade68Level({ question, onAnswer, showFeedback, isCorrect }: Grade68LevelProps) {
  const [selectedAnswer, setSelectedAnswer] = useState<string | null>(null);
  const [selectedSide, setSelectedSide] = useState<string | null>(null);
  const [essayText, setEssayText] = useState("");
  const [simulationChoices, setSimulationChoices] = useState<string[]>([]);

  const handleChoice = (choice: string) => {
    if (showFeedback) return;
    
    setSelectedAnswer(choice);
    const correct = choice === question.correctAnswer;
    onAnswer(choice, correct);
  };

  const handleDebateSide = (side: string) => {
    if (showFeedback) return;
    
    setSelectedSide(side);
    // For debate questions, any side can be "correct" - focus on reasoning
    onAnswer(side, true);
  };

  const handleEssaySubmit = () => {
    if (showFeedback || essayText.length < 50) return;
    
    // Basic validation - in real app would use AI or teacher review
    const correct = essayText.length >= 100;
    onAnswer(essayText, correct);
  };

  const handleSimulationChoice = (choice: string) => {
    if (showFeedback) return;
    
    const newChoices = [...simulationChoices, choice];
    setSimulationChoices(newChoices);
    
    // Complete simulation after multiple choices
    if (newChoices.length >= 3) {
      const correct = newChoices.length > 0;
      onAnswer(newChoices.join(","), correct);
    }
  };

  if (question.type === "complex-scenario") {
    return (
      <div className="space-y-6">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
        >
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-xl font-bold text-foreground">Complex Civic Challenge</h2>
            <Badge className="bg-purple-100 text-purple-700 dark:bg-purple-900 dark:text-purple-300">
              {question.difficulty || "hard"}
            </Badge>
          </div>
        </motion.div>

        <Card className="civic-card">
          <CardHeader>
            <CardTitle className="text-lg">Background Context</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-muted-foreground mb-4">{question.context}</p>
            <div className="bg-yellow-50 dark:bg-yellow-900/20 border border-yellow-200 dark:border-yellow-800 rounded-xl p-4">
              <h4 className="font-semibold text-yellow-800 dark:text-yellow-200 mb-2">Current Situation:</h4>
              <p className="text-yellow-700 dark:text-yellow-300">{question.scenario}</p>
            </div>
          </CardContent>
        </Card>

        <motion.div
          className="space-y-4"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
        >
          <h3 className="font-semibold text-foreground">Your Decision:</h3>
          <p className="text-muted-foreground">{question.question}</p>
          
          {question.options?.map((option, index) => (
            <motion.div
              key={option}
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.1 * index }}
            >
              <Button
                onClick={() => handleChoice(option)}
                className={`w-full p-6 text-left h-auto whitespace-normal transition-all duration-300 ${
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
                <div className="space-y-2">
                  <div className="flex items-center space-x-2">
                    <div className="w-6 h-6 bg-primary/20 rounded-full flex items-center justify-center">
                      <span className="text-xs font-bold">{String.fromCharCode(65 + index)}</span>
                    </div>
                    <span className="font-medium">Option {index + 1}</span>
                  </div>
                  <p className="text-sm pl-8">{option}</p>
                </div>
              </Button>
            </motion.div>
          ))}
        </motion.div>

        {question.explanation && showFeedback && (
          <motion.div
            className={`border rounded-2xl p-6 ${
              isCorrect 
                ? "bg-success/10 border-success/20" 
                : "bg-blue/10 border-blue/20"
            }`}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
          >
            <h4 className="font-semibold text-foreground mb-3">Analysis:</h4>
            <p className="text-sm text-muted-foreground">{question.explanation}</p>
          </motion.div>
        )}
      </div>
    );
  }

  if (question.type === "debate") {
    return (
      <div className="space-y-6">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
        >
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-xl font-bold text-foreground">Civic Debate</h2>
            <Badge className="bg-red-100 text-red-700 dark:bg-red-900 dark:text-red-300">
              Critical Thinking
            </Badge>
          </div>
        </motion.div>

        <Card className="civic-card">
          <CardContent className="p-6">
            <h3 className="font-semibold text-foreground mb-3">Debate Topic:</h3>
            <p className="text-lg text-foreground mb-4">{question.question}</p>
            {question.context && (
              <div className="bg-gray-50 dark:bg-gray-800 rounded-xl p-4">
                <p className="text-sm text-muted-foreground">{question.context}</p>
              </div>
            )}
          </CardContent>
        </Card>

        <div className="space-y-4">
          <h3 className="font-semibold text-foreground">Choose your position:</h3>
          <div className="grid gap-4">
            {question.sides?.map((side, index) => (
              <motion.div
                key={side}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.1 * index }}
              >
                <Button
                  onClick={() => handleDebateSide(side)}
                  className={`w-full p-6 text-left h-auto whitespace-normal transition-all duration-300 ${
                    selectedSide === side
                      ? "bg-primary text-white"
                      : "bg-white dark:bg-card border-2 border-gray-200 dark:border-gray-700 text-foreground hover:border-primary hover:scale-105"
                  }`}
                  disabled={showFeedback}
                >
                  <div className="space-y-2">
                    <div className="font-semibold">Position {index + 1}:</div>
                    <p className="text-sm">{side}</p>
                  </div>
                </Button>
              </motion.div>
            ))}
          </div>
        </div>

        {showFeedback && (
          <motion.div
            className="bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 rounded-2xl p-6"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
          >
            <h4 className="font-semibold text-blue-800 dark:text-blue-200 mb-3">Great thinking!</h4>
            <p className="text-sm text-blue-700 dark:text-blue-300">
              In a democracy, people can have different viewpoints on important issues. 
              What matters is that you think critically about the topic and consider multiple perspectives.
            </p>
          </motion.div>
        )}
      </div>
    );
  }

  if (question.type === "essay") {
    return (
      <div className="space-y-6">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
        >
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-xl font-bold text-foreground">Written Response</h2>
            <Badge className="bg-green-100 text-green-700 dark:bg-green-900 dark:text-green-300">
              Essay Question
            </Badge>
          </div>
        </motion.div>

        <Card className="civic-card">
          <CardContent className="p-6">
            <h3 className="font-semibold text-foreground mb-3">Writing Prompt:</h3>
            <p className="text-foreground mb-4">{question.writingPrompt || question.question}</p>
            <div className="bg-yellow-50 dark:bg-yellow-900/20 border border-yellow-200 dark:border-yellow-800 rounded-xl p-4">
              <h4 className="font-semibold text-yellow-800 dark:text-yellow-200 mb-2">Instructions:</h4>
              <ul className="text-sm text-yellow-700 dark:text-yellow-300 space-y-1">
                <li>• Write at least 100 words</li>
                <li>• Include specific examples</li>
                <li>• Explain your reasoning clearly</li>
                <li>• Consider different perspectives</li>
              </ul>
            </div>
          </CardContent>
        </Card>

        <motion.div
          className="space-y-4"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
        >
          <Textarea
            placeholder="Type your response here..."
            value={essayText}
            onChange={(e) => setEssayText(e.target.value)}
            className="min-h-[200px] resize-none"
            disabled={showFeedback}
          />
          <div className="flex items-center justify-between">
            <span className="text-sm text-muted-foreground">
              {essayText.length} characters (minimum 100 required)
            </span>
            <Button
              onClick={handleEssaySubmit}
              disabled={essayText.length < 50 || showFeedback}
              className="civic-button civic-button-primary"
            >
              Submit Response
            </Button>
          </div>
        </motion.div>

        {showFeedback && (
          <motion.div
            className={`border rounded-2xl p-6 ${
              isCorrect 
                ? "bg-success/10 border-success/20" 
                : "bg-warning/10 border-warning/20"
            }`}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
          >
            <h4 className="font-semibold text-foreground mb-3">Feedback:</h4>
            <p className="text-sm text-muted-foreground">
              {isCorrect 
                ? "Excellent work! Your response shows thoughtful consideration of the topic."
                : "Good start! Try to expand your response with more details and examples."
              }
            </p>
          </motion.div>
        )}
      </div>
    );
  }

  if (question.type === "simulation") {
    return (
      <div className="space-y-6">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
        >
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-xl font-bold text-foreground">Civic Simulation</h2>
            <Badge className="bg-purple-100 text-purple-700 dark:bg-purple-900 dark:text-purple-300">
              Interactive
            </Badge>
          </div>
        </motion.div>

        <Card className="civic-card">
          <CardContent className="p-6">
            <h3 className="font-semibold text-foreground mb-3">Scenario:</h3>
            <p className="text-muted-foreground mb-4">{question.scenario}</p>
            <h4 className="font-medium text-foreground">Your Role:</h4>
            <p className="text-foreground">{question.question}</p>
          </CardContent>
        </Card>

        <div className="space-y-4">
          <h3 className="font-semibold text-foreground">
            Make your decisions: ({simulationChoices.length}/3)
          </h3>
          {question.options?.map((option, index) => (
            <motion.div
              key={option}
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.1 * index }}
            >
              <Button
                onClick={() => handleSimulationChoice(option)}
                className={`w-full p-4 text-left h-auto whitespace-normal transition-all duration-300 ${
                  simulationChoices.includes(option)
                    ? "bg-success/20 border-success/40 text-success"
                    : "bg-white dark:bg-card border-2 border-gray-200 dark:border-gray-700 text-foreground hover:border-primary hover:scale-105"
                }`}
                disabled={showFeedback || simulationChoices.includes(option)}
              >
                <div className="flex items-start space-x-3">
                  <div className="w-6 h-6 bg-primary/20 rounded-full flex items-center justify-center flex-shrink-0 mt-1">
                    {simulationChoices.includes(option) ? "✓" : index + 1}
                  </div>
                  <span className="text-sm">{option}</span>
                </div>
              </Button>
            </motion.div>
          ))}
        </div>

        {simulationChoices.length > 0 && (
          <motion.div
            className="bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 rounded-2xl p-4"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
          >
            <h4 className="font-semibold text-blue-800 dark:text-blue-200 mb-2">Your Choices:</h4>
            <ul className="text-sm text-blue-700 dark:text-blue-300 space-y-1">
              {simulationChoices.map((choice, index) => (
                <li key={index}>• {choice}</li>
              ))}
            </ul>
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
