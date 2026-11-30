import { motion } from "framer-motion";
import { CheckCircle, Clock, Lock } from "lucide-react";
import { cn } from "@/lib/utils";

interface ProgressCardProps {
  title: string;
  description: string;
  progress: number;
  status: "completed" | "in-progress" | "locked";
  icon: React.ReactNode;
  onStart?: () => void;
}

export default function ProgressCard({
  title,
  description,
  progress,
  status,
  icon,
  onStart
}: ProgressCardProps) {
  const statusConfig = {
    completed: {
      bgColor: "bg-success",
      iconColor: "text-white",
      icon: <CheckCircle size={16} />,
      barColor: "bg-success"
    },
    "in-progress": {
      bgColor: "bg-primary",
      iconColor: "text-white",
      icon: <Clock size={16} />,
      barColor: "bg-primary"
    },
    locked: {
      bgColor: "bg-gray-300 dark:bg-gray-600",
      iconColor: "text-gray-500 dark:text-gray-400",
      icon: <Lock size={16} />,
      barColor: "bg-gray-300 dark:bg-gray-600"
    }
  };

  const config = statusConfig[status];

  return (
    <motion.div
      className={cn(
        "civic-card cursor-pointer",
        status === "in-progress" && "border-l-4 border-l-primary",
        status === "locked" && "opacity-75"
      )}
      whileHover={status !== "locked" ? { y: -2 } : {}}
      onClick={status !== "locked" ? onStart : undefined}
    >
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center space-x-3">
          <div className={cn("w-10 h-10 rounded-xl flex items-center justify-center", config.bgColor)}>
            <div className={config.iconColor}>
              {icon}
            </div>
            {status === "in-progress" && (
              <div className="absolute animate-pulse">
                {config.icon}
              </div>
            )}
            {status !== "in-progress" && config.icon}
          </div>
          <div>
            <h4 className="font-semibold text-foreground">{title}</h4>
            <p className="text-xs text-muted-foreground">{description}</p>
          </div>
        </div>
        <div className="text-right">
          <div className={cn(
            "text-sm font-semibold",
            status === "completed" && "text-success",
            status === "in-progress" && "text-primary",
            status === "locked" && "text-gray-400"
          )}>
            {progress}%
          </div>
          <div className="text-xs text-muted-foreground">
            {status === "completed" && "Complete"}
            {status === "in-progress" && "In Progress"}
            {status === "locked" && "Locked"}
          </div>
        </div>
      </div>
      
      <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-2">
        <motion.div 
          className={cn("h-2 rounded-full transition-all duration-500", config.barColor)}
          initial={{ width: 0 }}
          animate={{ width: `${progress}%` }}
          transition={{ duration: 1, delay: 0.2 }}
        />
      </div>
    </motion.div>
  );
}
