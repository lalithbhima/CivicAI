import { useEffect, useMemo, useState } from "react";
import { motion } from "framer-motion";
import Header from "@/components/Header";
import ProgressCard from "@/components/ProgressCard";
import { Button } from "@/components/ui/button";
import { BookOpen, Vote, Users, Building2, Trophy, Medal, Play, Bot, GraduationCap, QrCode, DollarSign, PenLine, BookMarked, Lightbulb, Target, Gamepad2, Lock, Scale, Sparkles, Briefcase, CircleDot, ListChecks, Accessibility, ShieldCheck, CalendarDays, Award, Link2, MapPinned } from "lucide-react";
import { useLocation } from "wouter";
import { loadMegaLevelProgress, getMegaCurrentLevel } from "@/lib/megaLevelProgress";
import { MEGA_TOTAL_LEVELS } from "@/data/civicMegaLevelData";
import { getGameBadges, getNextBadge, getUnlockedBadges } from "@/lib/gameBadges";
import { PROGRESS_EVENT } from "@/lib/progressEvents";

export default function Home() {
  const [, navigate] = useLocation();
  const [tick, setTick] = useState(0);

  useEffect(() => {
    const refresh = () => setTick((t) => t + 1);
    window.addEventListener(PROGRESS_EVENT, refresh);
    window.addEventListener("storage", refresh);
    return () => {
      window.removeEventListener(PROGRESS_EVENT, refresh);
      window.removeEventListener("storage", refresh);
    };
  }, []);

  const megaProgress = useMemo(() => loadMegaLevelProgress(), [tick]);
  const completedLevels = megaProgress.completedLevels.length;
  const currentLevel = getMegaCurrentLevel(megaProgress);
  const megaProgressPct = Math.round((completedLevels / MEGA_TOTAL_LEVELS) * 100);
  const allComplete = completedLevels >= MEGA_TOTAL_LEVELS;
  const megaStatus = allComplete ? ("completed" as const) : ("in-progress" as const);
  const megaDescription = allComplete
    ? `100 levels complete • ${megaProgress.totalStars} stars earned`
    : completedLevels > 0
      ? `Level ${currentLevel} of ${MEGA_TOTAL_LEVELS} • ${completedLevels} levels done • ${megaProgress.totalStars} stars`
      : "100 levels • 3 questions each • all CIVICAI topics";

  const unlockedBadges = useMemo(() => getUnlockedBadges(megaProgress), [megaProgress]);
  const nextBadge = useMemo(() => getNextBadge(megaProgress), [megaProgress]);
  const allBadges = useMemo(() => getGameBadges(megaProgress), [megaProgress]);

  const quickActions = [
    {
      title: "Voting Game",
      description: "Practice democracy",
      icon: <Vote size={20} />,
      path: "/games"
    },
    {
      title: "Civic Quest",
      description: "100 levels · 3 questions each",
      icon: <Gamepad2 size={20} />,
      path: "/games"
    },
    {
      title: "Constitution",
      description: "Explore the basics",
      icon: <Building2 size={20} />,
      path: "/games"
    },
    {
      title: "Community",
      description: "Learn together",
      icon: <Users size={20} />,
      path: "/events"
    }
  ];

  const learningPath = [
    {
      title: "Civic 100-Level Path",
      description: megaDescription,
      progress: megaProgressPct,
      status: megaStatus,
      icon: <Target size={16} />,
    },
  ];

  return (
    <div className="pb-4">
      <Header />
      
      <div className="p-4 md:p-6 lg:p-8 space-y-6 md:space-y-8">
        {/* Featured Lesson Card */}
        <motion.div 
          className="civic-gradient-warm rounded-3xl p-6 md:p-8 text-white md:flex md:items-stretch md:gap-8"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          data-agent-orb="home-hero"
          data-agent-label="Today's lesson"
        >
          <div className="md:flex-1 md:flex md:flex-col md:justify-between">
            <div className="flex items-center justify-between mb-4 md:mb-6">
              <div>
                <h3 className="text-xl md:text-2xl lg:text-3xl font-bold mb-1">Today's Lesson</h3>
                <p className="text-sm md:text-base opacity-90">Civic Academy — Policy & Government</p>
              </div>
              <div className="w-16 h-16 md:w-20 md:h-20 bg-white/20 rounded-2xl flex items-center justify-center animate-pulse-slow md:hidden">
                <Building2 size={32} />
              </div>
            </div>
            
            <div className="w-full h-24 md:h-28 bg-white/10 rounded-2xl mb-4 md:mb-6 flex items-center justify-center md:hidden">
              <BookOpen size={32} className="text-white/60" />
            </div>
            
            <Button 
              onClick={() => navigate("/curriculum")}
              className="bg-white text-purple-600 hover:bg-white/90 px-6 py-3 rounded-xl font-semibold w-full md:w-auto md:min-w-[220px] transform hover:scale-105 transition-all duration-300"
            >
              Start Learning! <Play className="ml-2 h-4 w-4" />
            </Button>
          </div>
          <div className="hidden md:flex md:w-56 lg:w-72 shrink-0 items-center justify-center rounded-2xl bg-white/10">
            <BookOpen size={64} className="text-white/70" />
          </div>
        </motion.div>

        {/* Civic Academy Hub */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.15 }}
        >
          <h3 className="text-lg md:text-xl font-bold text-foreground mb-4">Civic Academy</h3>
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-6 gap-3 md:gap-4">
            {[
              { title: "Curriculum", desc: "28 interactive modules", icon: <GraduationCap size={18} />, path: "/curriculum", bg: "bg-blue-100 dark:bg-blue-900", text: "text-blue-600 dark:text-blue-300", orb: "home-curriculum" },
              { title: "Journal", desc: "Reflect & write openly", icon: <PenLine size={18} />, path: "/journal", bg: "bg-green-100 dark:bg-green-900", text: "text-green-600 dark:text-green-300", orb: "home-journal" },
              { title: "QR Codes", desc: "Create shareable codes", icon: <QrCode size={18} />, path: "/qr", bg: "bg-purple-100 dark:bg-purple-900", text: "text-purple-600 dark:text-purple-300", orb: "home-qr" },
              { title: "Funding", desc: "Grants + scholarship matcher", icon: <DollarSign size={18} />, path: "/funding", bg: "bg-amber-100 dark:bg-amber-900", text: "text-amber-600 dark:text-amber-300", orb: "home-funding" },
              { title: "Connections", desc: "Programs + partner org hub", icon: <Users size={18} />, path: "/connections", bg: "bg-teal-100 dark:bg-teal-900", text: "text-teal-600 dark:text-teal-300", orb: "home-connections" },
              { title: "Glossary", desc: "Civic & policy terms", icon: <BookMarked size={18} />, path: "/glossary", bg: "bg-indigo-100 dark:bg-indigo-900", text: "text-indigo-600 dark:text-indigo-300", orb: "home-glossary" },
              { title: "Portfolio", desc: "Auto-build & export PDF", icon: <Briefcase size={18} />, path: "/portfolio", bg: "bg-sky-100 dark:bg-sky-900", text: "text-sky-600 dark:text-sky-300", orb: "home-portfolio" },
              { title: "Peer Circles", desc: "Live discussion rooms", icon: <CircleDot size={18} />, path: "/circles", bg: "bg-cyan-100 dark:bg-cyan-900", text: "text-cyan-600 dark:text-cyan-300", orb: "home-circles" },
              { title: "Playbooks", desc: "Step-by-step action kits", icon: <ListChecks size={18} />, path: "/playbooks", bg: "bg-orange-100 dark:bg-orange-900", text: "text-orange-600 dark:text-orange-300", orb: "home-playbooks" },
              { title: "Accessibility", desc: "Reading & contrast tools", icon: <Accessibility size={18} />, path: "/accessibility", bg: "bg-slate-100 dark:bg-slate-800", text: "text-slate-600 dark:text-slate-300", orb: "home-accessibility" },
              { title: "Verified Sources", desc: ".gov/.edu citation badges", icon: <ShieldCheck size={18} />, path: "/verified-sources", bg: "bg-emerald-100 dark:bg-emerald-900", text: "text-emerald-600 dark:text-emerald-300", orb: "home-verified" },
              { title: "Civic Calendar", desc: "Elections & reminders", icon: <CalendarDays size={18} />, path: "/civic-calendar", bg: "bg-violet-100 dark:bg-violet-900", text: "text-violet-600 dark:text-violet-300", orb: "home-calendar" },
              { title: "Credentials", desc: "20 AI knowledge badges", icon: <Award size={18} />, path: "/credentials", bg: "bg-yellow-100 dark:bg-yellow-900", text: "text-yellow-700 dark:text-yellow-300", orb: "home-credentials" },
              { title: "Parent Bridge", desc: "Optional family share links", icon: <Link2 size={18} />, path: "/parent-bridge", bg: "bg-pink-100 dark:bg-pink-900", text: "text-pink-600 dark:text-pink-300", orb: "home-parent" },
              { title: "Impact Map", desc: "Projects near your address", icon: <MapPinned size={18} />, path: "/impact-map", bg: "bg-lime-100 dark:bg-lime-900", text: "text-lime-700 dark:text-lime-300", orb: "home-impact" },
            ].map((item) => (
              <div
                key={item.title}
                className="civic-card cursor-pointer"
                data-agent-orb={item.orb}
                data-agent-label={item.title}
                data-agent-click="true"
                onClick={() => navigate(item.path)}
              >
                <div className={`w-10 h-10 ${item.bg} rounded-xl flex items-center justify-center mb-2 ${item.text}`}>
                  {item.icon}
                </div>
                <h4 className="font-semibold text-sm">{item.title}</h4>
                <p className="text-xs text-muted-foreground">{item.desc}</p>
              </div>
            ))}
          </div>
        </motion.div>

        {/* Quick Actions Grid */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.2 }}
        >
          <h3 className="text-lg md:text-xl font-bold text-foreground mb-4">Quick Actions</h3>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {quickActions.map((action, index) => (
              <motion.div
                key={action.title}
                className="civic-card cursor-pointer"
                whileHover={{ y: -4 }}
                whileTap={{ scale: 0.98 }}
                onClick={() => navigate(action.path)}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.4, delay: 0.1 * index }}
              >
                <div className="w-12 h-12 bg-blue-100 dark:bg-blue-900 rounded-xl flex items-center justify-center mb-3">
                  <div className="text-blue-600 dark:text-blue-300">
                    {action.icon}
                  </div>
                </div>
                <h4 className="font-semibold text-foreground mb-1">{action.title}</h4>
                <p className="text-xs text-muted-foreground mb-3">{action.description}</p>
                <Button
                  size="sm"
                  className="w-full bg-blue-50 dark:bg-blue-900/50 text-blue-600 dark:text-blue-300 hover:bg-blue-100 dark:hover:bg-blue-900 font-medium"
                >
                  {action.title.includes("Game") || action.title.includes("Quiz") ? "Play Now" : 
                   action.title.includes("Constitution") ? "Explore" : "Join In"}
                </Button>
              </motion.div>
            ))}
          </div>
        </motion.div>

        {/* AI Tools Section */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.7 }}
        >
          <h3 className="text-lg font-bold text-foreground mb-4">AI Tools</h3>
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
            {/* AI Assistant */}
            <div
              className="civic-card cursor-pointer"
              onClick={() => navigate("/ai")}
              data-agent-orb="home-ai"
              data-agent-label="AI Assistant"
              data-agent-click="true"
            >
              <div className="w-12 h-12 bg-purple-100 dark:bg-purple-900 rounded-xl flex items-center justify-center mb-3">
                <Bot size={20} className="text-purple-600 dark:text-purple-300" />
              </div>
              <h4 className="font-semibold text-foreground mb-1">AI Assistant</h4>
              <p className="text-xs text-muted-foreground mb-3">
                Ask civics & gov questions
              </p>
              <Button
                size="sm"
                className="w-full bg-purple-50 dark:bg-purple-900/50 text-purple-600 dark:text-purple-300 hover:bg-purple-100 dark:hover:bg-purple-900 font-medium"
                onClick={() => navigate("/ai")}
              >
                Chat Now
              </Button>
            </div>
            {/* AI Text Summarizer */}
            <div
              className="civic-card cursor-pointer"
              onClick={() => navigate("/ai-summarizer")}
            >
              <div className="w-12 h-12 bg-purple-100 dark:bg-purple-900 rounded-xl flex items-center justify-center mb-3">
                <BookOpen size={20} className="text-purple-600 dark:text-purple-300" />
              </div>
              <h4 className="font-semibold text-foreground mb-1">AI Summarizer</h4>
              <p className="text-xs text-muted-foreground mb-3">
                Instantly summarize articles, documents, or any text for quick understanding.
              </p>
              <Button
                size="sm"
                className="w-full bg-purple-50 dark:bg-purple-900/50 text-purple-600 dark:text-purple-300 hover:bg-purple-100 dark:hover:bg-purple-900 font-medium"
                onClick={() => navigate("/ai-summarizer")}
              >
                Summarize Now
              </Button>
            </div>
            {/* Personalized Quizzes and Adaptive Learning */}
            <div
              className="civic-card cursor-pointer"
              onClick={() => navigate("/ai-quiz")}
            >
              <div className="w-12 h-12 bg-purple-100 dark:bg-purple-900 rounded-xl flex items-center justify-center mb-3">
                <Play size={20} className="text-purple-600 dark:text-purple-300" />
              </div>
              <h4 className="font-semibold text-foreground mb-1">Personalized Quizzes</h4>
              <p className="text-xs text-muted-foreground mb-3">
                Take quizzes tailored to your strengths and weaknesses, adapting as you learn.
              </p>
              <Button
                size="sm"
                className="w-full bg-purple-50 dark:bg-purple-900/50 text-purple-600 dark:text-purple-300 hover:bg-purple-100 dark:hover:bg-purple-900 font-medium"
                onClick={() => navigate("/ai-quiz")}
              >
                Try Now
              </Button>
            </div>

            {/* AI-Powered Scenario Generator */}
            <div
              className="civic-card cursor-pointer"
              onClick={() => navigate("/ai-scenario")}
            >
              <div className="w-12 h-12 bg-purple-100 dark:bg-purple-900 rounded-xl flex items-center justify-center mb-3">
                <Bot size={20} className="text-purple-600 dark:text-purple-300" />
              </div>
              <h4 className="font-semibold text-foreground mb-1">Scenario Generator</h4>
              <p className="text-xs text-muted-foreground mb-3">
                Generate real-world civic scenarios for practice, discussion, or debate.
              </p>
              <Button
                size="sm"
                className="w-full bg-purple-50 dark:bg-purple-900/50 text-purple-600 dark:text-purple-300 hover:bg-purple-100 dark:hover:bg-purple-900 font-medium"
                onClick={() => navigate("/ai-scenario")}
              >
                Generate
              </Button>
            </div>

            {/* Voice Assistant for Civic Facts */}
            <div
              className="civic-card cursor-pointer"
              onClick={() => navigate("/ai-voice")}
            >
              <div className="w-12 h-12 bg-purple-100 dark:bg-purple-900 rounded-xl flex items-center justify-center mb-3">
                <Scale size={20} className="text-purple-600 dark:text-purple-300" />
              </div>
              <h4 className="font-semibold text-foreground mb-1">Voice Assistant</h4>
              <p className="text-xs text-muted-foreground mb-3">
                Ask questions and hear answers about civics and government—hands free!
              </p>
              <Button
                size="sm"
                className="w-full bg-purple-50 dark:bg-purple-900/50 text-purple-600 dark:text-purple-300 hover:bg-purple-100 dark:hover:bg-purple-900 font-medium"
                onClick={() => navigate("/ai-voice")}
              >
                Speak Now
              </Button>
            </div>

            {/* Create your own policy */}
            <div
              className="civic-card cursor-pointer"
              onClick={() => navigate("/ai-policy")}
            >
              <div className="w-12 h-12 bg-purple-100 dark:bg-purple-900 rounded-xl flex items-center justify-center mb-3">
                <BookOpen size={20} className="text-purple-600 dark:text-purple-300" />
              </div>
              <h4 className="font-semibold text-foreground mb-1">Create Your Own Policy</h4>
              <p className="text-xs text-muted-foreground mb-3">
                Draft, edit, and share your own civic policies or solutions with AI guidance.
              </p>
              <Button
                size="sm"
                className="w-full bg-purple-50 dark:bg-purple-900/50 text-purple-600 dark:text-purple-300 hover:bg-purple-100 dark:hover:bg-purple-900 font-medium"
                onClick={() => navigate("/ai-policy")}
              >
                Create Policy
              </Button>
            </div>

            {/* Explain It Simply */}
            <div
              className="civic-card cursor-pointer"
              onClick={() => navigate("/ai-simplify")}
            >
              <div className="w-12 h-12 bg-amber-100 dark:bg-amber-900 rounded-xl flex items-center justify-center mb-3">
                <Lightbulb size={20} className="text-amber-600 dark:text-amber-300" />
              </div>
              <h4 className="font-semibold text-foreground mb-1">Explain It Simply</h4>
              <p className="text-xs text-muted-foreground mb-3">
                AI breaks down any civic concept with metaphors and language you choose.
              </p>
              <Button
                size="sm"
                className="w-full bg-amber-50 dark:bg-amber-900/50 text-amber-600 dark:text-amber-300 hover:bg-amber-100 dark:hover:bg-amber-900 font-medium"
                onClick={() => navigate("/ai-simplify")}
              >
                Simplify Now
              </Button>
            </div>

            {/* Super Agent — dedicated mission screen, then orb flies to destination */}
            <div
              className="civic-card cursor-pointer"
              onClick={() => navigate("/ai-super-agent")}
              data-agent-orb="home-super-agent"
              data-agent-label="Super Agent"
              data-agent-click="true"
            >
              <div className="w-12 h-12 bg-sky-100 dark:bg-sky-900 rounded-xl flex items-center justify-center mb-3">
                <Sparkles size={20} className="text-sky-600 dark:text-sky-300" />
              </div>
              <h4 className="font-semibold text-foreground mb-1">Super Agent</h4>
              <p className="text-xs text-muted-foreground mb-3">
                Open the Super Agent screen, ask with voice or type, then watch the orb fly you to the right place.
              </p>
              <Button
                size="sm"
                className="w-full bg-sky-50 dark:bg-sky-900/50 text-sky-700 dark:text-sky-200 hover:bg-sky-100 dark:hover:bg-sky-900 font-medium"
                onClick={(e) => {
                  e.stopPropagation();
                  navigate("/ai-super-agent");
                }}
              >
                Launch Agent
              </Button>
            </div>
          </div>
        </motion.div>

        {/* Judging Simulation — separate RAG section */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.75 }}
        >
          <h3 className="text-lg font-bold text-foreground mb-4">Judging Simulation</h3>
          <div
            className="civic-card cursor-pointer"
            onClick={() => navigate("/ai-judging")}
            data-agent-orb="home-judging"
            data-agent-label="Judging Simulation"
            data-agent-click="true"
          >
            <div className="flex flex-col sm:flex-row sm:items-center gap-4">
              <div className="w-14 h-14 bg-indigo-100 dark:bg-indigo-900 rounded-xl flex items-center justify-center shrink-0">
                <Scale size={24} className="text-indigo-600 dark:text-indigo-300" />
              </div>
              <div className="flex-1 min-w-0">
                <h4 className="font-semibold text-foreground mb-1">RAG Mock Court & Debate</h4>
                <p className="text-xs text-muted-foreground mb-3">
                  Simulate a judge who only uses a real document pack (Constitution, Bill of Rights,
                  landmark case summaries). Create a topic or pick a preset, choose a side without
                  bias, get a grounded ruling — or host a multiplayer wait room for classmates.
                </p>
                <Button
                  size="sm"
                  className="bg-indigo-50 dark:bg-indigo-900/50 text-indigo-700 dark:text-indigo-200 hover:bg-indigo-100 dark:hover:bg-indigo-900 font-medium"
                  onClick={() => navigate("/ai-judging")}
                >
                  Enter courtroom
                </Button>
              </div>
            </div>
          </div>
        </motion.div>

        {/* Civic Quest badges — unlock every 10 levels */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.4 }}
        >
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-bold text-foreground">Badges</h3>
            <span className="text-xs text-muted-foreground">
              {unlockedBadges.length}/{allBadges.length} unlocked
            </span>
          </div>
          {unlockedBadges.length === 0 ? (
            <div className="civic-card">
              <p className="text-sm text-muted-foreground">
                Complete 10 Civic Quest levels to earn your first badge.
                {nextBadge ? ` Next: ${nextBadge.title} at level ${nextBadge.milestone}.` : ""}
              </p>
              <Button size="sm" className="mt-3" onClick={() => navigate("/games")}>
                Play Civic Quest
              </Button>
            </div>
          ) : (
            <div className="space-y-3">
              {[...unlockedBadges].reverse().map((badge, index) => (
                <motion.div
                  key={badge.id}
                  className="civic-card"
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ duration: 0.4, delay: 0.05 * index }}
                >
                  <div className="flex items-center space-x-4">
                    <div className="w-12 h-12 bg-accent rounded-full flex items-center justify-center">
                      {badge.milestone >= 100 ? (
                        <Trophy size={20} className="text-white" />
                      ) : (
                        <Medal size={20} className="text-white" />
                      )}
                    </div>
                    <div className="flex-1">
                      <h4 className="font-semibold text-foreground">{badge.title}</h4>
                      <p className="text-sm text-muted-foreground">{badge.description}</p>
                      <p className="text-xs text-accent font-medium mt-1">Level {badge.milestone} milestone</p>
                    </div>
                  </div>
                </motion.div>
              ))}
              {nextBadge && (
                <div className="civic-card border-dashed opacity-80">
                  <div className="flex items-center space-x-4">
                    <div className="w-12 h-12 bg-muted rounded-full flex items-center justify-center">
                      <Lock size={18} className="text-muted-foreground" />
                    </div>
                    <div className="flex-1">
                      <h4 className="font-semibold text-foreground">Next: {nextBadge.title}</h4>
                      <p className="text-sm text-muted-foreground">
                        {nextBadge.milestone - completedLevels} more level
                        {nextBadge.milestone - completedLevels === 1 ? "" : "s"} to unlock
                      </p>
                    </div>
                  </div>
                </div>
              )}
            </div>
          )}
        </motion.div>

        {/* Learning Path Progress */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.6 }}
        >
          <h3 className="text-lg font-bold text-foreground mb-4">Learning Path</h3>
          <p className="text-xs text-muted-foreground mb-3 -mt-2">
            100 levels with 3 questions each — resume, government, LCAP, funding, research, policy, and every CIVICAI module.
          </p>
          <div className="space-y-3" data-agent-orb="home-games" data-agent-label="Civic Quest">
            {learningPath.map((module) => (
              <ProgressCard
                key={module.title}
                title={module.title}
                description={module.description}
                progress={module.progress}
                status={module.status}
                icon={module.icon}
                onStart={() => navigate("/games")}
              />
            ))}
          </div>
          <Button
            className="w-full mt-3"
            variant="outline"
            onClick={() => navigate("/games")}
          >
            {allComplete ? "Review Path" : completedLevels > 0 ? `Continue Level ${currentLevel}` : "Start 100-Level Path"}
          </Button>
        </motion.div>
      </div>
    </div>
  );
}
