import { useLocation } from "wouter";
import { Home, Newspaper, Calendar, Users, Vote, Gamepad2, User } from "lucide-react";
import { cn } from "@/lib/utils";

const navItems = [
  { path: "/", icon: Home, label: "Home" },
  { path: "/news", icon: Newspaper, label: "News" },
  { path: "/events", icon: Calendar, label: "Events" },
  { path: "/officials", icon: Users, label: "Officials" },
  { path: "/voter-tools", icon: Vote, label: "Voting" },
  { path: "/games", icon: Gamepad2, label: "Games" },
  { path: "/settings", icon: User, label: "Profile" },
];

const hiddenNavPaths = ["/auth", "/ai", "/ai-chat", "/ai-summarizer", "/ai-quiz", "/ai-scenario", "/ai-voice", "/ai-policy", "/ai-simplify", "/ai-judging", "/ai-super-agent"];

export default function Navigation() {
  const [location, navigate] = useLocation();

  if (
    hiddenNavPaths.some((p) => location === p || location.startsWith(p + "/")) ||
    location.startsWith("/resource/") ||
    location.startsWith("/parent/")
  ) {
    return null;
  }

  return (
    <div className="fixed bottom-0 left-0 right-0 z-50 bg-white/95 dark:bg-card/95 backdrop-blur-md border-t border-gray-200 dark:border-border px-2 py-2 shadow-[0_-4px_20px_rgba(0,0,0,0.08)]">
      <div className="mx-auto w-full max-w-5xl flex items-center justify-around md:justify-evenly md:px-4">
        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive = location === item.path;

          return (
            <button
              key={item.path}
              type="button"
              onClick={() => navigate(item.path)}
              className={cn(
                "flex flex-col items-center space-y-1 p-2 md:px-4 md:py-2 rounded-lg transition-all duration-200",
                isActive
                  ? "text-primary bg-primary/10"
                  : "text-gray-400 hover:text-primary hover:bg-primary/5",
              )}
            >
              <Icon size={20} className="md:h-5 md:w-5" />
              <span className="text-[10px] md:text-xs font-medium">{item.label}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
