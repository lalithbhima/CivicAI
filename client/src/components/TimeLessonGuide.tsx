import { Video, Trophy, Clock, Sparkles, Target } from "lucide-react";
import { TIME_MODULE_OBJECTIVES, TIME_PROGRAM_INCENTIVE } from "@/data/timeLessonContent";

interface TimeLessonGuideProps {
  lessonId: string;
}

export default function TimeLessonGuide({ lessonId }: TimeLessonGuideProps) {
  return (
    <div className="space-y-3">
      <div className="rounded-xl border-2 border-teal-300 bg-teal-50 p-3 text-sm text-teal-950">
        <p className="font-bold flex items-center gap-2 mb-2">
          <Target size={16} /> Pro Youth Time Management — What You Must Do
        </p>
        <ul className="space-y-1.5 text-xs leading-relaxed list-disc pl-4">
          {TIME_MODULE_OBJECTIVES.map((obj) => (
            <li key={obj}>{obj}</li>
          ))}
        </ul>
      </div>

      {lessonId === "schedule-builder" && (
        <>
          <div className="grid gap-2 sm:grid-cols-2">
            <div className="rounded-xl border border-purple-200 bg-purple-50 p-3 text-xs text-purple-900">
              <p className="font-semibold flex items-center gap-1 mb-1">
                <Video size={14} /> Step 1: Sample schedule
              </p>
              Fill in planned times for each block below before your day starts.
            </div>
            <div className="rounded-xl border border-blue-200 bg-blue-50 p-3 text-xs text-blue-900">
              <p className="font-semibold flex items-center gap-1 mb-1">
                <Video size={14} /> Step 2: Film your vlog
              </p>
              Record yourself moving through the day. Say what you planned vs. what is actually happening.
            </div>
            <div className="rounded-xl border border-amber-200 bg-amber-50 p-3 text-xs text-amber-900">
              <p className="font-semibold flex items-center gap-1 mb-1">
                <Clock size={14} /> Step 3: Log actual time
              </p>
              After the vlog, enter how long each task really took. Compare to your plan.
            </div>
            <div className="rounded-xl border border-green-200 bg-green-50 p-3 text-xs text-green-900">
              <p className="font-semibold flex items-center gap-1 mb-1">
                <Sparkles size={14} /> Step 4: AI review
              </p>
              Use AI Analyze to get personalized feedback on gaps and tomorrow's improved schedule.
            </div>
          </div>
          <div className="rounded-xl border-2 border-yellow-400 bg-yellow-50 p-3 text-xs text-yellow-950">
            <p className="font-semibold flex items-center gap-1 mb-1">
              <Trophy size={14} /> Program incentive
            </p>
            {TIME_PROGRAM_INCENTIVE}
          </div>
        </>
      )}

      {lessonId === "time-strategies" && (
        <div className="rounded-xl border border-teal-200 bg-teal-50/80 p-3 text-xs text-teal-900">
          Apply these strategies to the schedule and vlog you built — especially buffers, task breakdown, and weekly
          reflection on planned vs. actual time.
        </div>
      )}

      {lessonId === "burnout-pivot" && (
        <div className="rounded-xl border border-orange-200 bg-orange-50 p-3 text-xs text-orange-900">
          Unrealistic schedules cause burnout. Your vlog data shows where to pivot — pause, adjust time estimates, restart
          with one small win.
        </div>
      )}
    </div>
  );
}
