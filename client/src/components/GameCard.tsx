import { motion } from "framer-motion";
import { Button } from "@/components/ui/button";
import { Play, Star, Clock } from "lucide-react";
import { cn } from "@/lib/utils";

interface GameCardProps {
  title: string;
  description: string;
  icon: React.ReactNode;
  difficulty: "easy" | "medium" | "hard";
  timeEstimate: string;
  points: number;
  completed?: boolean;
  onPlay: () => void;
  className?: string;
}

const difficultyColors = {
  easy: "bg-green-100 text-green-700 dark:bg-green-900 dark:text-green-300",
  medium: "bg-yellow-100 text-yellow-700 dark:bg-yellow-900 dark:text-yellow-300",
  hard: "bg-red-100 text-red-700 dark:bg-red-900 dark:text-red-300",
};

export default function GameCard({
  title,
  description,
  icon,
  difficulty,
  timeEstimate,
  points,
  completed = false,
  onPlay,
  className
}: GameCardProps) {
  return (
    <motion.div
      className={cn("civic-card", className)}
      whileHover={{ y: -4 }}
      whileTap={{ scale: 0.98 }}
    >
      <div className="flex items-start justify-between mb-4">
        <div className="w-12 h-12 bg-gradient-to-r from-primary to-secondary rounded-xl flex items-center justify-center text-white">
          {icon}
        </div>
        {completed && (
          <div className="bg-success text-success-foreground rounded-full p-1">
            <Star size={16} fill="currentColor" />
          </div>
        )}
      </div>

      <h3 className="font-bold text-lg mb-2 text-foreground">{title}</h3>
      <p className="text-sm text-muted-foreground mb-4">{description}</p>

      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center space-x-3">
          <span className={cn("px-2 py-1 rounded-full text-xs font-medium", difficultyColors[difficulty])}>
            {difficulty}
          </span>
          <div className="flex items-center text-muted-foreground text-xs">
            <Clock size={12} className="mr-1" />
            {timeEstimate}
          </div>
        </div>
        <div className="flex items-center text-accent text-sm font-medium">
          <Star size={14} className="mr-1" />
          {points}
        </div>
      </div>

      <Button 
        onClick={onPlay}
        className="w-full civic-button civic-button-primary"
        size="sm"
      >
        <Play size={16} className="mr-2" />
        {completed ? "Play Again" : "Start Game"}
      </Button>
    </motion.div>
  );
}
