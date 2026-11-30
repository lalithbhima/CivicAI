import { User, Star, Settings } from "lucide-react";
import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { useUser } from "@/contexts/UserContext";
import { useAuth } from "@/contexts/AuthContext";
import { gradeLabel } from "@/lib/userProfile";
import { useLocation } from "wouter";
import { loadMegaLevelProgress, MEGA_MAX_STARS } from "@/lib/megaLevelProgress";
import {
  getCompletedLessonCount,
  getCurriculumProgressPercent,
  totalCurriculumLessons,
} from "@/lib/curriculumProgress";
import { PROGRESS_EVENT } from "@/lib/progressEvents";

export default function Header() {
  const { user } = useUser();
  const { profile } = useAuth();
  const [, navigate] = useLocation();
  const [, setTick] = useState(0);

  useEffect(() => {
    const refresh = () => setTick((t) => t + 1);
    window.addEventListener(PROGRESS_EVENT, refresh);
    window.addEventListener("storage", refresh);
    return () => {
      window.removeEventListener(PROGRESS_EVENT, refresh);
      window.removeEventListener("storage", refresh);
    };
  }, []);

  const mega = loadMegaLevelProgress();
  const totalStars = mega.totalStars;
  const curriculumPct = getCurriculumProgressPercent();
  const lessonsDone = getCompletedLessonCount();
  const lessonsTotal = totalCurriculumLessons();

  const displayName = profile?.name || user?.name || "Student";
  const grade = profile?.gradeLevel ? gradeLabel(profile.gradeLevel) : null;

  const progressMsg =
    curriculumPct === 0
      ? "Start a Civic Academy lesson to build this bar."
      : curriculumPct >= 100
        ? "All curriculum lessons complete — amazing work!"
        : `${lessonsDone} of ${lessonsTotal} curriculum lessons complete.`;

  return (
    <div className="civic-gradient-primary text-white p-4 md:p-6 lg:px-8">
      <div className="flex items-center justify-between mb-4 md:mb-6">
        <div className="flex items-center space-x-3">
          <div className="w-12 h-12 bg-white/20 rounded-full flex items-center justify-center">
            <User size={24} />
          </div>
          <div>
            <p className="text-sm opacity-75">Welcome back,</p>
            <p className="font-semibold text-lg">{displayName}</p>
            {grade && <p className="text-xs opacity-75">{grade}</p>}
          </div>
        </div>
        <div className="flex items-center space-x-3">
          <div
            className="bg-white/20 rounded-full px-3 py-1 flex items-center space-x-1"
            title={`Civic Quest stars: ${totalStars} / ${MEGA_MAX_STARS}`}
          >
            <Star size={16} className="text-yellow-300 fill-yellow-300" />
            <span className="text-sm font-medium">
              {totalStars}
              <span className="opacity-70 text-xs">/{MEGA_MAX_STARS}</span>
            </span>
          </div>
          <Button
            variant="ghost"
            size="sm"
            className="bg-white/20 rounded-full p-2 hover:bg-white/30"
            onClick={() => navigate("/settings")}
          >
            <Settings size={20} />
          </Button>
        </div>
      </div>

      <div className="bg-white/10 rounded-2xl p-4">
        <div className="flex justify-between items-center mb-2">
          <span className="text-sm font-medium">Curriculum Progress</span>
          <span className="text-sm opacity-75">{curriculumPct}%</span>
        </div>
        <div className="w-full bg-white/20 rounded-full h-3">
          <div
            className="bg-accent h-3 rounded-full transition-all duration-500"
            style={{ width: `${curriculumPct}%` }}
          />
        </div>
        <p className="text-xs mt-2 opacity-75">{progressMsg}</p>
      </div>
    </div>
  );
}
