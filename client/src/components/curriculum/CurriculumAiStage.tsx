import { motion } from "framer-motion";
import { useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import {
  ScanSearch,
  Timer,
  Landmark,
  Radar,
  Scale,
  Wallet,
  Gavel,
  Newspaper,
  ScrollText,
  Sparkles,
  Vote,
  Mail,
  Users,
  Heart,
  FileText,
  Target,
  Handshake,
  Mic,
  Building2,
  BookOpen,
  Shield,
  Award,
  Lightbulb,
  Layers,
  MessageSquare,
  Compass,
  Battery,
  Filter,
  Check,
} from "lucide-react";

interface Props {
  moduleId: string;
  lessonId?: string;
}

/**
 * Compact animated “AI stage” — unique per module/lesson.
 * Loops keep running; taps only add check / scan / tip feedback.
 */
export default function CurriculumAiStage({ moduleId, lessonId }: Props) {
  const stage = useMemo(
    () => pickStage(moduleId, lessonId),
    [moduleId, lessonId],
  );
  return <div data-civic-orb="stage">{stage}</div>;
}

function pickStage(moduleId: string, lessonId?: string): ReactNode {
  const lid = lessonId || "";

  switch (moduleId) {
    case "resume-writing":
      if (lid === "resume-ranking") return <ResumeRankStage />;
      if (lid === "resume-mad-libs") return <ResumeBuildStage />;
      return <AtsScanStage />;
    case "time-management":
      if (lid === "time-strategies")
        return (
          <InteractiveChips
            label="Time strategies in play"
            items={["Batch tasks", "Time box", "Prioritize", "Buffer"]}
            tips={[
              "Group similar work into one block.",
              "Give each task a fixed window.",
              "Do the important thing first.",
              "Leave slack so delays don’t break the day.",
            ]}
            subtitle="Tap to check strategies you’ll try."
          />
        );
      if (lid === "burnout-pivot") return <BurnoutPivotStage />;
      return <TimerPulseStage />;
    case "government-levels":
      if (lid === "who-to-contact") return <WhoToContactStage />;
      return <LevelsGlowStage />;
    case "community-research":
      if (lid === "research-reflection") return <ResearchRadarStage />;
      return <SourceRankStage />;
    case "legislative-literacy":
      if (lid === "read-a-bill") return <DecodeBillStage />;
      return <JargonFlipStage />;
    case "professional-outreach":
      if (lid === "email-builder")
        return (
          <InteractiveChips
            label="Assemble a pro email"
            items={["Subject", "Greeting", "Body", "Sign-off"]}
            tips={[
              "Subject: clear + specific.",
              "Greeting: use their name if you know it.",
              "Body: who you are, ask, why it matters.",
              "Sign-off: name + school/org.",
            ]}
          />
        );
      return <EmailRankStage />;
    case "civic-engagement":
      if (lid === "civic-obligations")
        return (
          <InteractiveChips
            label="Civic obligations"
            items={["Obey laws", "Stay informed", "Participate"]}
            tips={[
              "Laws set the baseline for community life.",
              "Informed citizens make better asks.",
              "Participation turns values into action.",
            ]}
          />
        );
      if (lid === "civic-reflection") return <ReflectionRippleStage label="Your next civic step" />;
      return (
        <InteractiveChips
          label="Civic action types"
          items={["Volunteer", "Advocate", "Organize", "Educate"]}
          tips={[
            "Volunteer: show up and help.",
            "Advocate: speak for a change.",
            "Organize: bring people together.",
            "Educate: share clear facts.",
          ]}
        />
      );
    case "voting-civic-power":
      if (lid === "impact-without-vote")
        return (
          <InteractiveChips
            label="Impact before you can vote"
            items={["Research", "Volunteer", "Speak up"]}
            tips={[
              "Research candidates and measures.",
              "Campaigns and orgs need youth help.",
              "Public comment and petitions count.",
            ]}
          />
        );
      return <BallotPulseStage />;
    case "education-governance":
      if (lid === "lcap-explained") return <LcapLayersStage />;
      if (lid === "edu-reflection")
        return (
          <IconOrbitStage
            icon={<Building2 size={18} />}
            label="Who decides for your school?"
            accent="indigo"
            hint="Tap the icon — board · budget · classroom."
            tips={["School boards set policy.", "Budgets reveal priorities.", "Classroom decisions still matter daily."]}
          />
        );
      return <EduHierarchyStage />;
    case "policy-vs-program":
      if (lid === "policy-program-reflection") return <PolicyProgramLinkStage />;
      return <PolicyVsProgramStage />;
    case "policy-project":
      if (lid === "need-goal-plan")
        return (
          <InteractiveChips
            label="Need → goal → plan → ask"
            items={["Need", "Goal", "Plan", "Ask"]}
            tips={[
              "Need: what problem are you naming?",
              "Goal: what success looks like.",
              "Plan: steps you can actually take.",
              "Ask: the clear request to a decision maker.",
            ]}
          />
        );
      if (lid === "allies-sustainability") return <AlliesNetworkStage />;
      return <SmartGoalsStage />;
    case "public-comment":
      if (lid === "public-comment-builder") return <CountdownStage label="2-minute comment" seconds={120} />;
      return (
        <InteractiveChips
          label="Name · issue · ask · thank"
          items={["Name", "Issue", "Ask", "Thank"]}
          tips={[
            "Say who you are.",
            "Name the issue in one line.",
            "Make one clear ask.",
            "Thank them for listening.",
          ]}
        />
      );
    case "interview-leaders":
      if (lid === "interview-worksheet")
        return (
          <InteractiveChips
            label="Plan your interview"
            items={["Intro", "Open Qs", "Follow-ups"]}
            tips={[
              "Intro: who you are + why you’re here.",
              "Open questions invite stories.",
              "Follow-ups show you listened.",
            ]}
          />
        );
      if (lid === "panel-day-prep") return <PanelPrepStage />;
      return <InterviewQaStage />;
    case "wellness":
      if (lid === "stress-management")
        return (
          <InteractiveChips
            label="Stress menu you’ll use"
            items={["Breathe", "Walk", "Text ally", "Pause"]}
            tips={[
              "Three slow breaths reset your nervous system.",
              "A short walk clears mental noise.",
              "One trusted person beats spinning alone.",
              "Pause before you react.",
            ]}
          />
        );
      return <WellnessWheelStage />;
    case "civic-seal":
      if (lid === "seal-project-plan") return <SealStackStage />;
      return (
        <InteractiveChips
          label="Path to recognition"
          items={["Hours", "Project", "Reflection"]}
          tips={[
            "Log hours as you go.",
            "Document project impact.",
            "Reflection proves what you learned.",
          ]}
        />
      );
    case "elevator-pitch":
      if (lid === "pitch-builder") return <PitchPulseStage />;
      if (lid === "communication-skills") return <CommSkillsStage />;
      return (
        <InteractiveChips
          label="4-step pitch"
          items={["Who", "Care", "Ask", "Close"]}
          tips={[
            "Who you are in one breath.",
            "What you care about.",
            "One clear ask.",
            "Close with a memorable next step.",
          ]}
        />
      );
    case "conflict-resolution":
      if (lid === "conflict-scenario") return <ConflictBridgeStage />;
      return (
        <InteractiveChips
          label="Cool-down coach"
          items={["Name issue", "Listen", "Next step"]}
          tips={[
            "Name the issue, not the person.",
            "Listen before you push your fix.",
            "Propose one concrete next step.",
          ]}
        />
      );
    case "civic-academy-orientation":
      if (lid === "orientation-commitment") return <CommitmentSealStage />;
      return (
        <InteractiveChips
          label="Academy expectations"
          items={["Respect", "Focus", "Belong"]}
          tips={[
            "Respect keeps the room safe.",
            "Focus means showing up ready.",
            "Belonging is something we build together.",
          ]}
        />
      );
    case "finding-your-issue":
      if (lid === "issue-select") return <IssueFunnelStage />;
      if (lid === "issue-dialogue") return <IssueDialogueStage />;
      return <IssueBrainstormStage />;
    case "group-success":
      if (lid === "group-roles")
        return (
          <InteractiveChips
            label="Clear roles"
            items={["Lead", "Note", "Time", "Speak"]}
            tips={[
              "Lead: keep the goal visible.",
              "Note: capture decisions.",
              "Time: protect the agenda.",
              "Speak: share the voice load.",
            ]}
          />
        );
      if (lid === "group-conflict-plan") return <TeamConflictPlanStage />;
      return (
        <InteractiveChips
          label="Set norms early"
          items={["Decide", "Disagree", "Finish"]}
          tips={[
            "How will you decide?",
            "How will you disagree respectfully?",
            "How do you know you’re done?",
          ]}
        />
      );
    case "school-money-taxes":
      if (lid === "school-money-flow")
        return (
          <InteractiveChips
            label="How school dollars move"
            items={["State", "District", "Campus"]}
            tips={[
              "State formulas send dollars down.",
              "Districts allocate across schools.",
              "Campus budgets touch what you feel.",
            ]}
          />
        );
      if (lid === "follow-the-money") return <FollowMoneyStage />;
      return <TaxesRevenueStage />;
    case "sectors-public-private-nonprofit":
      if (lid === "sectors-matching") return <SectorSortStage />;
      if (lid === "sectors-allies")
        return (
          <InteractiveChips
            label="Pick allies by sector"
            items={["Agency", "Business", "Nonprofit"]}
            tips={[
              "Public agencies hold policy levers.",
              "Businesses can fund or partner.",
              "Nonprofits often already serve your issue.",
            ]}
          />
        );
      return <SectorsStage />;
    case "presenting-decision-makers":
      if (lid === "presentation-builder") return <TalkTrackStage />;
      if (lid === "peer-review-notes") return <PeerReviewStage />;
      return (
        <InteractiveChips
          label="Hook · goal · plan · ask"
          items={["Hook", "Goal", "Plan", "Ask"]}
          tips={[
            "Hook: why they should listen.",
            "Goal: what you want to achieve.",
            "Plan: how it could work.",
            "Ask: the decision you need.",
          ]}
        />
      );
    case "how-bills-become-law":
      if (lid === "bill-stages-quiz")
        return (
          <InteractiveChips
            label="Know the stage"
            items={["Draft", "Committee", "Floor", "Signed"]}
            tips={[
              "Draft: idea becomes bill text.",
              "Committee: experts dig in.",
              "Floor: full chamber votes.",
              "Signed: it becomes law.",
            ]}
          />
        );
      if (lid === "track-a-bill") return <TrackBillStage />;
      return <BillPipelineStage />;
    case "media-literacy":
      if (lid === "headline-ranking") return <HeadlineTrustStage />;
      if (lid === "verify-practice") return <VerifyScanStage />;
      return (
        <InteractiveChips
          label="Healthy news habits"
          items={["Pause", "Check", "Compare"]}
          tips={[
            "Pause before you share.",
            "Check who published it.",
            "Compare with a second source.",
          ]}
        />
      );
    case "student-rights-speech":
      if (lid === "speech-scenarios")
        return (
          <InteractiveChips
            label="Walk the scenarios"
            items={["Poster", "Walkout", "Post online"]}
            tips={[
              "Posters: time, place, manner rules apply.",
              "Walkouts: know school policy first.",
              "Online: off-campus speech still has limits.",
            ]}
          />
        );
      if (lid === "rights-action-plan")
        return (
          <InteractiveChips
            label="Rights action plan"
            items={["Document", "Ask", "Get help"]}
            tips={[
              "Document calmly what happened.",
              "Ask clearly for what you need.",
              "Get help from a trusted adult.",
            ]}
          />
        );
      return <SpeechRightsStage />;
    case "local-budgets-city-finance":
      if (lid === "budget-quiz")
        return (
          <InteractiveChips
            label="Budget sense"
            items={["Revenue in", "Spending out", "Priorities"]}
            tips={[
              "Revenue: where money comes from.",
              "Spending: where it goes.",
              "Priorities show what leaders value.",
            ]}
          />
        );
      if (lid === "budget-ask") return <BudgetAskStage />;
      return <CityBudgetPieStage />;
    case "courts-justice-basics":
      if (lid === "courts-quiz") return <ScalesStage />;
      if (lid === "courts-reflection")
        return (
          <IconOrbitStage
            icon={<Scale size={18} />}
            label="Why courts matter to you"
            accent="indigo"
            hint="Tap for a prompt — which court would hear your issue?"
            tips={[
              "Trial courts find facts.",
              "Appeals check the law.",
              "Local issues often start in trial court.",
            ]}
          />
        );
      return <CourtsMapStage />;
    default:
      return (
        <IconOrbitStage
          icon={<Sparkles size={18} />}
          label="AI with you"
          accent="primary"
          tips={["Tap the orb icon for a nudge.", "Your guide stays nearby.", "Keep exploring the lesson."]}
        />
      );
  }
}

/* ——— shared interactive primitives ——— */

function useCycle(length: number, ms: number) {
  const [i, setI] = useState(0);
  useEffect(() => {
    if (length <= 0) return;
    const id = window.setInterval(() => setI((p) => (p + 1) % length), ms);
    return () => window.clearInterval(id);
  }, [length, ms]);
  return i;
}

function useTapNote() {
  const [note, setNote] = useState<string | null>(null);
  const timer = useRef<number | null>(null);
  const show = (msg: string) => {
    setNote(msg);
    if (timer.current) window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => setNote(null), 2200);
  };
  useEffect(
    () => () => {
      if (timer.current) window.clearTimeout(timer.current);
    },
    [],
  );
  return { note, show };
}

function useCheckedSet() {
  const [checked, setChecked] = useState<Set<string>>(() => new Set());
  const toggle = (key: string) => {
    setChecked((prev) => {
      const next = new Set(prev);
      if (next.has(key)) next.delete(key);
      else next.add(key);
      return next;
    });
  };
  return { checked, toggle, has: (k: string) => checked.has(k) };
}

function StageShell({
  children,
  label,
  note,
}: {
  children: ReactNode;
  label: string;
  note?: string | null;
}) {
  return (
    <div className="rounded-2xl border border-border/60 bg-muted/30 px-3 py-2.5 overflow-hidden">
      <div className="mb-2 flex items-baseline justify-between gap-2">
        <p className="text-[10px] font-semibold uppercase tracking-wide text-muted-foreground">
          {label}
        </p>
        <p className="text-[9px] text-muted-foreground/70 shrink-0">Tap to explore</p>
      </div>
      {children}
      <p
        className={`mt-1.5 text-[10px] min-h-[1.1rem] transition-opacity ${
          note ? "text-foreground/80 opacity-100" : "opacity-0"
        }`}
        aria-live="polite"
      >
        {note || "·"}
      </p>
    </div>
  );
}

const ACCENT: Record<string, string> = {
  primary: "from-primary/20 to-primary/5 border-primary/25 text-primary",
  indigo: "from-indigo-500/15 to-indigo-500/5 border-indigo-300/40 text-indigo-700",
  sky: "from-sky-500/15 to-sky-500/5 border-sky-300/40 text-sky-700",
  violet: "from-violet-500/15 to-violet-500/5 border-violet-300/40 text-violet-700",
  teal: "from-teal-500/15 to-teal-500/5 border-teal-300/40 text-teal-700",
  rose: "from-rose-500/15 to-rose-500/5 border-rose-300/40 text-rose-700",
  amber: "from-amber-500/15 to-amber-500/5 border-amber-300/40 text-amber-800",
  emerald: "from-emerald-500/15 to-emerald-500/5 border-emerald-300/40 text-emerald-700",
};

function InteractiveChips({
  label,
  items,
  tips,
  subtitle,
  cycleMs = 1100,
}: {
  label: string;
  items: string[];
  tips?: string[];
  subtitle?: string;
  cycleMs?: number;
}) {
  const active = useCycle(items.length, cycleMs);
  const { checked, toggle, has } = useCheckedSet();
  const { note, show } = useTapNote();

  return (
    <StageShell label={label} note={note}>
      <div className="flex flex-wrap gap-1.5">
        {items.map((item, i) => {
          const on = has(item);
          return (
            <motion.button
              key={item}
              type="button"
              onClick={() => {
                toggle(item);
                show(tips?.[i] || (on ? `Unchecked ${item}` : `Checked ${item}`));
              }}
              className={`text-[10px] px-2 py-0.5 rounded-full border inline-flex items-center gap-0.5 cursor-pointer transition-colors ${
                on
                  ? "bg-emerald-100 border-emerald-300 text-emerald-900"
                  : active === i
                    ? "bg-primary/15 border-primary/40 text-foreground"
                    : "bg-muted border-transparent text-muted-foreground hover:border-border"
              }`}
              animate={{ scale: active === i ? 1.06 : 1 }}
              whileTap={{ scale: 0.94 }}
            >
              {on && <Check size={10} strokeWidth={3} />}
              {item}
            </motion.button>
          );
        })}
      </div>
      {subtitle && <p className="text-[11px] text-muted-foreground mt-2">{subtitle}</p>}
    </StageShell>
  );
}

function IconOrbitStage({
  icon,
  label,
  accent,
  hint,
  tips,
}: {
  icon: ReactNode;
  label: string;
  accent: string;
  hint?: string;
  tips?: string[];
}) {
  const { note, show } = useTapNote();
  const [pulse, setPulse] = useState(0);
  const tipList = tips?.length ? tips : [hint || "Guide tip unlocked."];

  return (
    <StageShell label={label} note={note}>
      <div className="flex items-center gap-3 py-0.5">
        <button
          type="button"
          className={`relative h-11 w-11 rounded-full border bg-gradient-to-br ${ACCENT[accent] || ACCENT.primary} flex items-center justify-center cursor-pointer`}
          onClick={() => {
            setPulse((p) => p + 1);
            show(tipList[pulse % tipList.length] || tipList[0]);
          }}
          aria-label="Explore tip"
        >
          <motion.div
            className="absolute inset-0 rounded-full border border-current opacity-30 pointer-events-none"
            animate={{ scale: [1, 1.35, 1], opacity: [0.35, 0, 0.35] }}
            transition={{ duration: 2, repeat: Infinity }}
          />
          <motion.span key={pulse} initial={{ scale: 0.85 }} animate={{ scale: 1 }} className="relative z-10">
            {icon}
          </motion.span>
        </button>
        <p className="text-xs text-muted-foreground leading-snug">
          {hint || "Your AI guide stays here while you work through this activity."}
        </p>
      </div>
    </StageShell>
  );
}

/* ——— signature interactive stages ——— */

function AtsScanStage() {
  const phase = useCycle(6, 900);
  const keywords = ["leadership", "research", "internship", "Canva", "teamwork"];
  const tips = [
    "Leadership verbs stand out to screeners.",
    "Research shows academic readiness.",
    "Internships prove real experience.",
    "Tools like Canva are searchable skills.",
    "Teamwork keywords match most postings.",
  ];
  const { checked, toggle, has } = useCheckedSet();
  const { note, show } = useTapNote();
  const [boost, setBoost] = useState(false);

  return (
    <StageShell label="Live ATS keyword scan" note={note}>
      <div className="relative rounded-xl bg-background border border-border p-3 overflow-hidden">
        <button
          type="button"
          className="absolute inset-0 z-[1] cursor-pointer"
          aria-label="Boost scan"
          onClick={() => {
            setBoost(true);
            show("Scan boosted — tap keywords to mark matches.");
            window.setTimeout(() => setBoost(false), 900);
          }}
        />
        <div className="space-y-1.5 opacity-70 relative z-[2] pointer-events-none">
          <div className="h-2 w-1/3 rounded bg-muted" />
          <div className="h-2 w-full rounded bg-muted" />
          <div className="h-2 w-5/6 rounded bg-muted" />
        </div>
        <div className="flex flex-wrap gap-1.5 pt-2 relative z-[3]">
          {keywords.map((k, i) => {
            const on = has(k);
            return (
              <motion.button
                key={k}
                type="button"
                onClick={() => {
                  toggle(k);
                  show(tips[i]);
                }}
                className={`text-[10px] px-2 py-0.5 rounded-full border cursor-pointer inline-flex items-center gap-0.5 ${
                  on || phase > i
                    ? "bg-emerald-100 border-emerald-300 text-emerald-800"
                    : "bg-muted border-transparent text-muted-foreground"
                }`}
                animate={phase > i || boost ? { scale: [1, 1.08, 1] } : {}}
                transition={{ duration: 0.35 }}
                whileTap={{ scale: 0.94 }}
              >
                {on && <Check size={10} strokeWidth={3} />}
                {k}
              </motion.button>
            );
          })}
        </div>
        <motion.div
          className="absolute left-0 right-0 h-8 bg-gradient-to-b from-primary/30 via-primary/10 to-transparent pointer-events-none z-[2]"
          animate={{ top: boost ? ["0%", "100%"] : ["0%", "85%", "0%"] }}
          transition={{ duration: boost ? 0.7 : 2.8, repeat: boost ? 0 : Infinity, ease: "easeInOut" }}
        />
        <div className="absolute top-2 right-2 flex items-center gap-1 text-[10px] text-primary font-medium z-[3] pointer-events-none">
          <ScanSearch size={12} className="animate-pulse" /> {boost ? "Boosted" : "Scanning"}
        </div>
      </div>
    </StageShell>
  );
}

function ResumeRankStage() {
  const active = useCycle(4, 1100);
  const formats = ["Traditional", "Modern", "Skills-first", "Creative"];
  const tips = [
    "Traditional: safe for many offices.",
    "Modern: clean and scannable.",
    "Skills-first: great when experience is light.",
    "Creative: only when the role invites it.",
  ];
  const { checked, toggle, has } = useCheckedSet();
  const { note, show } = useTapNote();

  return (
    <StageShell label="Rank formats for ONE role" note={note}>
      <div className="flex gap-1.5">
        {formats.map((f, i) => {
          const on = has(f);
          return (
            <motion.button
              key={f}
              type="button"
              onClick={() => {
                toggle(f);
                show(tips[i]);
              }}
              className={`flex-1 rounded-lg border px-1 py-2 text-center cursor-pointer ${
                on
                  ? "border-emerald-400 bg-emerald-50"
                  : active === i
                    ? "border-primary bg-primary/10"
                    : "border-border bg-background"
              }`}
              animate={{ y: active === i ? -2 : 0 }}
              whileTap={{ scale: 0.96 }}
            >
              <FileText size={12} className={`mx-auto mb-1 ${on || active === i ? "text-primary" : "text-muted-foreground"}`} />
              <p className="text-[9px] font-semibold leading-tight">{on ? "✓ " : ""}{f}</p>
              <p className="text-[9px] text-muted-foreground mt-0.5">#{i + 1}</p>
            </motion.button>
          );
        })}
      </div>
    </StageShell>
  );
}

function ResumeBuildStage() {
  const active = useCycle(4, 1000);
  const fields = ["Header", "Experience", "Skills", "Education"];
  const tips = [
    "Header: name + contact only.",
    "Experience: strong verbs + results.",
    "Skills: match the posting honestly.",
    "Education: keep it short and clear.",
  ];
  const { checked, toggle, has } = useCheckedSet();
  const { note, show } = useTapNote();

  return (
    <StageShell label="Build bullets for one role" note={note}>
      <div className="space-y-1.5">
        {fields.map((f, i) => {
          const on = has(f);
          return (
            <button
              key={f}
              type="button"
              onClick={() => {
                toggle(f);
                show(tips[i]);
              }}
              className="flex items-center gap-2 w-full text-left cursor-pointer"
            >
              <motion.div
                className={`h-2 w-2 rounded-full ${on || active >= i ? "bg-emerald-500" : "bg-muted"}`}
                animate={{ scale: active === i ? 1.3 : 1 }}
              />
              <div className="flex-1 h-2 rounded bg-muted overflow-hidden">
                <motion.div
                  className="h-full bg-emerald-400/80"
                  animate={{ width: on || active >= i ? "100%" : "12%" }}
                  transition={{ duration: 0.4 }}
                />
              </div>
              <span className="text-[10px] text-muted-foreground w-16">
                {on ? "✓ " : ""}
                {f}
              </span>
            </button>
          );
        })}
      </div>
    </StageShell>
  );
}

function TimerPulseStage() {
  const { note, show } = useTapNote();
  const [gap, setGap] = useState(55);
  return (
    <StageShell label="Planned vs actual clock" note={note}>
      <div className="flex items-center gap-3">
        <motion.button
          type="button"
          className="h-12 w-12 rounded-full border-4 border-teal-400 flex items-center justify-center text-teal-700 cursor-pointer"
          animate={{ rotate: 360 }}
          transition={{ duration: 8, repeat: Infinity, ease: "linear" }}
          onClick={() => {
            const next = gap === 55 ? 78 : gap === 78 ? 40 : 55;
            setGap(next);
            show(next > 60 ? "Actual ran long — add buffer." : "Closer match — nice planning.");
          }}
          whileTap={{ scale: 0.92 }}
        >
          <Timer size={18} />
        </motion.button>
        <div className="flex-1 space-y-1.5">
          <div className="flex justify-between text-[10px] text-muted-foreground">
            <span>Planned</span>
            <span>Actual</span>
          </div>
          <button
            type="button"
            className="h-2 w-full rounded-full bg-muted overflow-hidden cursor-pointer"
            onClick={() => {
              setGap((g) => (g + 15) % 90 || 30);
              show("Tap again to compare a new gap.");
            }}
          >
            <motion.div
              className="h-full bg-teal-500/80 rounded-full"
              animate={{ width: [`${Math.max(25, gap - 20)}%`, `${gap}%`, `${Math.max(30, gap - 10)}%`, `${Math.max(25, gap - 20)}%`] }}
              transition={{ duration: 4, repeat: Infinity }}
            />
          </button>
          <p className="text-[11px] text-muted-foreground">Gaps teach better planning.</p>
        </div>
      </div>
    </StageShell>
  );
}

function BurnoutPivotStage() {
  const { note, show } = useTapNote();
  const [charged, setCharged] = useState(false);
  return (
    <StageShell label="Energy check → pivot" note={note}>
      <button
        type="button"
        className="flex items-center gap-3 w-full text-left cursor-pointer"
        onClick={() => {
          setCharged((c) => !c);
          show(charged ? "Energy dipping — pivot the plan." : "Recharged — protect this pace.");
        }}
      >
        <motion.div
          animate={{ scale: [1, 1.08, 1], opacity: [0.7, 1, 0.7] }}
          transition={{ duration: 2.2, repeat: Infinity }}
        >
          <Battery size={22} className={charged ? "text-emerald-500" : "text-rose-500"} />
        </motion.div>
        <div className="flex-1">
          <div className="h-2 rounded-full bg-muted overflow-hidden">
            <motion.div
              className={`h-full rounded-full bg-gradient-to-r ${charged ? "from-emerald-400 to-teal-400" : "from-rose-400 to-emerald-400"}`}
              animate={{ width: charged ? ["60%", "90%", "70%", "60%"] : ["25%", "80%", "40%", "25%"] }}
              transition={{ duration: 5, repeat: Infinity }}
            />
          </div>
          <p className="text-[11px] text-muted-foreground mt-1.5">Tap battery to check / recharge.</p>
        </div>
      </button>
    </StageShell>
  );
}

function LevelsGlowStage() {
  const active = useCycle(3, 1200);
  const levels = [
    { name: "Local", color: "bg-sky-500", tip: "Local: city, school board, county." },
    { name: "State", color: "bg-indigo-500", tip: "State: legislature, governor, agencies." },
    { name: "Federal", color: "bg-violet-500", tip: "Federal: Congress, president, courts." },
  ];
  const { checked, toggle, has } = useCheckedSet();
  const { note, show } = useTapNote();

  return (
    <StageShell label="Who handles this?" note={note}>
      <div className="flex gap-2">
        {levels.map((l, i) => {
          const on = has(l.name);
          return (
            <motion.button
              key={l.name}
              type="button"
              onClick={() => {
                toggle(l.name);
                show(l.tip);
              }}
              className={`flex-1 rounded-xl border px-2 py-2 text-center cursor-pointer ${
                on ? "border-emerald-400 bg-emerald-50" : active === i ? "border-primary bg-primary/10" : "border-border bg-background"
              }`}
              animate={{ scale: active === i ? 1.04 : 1 }}
              whileTap={{ scale: 0.96 }}
            >
              <Landmark size={14} className={`mx-auto mb-1 ${on || active === i ? "text-primary" : "text-muted-foreground"}`} />
              <p className="text-[11px] font-semibold">{on ? "✓ " : ""}{l.name}</p>
              <div className={`mx-auto mt-1 h-1 w-6 rounded-full ${l.color} ${on || active === i ? "opacity-100" : "opacity-30"}`} />
            </motion.button>
          );
        })}
      </div>
    </StageShell>
  );
}

function WhoToContactStage() {
  const active = useCycle(3, 1300);
  const path = [
    { step: "Issue", tip: "Name the problem in one sentence." },
    { step: "Level", tip: "Local, state, or federal?" },
    { step: "Office", tip: "Find the office that can act." },
  ];
  const { checked, toggle, has } = useCheckedSet();
  const { note, show } = useTapNote();

  return (
    <StageShell label="Contact path" note={note}>
      <div className="flex items-center gap-1">
        {path.map((p, i) => (
          <div key={p.step} className="flex items-center gap-1 flex-1 min-w-0">
            <motion.button
              type="button"
              onClick={() => {
                toggle(p.step);
                show(p.tip);
              }}
              className={`flex-1 rounded-lg px-1 py-1.5 text-center text-[10px] font-medium cursor-pointer ${
                has(p.step)
                  ? "bg-emerald-600 text-white"
                  : active === i
                    ? "bg-sky-600 text-white"
                    : "bg-muted text-muted-foreground"
              }`}
              animate={{ scale: active === i ? 1.05 : 1 }}
              whileTap={{ scale: 0.95 }}
            >
              {has(p.step) ? "✓ " : ""}
              {p.step}
            </motion.button>
            {i < path.length - 1 && <span className="text-muted-foreground text-[10px]">→</span>}
          </div>
        ))}
      </div>
    </StageShell>
  );
}

function ResearchRadarStage() {
  const { note, show } = useTapNote();
  const [focus, setFocus] = useState<"Official" | "Community" | null>(null);
  return (
    <StageShell label="Formal + informal radar" note={note}>
      <div className="relative h-16 flex items-center justify-center">
        <motion.div
          className="absolute h-14 w-14 rounded-full border border-emerald-400/50 pointer-events-none"
          animate={{ scale: [1, 1.35, 1], opacity: [0.7, 0.15, 0.7] }}
          transition={{ duration: 2.2, repeat: Infinity }}
        />
        <motion.div
          className="absolute h-10 w-10 rounded-full border border-emerald-500/40 pointer-events-none"
          animate={{ scale: [1, 1.25, 1], opacity: [0.8, 0.2, 0.8] }}
          transition={{ duration: 2.2, repeat: Infinity, delay: 0.3 }}
        />
        <button
          type="button"
          className="relative z-10 cursor-pointer"
          onClick={() => {
            show("Ping both official data and community voice.");
            setFocus(null);
          }}
          aria-label="Ping radar"
        >
          <Radar size={20} className="text-emerald-600" />
        </button>
        <button
          type="button"
          className={`absolute left-2 text-[10px] cursor-pointer ${focus === "Official" ? "text-emerald-700 font-semibold" : "text-muted-foreground"}`}
          onClick={() => {
            setFocus("Official");
            show("Official: city sites, reports, open data.");
          }}
        >
          Official
        </button>
        <button
          type="button"
          className={`absolute right-2 text-[10px] cursor-pointer ${focus === "Community" ? "text-emerald-700 font-semibold" : "text-muted-foreground"}`}
          onClick={() => {
            setFocus("Community");
            show("Community: neighbors, orgs, lived experience.");
          }}
        >
          Community
        </button>
      </div>
    </StageShell>
  );
}

function SourceRankStage() {
  const active = useCycle(4, 1000);
  const sources = [
    { name: "City site", tip: "Usually high reliability for official facts." },
    { name: "News", tip: "Good if you check the outlet and evidence." },
    { name: "Social", tip: "Use as a lead — verify elsewhere." },
    { name: "Neighbor", tip: "Strong for lived experience; pair with data." },
  ];
  const { checked, toggle, has } = useCheckedSet();
  const { note, show } = useTapNote();

  return (
    <StageShell label="Rank sources for your topic" note={note}>
      <div className="space-y-1">
        {sources.map((s, i) => (
          <motion.button
            key={s.name}
            type="button"
            onClick={() => {
              toggle(s.name);
              show(s.tip);
            }}
            className="flex items-center gap-2 w-full cursor-pointer"
            animate={{ opacity: has(s.name) || active === i ? 1 : 0.45 }}
          >
            <span className="text-[10px] font-mono w-4 text-muted-foreground">{has(s.name) ? "✓" : i + 1}</span>
            <div className="flex-1 h-2 rounded-full bg-muted overflow-hidden">
              <motion.div className="h-full bg-emerald-500/70" animate={{ width: `${90 - i * 18}%` }} />
            </div>
            <span className="text-[10px] w-14 text-right">{s.name}</span>
          </motion.button>
        ))}
      </div>
    </StageShell>
  );
}

function JargonFlipStage() {
  const active = useCycle(3, 1400);
  const pairs = [
    { left: "Everyday", right: "Formal", tip: "Start with plain words, then learn the formal term." },
    { left: "Plain talk", right: "Bill text", tip: "Bill language is dense — translate it out loud." },
    { left: "Your words", right: "Legal term", tip: "Say the formal word once so it sticks." },
  ];
  const { note, show } = useTapNote();
  const pair = pairs[active];

  return (
    <StageShell label="Plain ↔ formal jargon" note={note}>
      <button
        type="button"
        className="flex items-center gap-2 w-full cursor-pointer"
        onClick={() => show(pair.tip)}
      >
        <motion.div
          key={pair.left}
          initial={{ opacity: 0, x: -6 }}
          animate={{ opacity: 1, x: 0 }}
          className="flex-1 rounded-lg bg-sky-50 border border-sky-200 px-2 py-2 text-center text-[11px] font-medium text-sky-900"
        >
          {pair.left}
        </motion.div>
        <span className="text-muted-foreground text-xs">↔</span>
        <motion.div
          key={pair.right}
          initial={{ opacity: 0, x: 6 }}
          animate={{ opacity: 1, x: 0 }}
          className="flex-1 rounded-lg bg-indigo-50 border border-indigo-200 px-2 py-2 text-center text-[11px] font-medium text-indigo-900"
        >
          {pair.right}
        </motion.div>
      </button>
    </StageShell>
  );
}

function DecodeBillStage() {
  const phase = useCycle(4, 900);
  const rows = [
    { label: "Title & author", tip: "Who wrote this and what is it called?" },
    { label: "Purpose section", tip: "What problem does it claim to solve?" },
    { label: "Key definitions", tip: "Defined terms change the meaning." },
    { label: "What changes", tip: "What rule or funding actually shifts?" },
  ];
  const { checked, toggle, has } = useCheckedSet();
  const { note, show } = useTapNote();

  return (
    <StageShell label="Decode the document" note={note}>
      <div className="relative rounded-xl bg-background border border-border p-3 space-y-1.5">
        {rows.map((row, i) => (
          <button
            key={row.label}
            type="button"
            onClick={() => {
              toggle(row.label);
              show(row.tip);
            }}
            className="w-full text-left cursor-pointer"
          >
            <motion.div
              className={`h-2 rounded ${has(row.label) || phase === i ? "bg-amber-400/80" : "bg-muted"}`}
              style={{ width: `${70 + i * 8}%` }}
              animate={{ opacity: has(row.label) || phase === i ? 1 : 0.4 }}
            />
            <span className="sr-only">{row.label}</span>
          </button>
        ))}
        <div className="absolute top-2 right-2 flex items-center gap-1 text-[10px] text-amber-700 font-medium pointer-events-none">
          <BookOpen size={12} /> Decode
        </div>
      </div>
    </StageShell>
  );
}

function EmailRankStage() {
  const active = useCycle(3, 1100);
  const formats = [
    { f: "Too casual", tip: "Casual tone can sink a serious ask." },
    { f: "Clear & pro", tip: "Clear + professional usually wins." },
    { f: "Wall of text", tip: "Long walls get skimmed or skipped." },
  ];
  const { checked, toggle, has } = useCheckedSet();
  const { note, show } = useTapNote();

  return (
    <StageShell label="Rank email formats" note={note}>
      <div className="flex gap-2">
        {formats.map((item, i) => (
          <motion.button
            key={item.f}
            type="button"
            onClick={() => {
              toggle(item.f);
              show(item.tip);
            }}
            className={`flex-1 rounded-lg border px-1.5 py-2 text-center text-[10px] cursor-pointer ${
              has(item.f)
                ? "border-emerald-400 bg-emerald-50 text-emerald-900"
                : active === i
                  ? "border-sky-400 bg-sky-50 text-sky-900"
                  : "border-border text-muted-foreground"
            }`}
            animate={{ scale: active === i ? 1.04 : 1 }}
            whileTap={{ scale: 0.96 }}
          >
            <Mail size={12} className="mx-auto mb-1" />
            {has(item.f) ? "✓ " : ""}
            {item.f}
          </motion.button>
        ))}
      </div>
    </StageShell>
  );
}

function ReflectionRippleStage({ label }: { label: string }) {
  const { note, show } = useTapNote();
  return (
    <StageShell label={label} note={note}>
      <button
        type="button"
        className="relative h-14 w-full flex items-center justify-center cursor-pointer"
        onClick={() => show("Name one civic step you’ll take this month.")}
      >
        <motion.div
          className="absolute h-12 w-12 rounded-full border border-violet-400/50"
          animate={{ scale: [1, 1.4, 1], opacity: [0.6, 0, 0.6] }}
          transition={{ duration: 2, repeat: Infinity }}
        />
        <Lightbulb size={18} className="text-violet-600 relative z-10" />
      </button>
    </StageShell>
  );
}

function BallotPulseStage() {
  const races = [
    { r: "School board", tip: "School board shapes classrooms and budgets." },
    { r: "City council", tip: "Council votes on local services you feel daily." },
    { r: "State races", tip: "State races set education and justice rules." },
  ];
  const { checked, toggle, has } = useCheckedSet();
  const { note, show } = useTapNote();

  return (
    <StageShell label="Local races matter most" note={note}>
      <div className="flex items-center gap-3">
        <motion.button
          type="button"
          className="h-11 w-11 rounded-lg border border-violet-300 bg-violet-50 flex items-center justify-center cursor-pointer"
          animate={{ scale: [1, 1.06, 1] }}
          transition={{ duration: 1.4, repeat: Infinity }}
          onClick={() => show("Tap a race to mark why it matters.")}
          whileTap={{ scale: 0.92 }}
        >
          <Vote size={18} className="text-violet-700" />
        </motion.button>
        <div className="flex-1 space-y-1">
          {races.map((item, i) => (
            <motion.button
              key={item.r}
              type="button"
              onClick={() => {
                toggle(item.r);
                show(item.tip);
              }}
              className={`block text-left text-[11px] cursor-pointer ${has(item.r) ? "text-violet-800 font-medium" : "text-muted-foreground"}`}
              animate={{ opacity: [0.35, 1, 0.35] }}
              transition={{ duration: 2.4, repeat: Infinity, delay: i * 0.35 }}
            >
              {has(item.r) ? "✓ " : ""}
              {item.r}
            </motion.button>
          ))}
        </div>
      </div>
    </StageShell>
  );
}

function EduHierarchyStage() {
  const active = useCycle(3, 1100);
  const levels = [
    { l: "District", tip: "District sets system-wide policy." },
    { l: "School", tip: "School leaders translate policy on campus." },
    { l: "Classroom", tip: "Classroom is where students feel decisions." },
  ];
  const { checked, toggle, has } = useCheckedSet();
  const { note, show } = useTapNote();

  return (
    <StageShell label="Education structure" note={note}>
      <div className="flex flex-col items-center gap-1">
        {levels.map((item, i) => (
          <motion.button
            key={item.l}
            type="button"
            onClick={() => {
              toggle(item.l);
              show(item.tip);
            }}
            className={`rounded-lg border px-3 py-1 text-[11px] font-medium cursor-pointer ${
              has(item.l)
                ? "border-emerald-400 bg-emerald-50 text-emerald-900"
                : active === i
                  ? "border-indigo-400 bg-indigo-50 text-indigo-900"
                  : "border-border text-muted-foreground"
            }`}
            style={{ width: `${100 - i * 18}%` }}
            animate={{ scale: active === i ? 1.03 : 1 }}
            whileTap={{ scale: 0.97 }}
          >
            {has(item.l) ? "✓ " : ""}
            {item.l}
          </motion.button>
        ))}
      </div>
    </StageShell>
  );
}

function LcapLayersStage() {
  const active = useCycle(3, 1200);
  const layers = [
    { l: "Goals", tip: "Goals: what the plan aims to improve." },
    { l: "Actions", tip: "Actions: how they’ll try to get there." },
    { l: "Metrics", tip: "Metrics: how progress is measured." },
  ];
  const { checked, toggle, has } = useCheckedSet();
  const { note, show } = useTapNote();

  return (
    <StageShell label="LCAP layers" note={note}>
      <div className="flex gap-1.5 items-end h-14">
        {layers.map((item, i) => (
          <motion.button
            key={item.l}
            type="button"
            onClick={() => {
              toggle(item.l);
              show(item.tip);
            }}
            className={`flex-1 rounded-t-lg text-[9px] font-medium text-center pt-1 cursor-pointer ${
              has(item.l) || active === i ? "bg-indigo-500 text-white" : "bg-indigo-200/60 text-indigo-900"
            }`}
            animate={{ height: active === i || has(item.l) ? "100%" : `${45 + i * 15}%` }}
            whileTap={{ scale: 0.97 }}
          >
            {item.l}
          </motion.button>
        ))}
      </div>
    </StageShell>
  );
}

function PolicyVsProgramStage() {
  const active = useCycle(2, 1400);
  const items = [
    { t: "Policy = the rule", tip: "Policy sets the lasting rule." },
    { t: "Program = the delivery", tip: "Programs deliver the rule in practice." },
  ];
  const { checked, toggle, has } = useCheckedSet();
  const { note, show } = useTapNote();

  return (
    <StageShell label="Policy vs program" note={note}>
      <div className="flex gap-2">
        {items.map((item, i) => (
          <motion.button
            key={item.t}
            type="button"
            onClick={() => {
              toggle(item.t);
              show(item.tip);
            }}
            className={`flex-1 rounded-xl border px-2 py-2.5 text-center text-[11px] font-medium cursor-pointer ${
              has(item.t)
                ? "border-emerald-400 bg-emerald-50 text-emerald-950"
                : active === i
                  ? "border-amber-400 bg-amber-50 text-amber-950"
                  : "border-border text-muted-foreground"
            }`}
            animate={{ scale: active === i ? 1.04 : 1 }}
            whileTap={{ scale: 0.96 }}
          >
            <Layers size={14} className="mx-auto mb-1" />
            {has(item.t) ? "✓ " : ""}
            {item.t}
          </motion.button>
        ))}
      </div>
    </StageShell>
  );
}

function PolicyProgramLinkStage() {
  const { note, show } = useTapNote();
  return (
    <StageShell label="Same issue, both layers" note={note}>
      <button
        type="button"
        className="flex items-center gap-2 w-full cursor-pointer"
        onClick={() => show("Name one policy and one program on the same issue.")}
      >
        <span className="flex-1 rounded-lg bg-amber-50 border border-amber-200 px-2 py-2 text-center text-[10px] font-medium">
          Policy
        </span>
        <motion.span
          animate={{ opacity: [0.3, 1, 0.3] }}
          transition={{ duration: 1.5, repeat: Infinity }}
          className="text-xs text-muted-foreground"
        >
          ↔
        </motion.span>
        <span className="flex-1 rounded-lg bg-teal-50 border border-teal-200 px-2 py-2 text-center text-[10px] font-medium">
          Program
        </span>
      </button>
    </StageShell>
  );
}

function SmartGoalsStage() {
  const active = useCycle(5, 800);
  const letters = [
    { L: "S", tip: "Specific — clear target." },
    { L: "M", tip: "Measurable — how you’ll know." },
    { L: "A", tip: "Achievable — realistic stretch." },
    { L: "R", tip: "Relevant — tied to the need." },
    { L: "T", tip: "Time-bound — by when?" },
  ];
  const { checked, toggle, has } = useCheckedSet();
  const { note, show } = useTapNote();

  return (
    <StageShell label="SMART goal lights up" note={note}>
      <div className="flex gap-1.5 justify-center">
        {letters.map((item, i) => (
          <motion.button
            key={item.L}
            type="button"
            onClick={() => {
              toggle(item.L);
              show(item.tip);
            }}
            className={`h-9 w-9 rounded-lg flex items-center justify-center text-sm font-bold cursor-pointer ${
              has(item.L) || active === i ? "bg-amber-500 text-white" : "bg-muted text-muted-foreground"
            }`}
            animate={{ scale: active === i ? 1.1 : 1 }}
            whileTap={{ scale: 0.9 }}
          >
            {item.L}
          </motion.button>
        ))}
      </div>
    </StageShell>
  );
}

function AlliesNetworkStage() {
  const { note, show } = useTapNote();
  return (
    <StageShell label="Allies & sustainability" note={note}>
      <button
        type="button"
        className="relative h-14 w-full flex items-center justify-center cursor-pointer"
        onClick={() => show("Map one ally in public, private, and nonprofit.")}
      >
        {[0, 1, 2].map((i) => (
          <motion.div
            key={i}
            className="absolute h-3 w-3 rounded-full bg-amber-400 pointer-events-none"
            animate={{
              x: [0, Math.cos((i * 2 * Math.PI) / 3) * 28, 0],
              y: [0, Math.sin((i * 2 * Math.PI) / 3) * 18, 0],
            }}
            transition={{ duration: 3, repeat: Infinity, delay: i * 0.2 }}
          />
        ))}
        <Users size={16} className="text-amber-700 relative z-10" />
      </button>
    </StageShell>
  );
}

function CountdownStage({ label, seconds }: { label: string; seconds: number }) {
  const [left, setLeft] = useState(seconds);
  const { note, show } = useTapNote();
  useEffect(() => {
    const id = window.setInterval(() => setLeft((s) => (s <= 0 ? seconds : s - 1)), 1000);
    return () => window.clearInterval(id);
  }, [seconds]);
  const m = Math.floor(left / 60);
  const s = left % 60;
  return (
    <StageShell label={label} note={note}>
      <button
        type="button"
        className="flex items-center gap-3 w-full cursor-pointer"
        onClick={() => {
          setLeft(seconds);
          show("Timer reset — practice under two minutes.");
        }}
      >
        <div className="font-mono text-lg font-semibold text-sky-800 tabular-nums">
          {m}:{s.toString().padStart(2, "0")}
        </div>
        <div className="flex-1 h-2 rounded-full bg-muted overflow-hidden">
          <motion.div
            className="h-full bg-sky-500 rounded-full"
            animate={{ width: `${(left / seconds) * 100}%` }}
            transition={{ duration: 0.4 }}
          />
        </div>
      </button>
    </StageShell>
  );
}

function InterviewQaStage() {
  const { note, show } = useTapNote();
  return (
    <StageShell label="Open curious · listen · follow up" note={note}>
      <button
        type="button"
        className="flex items-center gap-3 w-full cursor-pointer"
        onClick={() => show("Ask open questions that invite stories.")}
      >
        <motion.div animate={{ y: [0, -3, 0] }} transition={{ duration: 1.6, repeat: Infinity }}>
          <MessageSquare size={20} className="text-sky-600" />
        </motion.div>
        <div className="flex-1 space-y-1">
          <motion.div className="h-2 w-4/5 rounded bg-sky-200/80" animate={{ opacity: [0.4, 1, 0.4] }} transition={{ duration: 2, repeat: Infinity }} />
          <motion.div className="h-2 w-3/5 rounded bg-muted ml-auto" animate={{ opacity: [0.4, 1, 0.4] }} transition={{ duration: 2, repeat: Infinity, delay: 0.4 }} />
        </div>
      </button>
    </StageShell>
  );
}

function PanelPrepStage() {
  const active = useCycle(3, 1200);
  const seats = [
    { s: "You", tip: "You: intro, timing, closing thank-you." },
    { s: "Leader", tip: "Leader: listen for stories and specifics." },
    { s: "Peer", tip: "Peer: support timing and follow-ups." },
  ];
  const { checked, toggle, has } = useCheckedSet();
  const { note, show } = useTapNote();

  return (
    <StageShell label="Panel day seats" note={note}>
      <div className="flex gap-2 justify-center">
        {seats.map((item, i) => (
          <motion.button
            key={item.s}
            type="button"
            onClick={() => {
              toggle(item.s);
              show(item.tip);
            }}
            className={`h-10 w-10 rounded-full border flex items-center justify-center text-[9px] font-semibold cursor-pointer ${
              has(item.s)
                ? "border-emerald-500 bg-emerald-50 text-emerald-900"
                : active === i
                  ? "border-sky-500 bg-sky-50 text-sky-900"
                  : "border-border text-muted-foreground"
            }`}
            animate={{ scale: active === i ? 1.08 : 1 }}
            whileTap={{ scale: 0.92 }}
          >
            {item.s}
          </motion.button>
        ))}
      </div>
    </StageShell>
  );
}

function WellnessWheelStage() {
  const active = useCycle(8, 700);
  const dims = ["Physical", "Emotional", "Social", "Spiritual", "Occupational", "Intellectual", "Environmental", "Financial"];
  const { checked, toggle, has } = useCheckedSet();
  const { note, show } = useTapNote();

  return (
    <StageShell label="8 dimensions of wellness" note={note}>
      <div className="relative h-16 flex items-center justify-center">
        {dims.map((d, i) => {
          const angle = (i / 8) * Math.PI * 2 - Math.PI / 2;
          const on = has(d);
          return (
            <motion.button
              key={d}
              type="button"
              aria-label={d}
              onClick={() => {
                toggle(d);
                show(`${d}: check this dimension this week.`);
              }}
              className={`absolute h-3 w-3 rounded-full cursor-pointer ${on || active === i ? "bg-rose-500" : "bg-rose-200"}`}
              style={{
                left: `calc(50% + ${Math.cos(angle) * 26}px - 6px)`,
                top: `calc(50% + ${Math.sin(angle) * 26}px - 6px)`,
              }}
              animate={{ scale: active === i || on ? 1.4 : 1 }}
              whileTap={{ scale: 0.85 }}
            />
          );
        })}
        <Heart size={14} className="text-rose-600 relative z-10 pointer-events-none" />
      </div>
    </StageShell>
  );
}

function SealStackStage() {
  const { note, show } = useTapNote();
  return (
    <StageShell label="Document as you go" note={note}>
      <button
        type="button"
        className="flex items-center gap-3 w-full cursor-pointer"
        onClick={() => show("Stack hours, project proof, and reflection now.")}
      >
        <motion.div animate={{ rotate: [0, -6, 6, 0] }} transition={{ duration: 2.5, repeat: Infinity }}>
          <Award size={22} className="text-violet-600" />
        </motion.div>
        <p className="text-xs text-muted-foreground leading-snug">
          Stack hours, project proof, and reflection — don’t scramble at the end.
        </p>
      </button>
    </StageShell>
  );
}

function PitchPulseStage() {
  const [sec, setSec] = useState(30);
  const { note, show } = useTapNote();
  useEffect(() => {
    const id = window.setInterval(() => setSec((s) => (s <= 0 ? 30 : s - 1)), 1000);
    return () => window.clearInterval(id);
  }, []);
  return (
    <StageShell label="Elevator pitch timer" note={note}>
      <div className="flex items-center gap-3">
        <motion.button
          type="button"
          className="h-12 w-12 rounded-full bg-amber-100 border border-amber-300 flex items-center justify-center font-bold text-amber-900 text-sm cursor-pointer"
          animate={{ scale: [1, 1.05, 1] }}
          transition={{ duration: 1, repeat: Infinity }}
          onClick={() => {
            setSec(30);
            show("Timer reset — pitch in under 30 seconds.");
          }}
          whileTap={{ scale: 0.92 }}
        >
          {sec}s
        </motion.button>
        <p className="text-xs text-muted-foreground leading-snug">
          Who you are → what you care about → one clear ask.
        </p>
      </div>
    </StageShell>
  );
}

function CommSkillsStage() {
  const { note, show } = useTapNote();
  return (
    <StageShell label="Listen · speak · clarify" note={note}>
      <button
        type="button"
        className="flex items-center justify-center gap-4 py-1 w-full cursor-pointer"
        onClick={() => show("Clarify once, then listen harder.")}
      >
        <motion.div animate={{ scale: [1, 1.1, 1] }} transition={{ duration: 1.8, repeat: Infinity }}>
          <Mic size={18} className="text-amber-700" />
        </motion.div>
        <motion.div
          className="h-1 w-10 rounded-full bg-amber-300"
          animate={{ scaleX: [0.4, 1, 0.4] }}
          transition={{ duration: 1.8, repeat: Infinity }}
        />
        <Users size={18} className="text-amber-700" />
      </button>
    </StageShell>
  );
}

function ConflictBridgeStage() {
  const { note, show } = useTapNote();
  const [bridged, setBridged] = useState(false);
  return (
    <StageShell label="Two sides → one bridge" note={note}>
      <button
        type="button"
        className="flex items-center gap-2 w-full cursor-pointer"
        onClick={() => {
          setBridged((b) => !b);
          show(bridged ? "Name the issue, not the person." : "Bridge built — check for agreement.");
        }}
      >
        <span className="flex-1 rounded-lg bg-rose-50 border border-rose-200 px-2 py-2 text-center text-[10px]">Side A</span>
        <motion.div
          className={`h-1 w-8 rounded-full ${bridged ? "bg-emerald-500" : "bg-emerald-400"}`}
          animate={{ scaleX: [0.5, 1.2, 0.5] }}
          transition={{ duration: 1.6, repeat: Infinity }}
        />
        <span className="flex-1 rounded-lg bg-sky-50 border border-sky-200 px-2 py-2 text-center text-[10px]">Side B</span>
      </button>
    </StageShell>
  );
}

function CommitmentSealStage() {
  const { note, show } = useTapNote();
  const [sealed, setSealed] = useState(false);
  return (
    <StageShell label="Make a commitment" note={note}>
      <button
        type="button"
        className="flex items-center gap-3 w-full cursor-pointer"
        onClick={() => {
          setSealed((s) => !s);
          show(sealed ? "Commitment cleared — write one you’ll keep." : "Sealed — keep that promise.");
        }}
      >
        <motion.div animate={{ scale: [1, 1.08, 1] }} transition={{ duration: 1.8, repeat: Infinity }}>
          <Handshake size={22} className={sealed ? "text-emerald-600" : "text-amber-700"} />
        </motion.div>
        <p className="text-xs text-muted-foreground leading-snug">
          {sealed ? "✓ Commitment marked." : "Write one promise you’ll keep — that’s the foundation."}
        </p>
      </button>
    </StageShell>
  );
}

function IssueBrainstormStage() {
  const active = useCycle(5, 800);
  const ideas = [
    { idea: "Transit", tip: "Transit: local and doable." },
    { idea: "Parks", tip: "Parks: youth use them daily." },
    { idea: "School", tip: "School: you already have standing." },
    { idea: "Jobs", tip: "Jobs: pipelines and training." },
    { idea: "Safety", tip: "Safety: pair data with community voice." },
  ];
  const { checked, toggle, has } = useCheckedSet();
  const { note, show } = useTapNote();

  return (
    <StageShell label="Brainstorm freely" note={note}>
      <div className="flex flex-wrap gap-1.5 justify-center">
        {ideas.map((item, i) => (
          <motion.button
            key={item.idea}
            type="button"
            onClick={() => {
              toggle(item.idea);
              show(item.tip);
            }}
            className={`text-[10px] px-2 py-1 rounded-full border cursor-pointer ${
              has(item.idea)
                ? "bg-emerald-100 border-emerald-300 text-emerald-900"
                : active === i
                  ? "bg-amber-100 border-amber-300 text-amber-900"
                  : "bg-muted border-transparent text-muted-foreground"
            }`}
            animate={{ y: active === i ? -3 : 0 }}
            whileTap={{ scale: 0.94 }}
          >
            {has(item.idea) ? "✓ " : ""}
            {item.idea}
          </motion.button>
        ))}
      </div>
    </StageShell>
  );
}

function IssueFunnelStage() {
  const { note, show } = useTapNote();
  const [narrow, setNarrow] = useState(false);
  return (
    <StageShell label="Narrow to one doable issue" note={note}>
      <button
        type="button"
        className="flex flex-col items-center gap-1 w-full cursor-pointer"
        onClick={() => {
          setNarrow((n) => !n);
          show(narrow ? "Widen again — brainstorm freely." : "Narrowed — pick one you can act on.");
        }}
      >
        <div className={`w-full h-2 rounded ${narrow ? "bg-amber-300" : "bg-amber-200/80"}`} />
        <div className={`w-2/3 h-2 rounded ${narrow ? "bg-amber-400" : "bg-amber-300/80"}`} />
        <motion.div
          className="w-1/3 h-2 rounded bg-amber-500"
          animate={{ scale: [1, 1.05, 1] }}
          transition={{ duration: 1.4, repeat: Infinity }}
        />
        <Filter size={14} className="text-amber-700 mt-1" />
      </button>
    </StageShell>
  );
}

function IssueDialogueStage() {
  const { note, show } = useTapNote();
  return (
    <StageShell label="Interest dialogue" note={note}>
      <button
        type="button"
        className="space-y-1.5 w-full text-left cursor-pointer"
        onClick={() => show("Answer: why this issue, in your own words.")}
      >
        <motion.div
          className="rounded-lg bg-sky-50 border border-sky-100 px-2 py-1 text-[10px] w-4/5"
          animate={{ opacity: [0.5, 1, 0.5] }}
          transition={{ duration: 2, repeat: Infinity }}
        >
          Why this issue?
        </motion.div>
        <motion.div
          className="rounded-lg bg-muted px-2 py-1 text-[10px] w-4/5 ml-auto"
          animate={{ opacity: [0.5, 1, 0.5] }}
          transition={{ duration: 2, repeat: Infinity, delay: 0.4 }}
        >
          Because it touches my block…
        </motion.div>
      </button>
    </StageShell>
  );
}

function TeamConflictPlanStage() {
  const { note, show } = useTapNote();
  return (
    <StageShell label="Conflict plan before you need it" note={note}>
      <button
        type="button"
        className="flex items-center gap-2 w-full cursor-pointer"
        onClick={() => show("Write how you’ll decide when you disagree.")}
      >
        <span className="text-[10px] text-rose-600 font-medium">Friction</span>
        <motion.div
          className="flex-1 h-1.5 rounded-full bg-gradient-to-r from-rose-300 via-amber-300 to-emerald-400"
          animate={{ opacity: [0.5, 1, 0.5] }}
          transition={{ duration: 1.8, repeat: Infinity }}
        />
        <span className="text-[10px] text-emerald-700 font-medium">Plan</span>
      </button>
    </StageShell>
  );
}

function TaxesRevenueStage() {
  const { note, show } = useTapNote();
  return (
    <StageShell label="Taxes → school revenue" note={note}>
      <button
        type="button"
        className="flex items-center gap-2 w-full cursor-pointer"
        onClick={() => show("Follow dollars from taxes into school programs.")}
      >
        <Wallet size={16} className="text-amber-600" />
        <div className="flex-1 h-2 rounded-full bg-muted overflow-hidden relative">
          <motion.div
            className="absolute h-full w-8 rounded-full bg-gradient-to-r from-amber-400 to-sky-400"
            animate={{ left: ["-20%", "100%"] }}
            transition={{ duration: 2.5, repeat: Infinity, ease: "easeInOut" }}
          />
        </div>
        <BookOpen size={16} className="text-sky-600" />
      </button>
    </StageShell>
  );
}

function FollowMoneyStage() {
  const { note, show } = useTapNote();
  return (
    <StageShell label="Follow the money" note={note}>
      <button
        type="button"
        className="flex items-center gap-2 w-full cursor-pointer"
        onClick={() => show("Ask where youth priorities show up in the budget.")}
      >
        <Compass size={16} className="text-amber-700" />
        <div className="flex-1 space-y-1">
          <motion.div className="h-1.5 rounded bg-amber-300/80 w-full" animate={{ opacity: [0.4, 1, 0.4] }} transition={{ duration: 1.6, repeat: Infinity }} />
          <motion.div className="h-1.5 rounded bg-amber-400/70 w-4/5" animate={{ opacity: [0.4, 1, 0.4] }} transition={{ duration: 1.6, repeat: Infinity, delay: 0.2 }} />
          <motion.div className="h-1.5 rounded bg-amber-500/60 w-3/5" animate={{ opacity: [0.4, 1, 0.4] }} transition={{ duration: 1.6, repeat: Infinity, delay: 0.4 }} />
        </div>
      </button>
    </StageShell>
  );
}

function SectorsStage() {
  const active = useCycle(3, 1400);
  const sectors = [
    { name: "Public", tip: "Public: government funds and rules." },
    { name: "Private", tip: "Private: business markets and jobs." },
    { name: "Nonprofit", tip: "Nonprofit: mission-driven services." },
  ];
  const { checked, toggle, has } = useCheckedSet();
  const { note, show } = useTapNote();

  return (
    <StageShell label="Who does what?" note={note}>
      <div className="flex gap-2">
        {sectors.map((item, i) => (
          <motion.button
            key={item.name}
            type="button"
            onClick={() => {
              toggle(item.name);
              show(item.tip);
            }}
            className={`flex-1 rounded-xl border px-2 py-2 text-center text-[11px] font-semibold cursor-pointer ${
              has(item.name)
                ? "border-emerald-400 bg-emerald-50 text-emerald-900"
                : active === i
                  ? "border-teal-400 bg-teal-50 text-teal-900"
                  : "border-border bg-background text-muted-foreground"
            }`}
            animate={{ scale: active === i ? 1.04 : 1 }}
            whileTap={{ scale: 0.96 }}
          >
            {has(item.name) ? "✓ " : ""}
            {item.name}
          </motion.button>
        ))}
      </div>
    </StageShell>
  );
}

function SectorSortStage() {
  const active = useCycle(3, 1000);
  const bins = [
    { bin: "A", tip: "Bin A: public examples." },
    { bin: "B", tip: "Bin B: private examples." },
    { bin: "C", tip: "Bin C: nonprofit examples." },
  ];
  const { checked, toggle, has } = useCheckedSet();
  const { note, show } = useTapNote();

  return (
    <StageShell label="Sector sorting" note={note}>
      <div className="flex gap-1.5">
        {bins.map((item, i) => (
          <motion.button
            key={item.bin}
            type="button"
            onClick={() => {
              toggle(item.bin);
              show(item.tip);
            }}
            className={`flex-1 h-12 rounded-lg border-2 border-dashed flex items-center justify-center text-[11px] font-semibold cursor-pointer ${
              has(item.bin) || active === i
                ? "border-teal-400 bg-teal-50 text-teal-800"
                : "border-border text-muted-foreground"
            }`}
            whileTap={{ scale: 0.96 }}
          >
            Bin {item.bin}
            {has(item.bin) ? " ✓" : ""}
          </motion.button>
        ))}
      </div>
    </StageShell>
  );
}

function TalkTrackStage() {
  const { note, show } = useTapNote();
  return (
    <StageShell label="Build your talk track" note={note}>
      <button
        type="button"
        className="space-y-1.5 w-full cursor-pointer"
        onClick={() => show("Tighten hook, evidence, then the ask.")}
      >
        {[0.9, 0.7, 0.55].map((w, i) => (
          <motion.div
            key={i}
            className="h-2 rounded bg-amber-300/70"
            style={{ width: `${w * 100}%` }}
            animate={{ opacity: [0.35, 1, 0.35] }}
            transition={{ duration: 2, repeat: Infinity, delay: i * 0.25 }}
          />
        ))}
      </button>
    </StageShell>
  );
}

function PeerReviewStage() {
  const active = useCycle(3, 900);
  const { note, show } = useTapNote();
  const [stars, setStars] = useState(3);

  return (
    <StageShell label="Peer review notes" note={note}>
      <div className="flex gap-1 justify-center">
        {[0, 1, 2, 3, 4].map((i) => (
          <motion.button
            key={i}
            type="button"
            onClick={() => {
              setStars(i + 1);
              show(`Marked ${i + 1}★ — note one improvement.`);
            }}
            className={`text-sm cursor-pointer ${i < stars || i <= active + 1 ? "text-amber-500" : "text-muted-foreground/30"}`}
            animate={{ scale: i === active + 1 ? 1.2 : 1 }}
            whileTap={{ scale: 0.85 }}
          >
            ★
          </motion.button>
        ))}
      </div>
    </StageShell>
  );
}

function BillPipelineStage() {
  const stages = [
    { s: "Idea", tip: "Idea: someone drafts a proposal." },
    { s: "Committee", tip: "Committee: experts review and amend." },
    { s: "Floor", tip: "Floor: full chamber debates and votes." },
    { s: "Governor", tip: "Governor: sign, veto, or let it pass." },
  ];
  const active = useCycle(stages.length, 1100);
  const { checked, toggle, has } = useCheckedSet();
  const { note, show } = useTapNote();

  return (
    <StageShell label="Bill journey" note={note}>
      <div className="flex items-center gap-1">
        <ScrollText size={14} className="text-primary shrink-0" />
        {stages.map((item, i) => (
          <div key={item.s} className="flex items-center gap-1 flex-1 min-w-0">
            <motion.button
              type="button"
              onClick={() => {
                toggle(item.s);
                show(item.tip);
              }}
              className={`flex-1 rounded-lg px-1 py-1.5 text-center text-[10px] font-medium truncate cursor-pointer ${
                has(item.s)
                  ? "bg-emerald-600 text-white"
                  : active === i
                    ? "bg-primary text-primary-foreground"
                    : "bg-muted text-muted-foreground"
              }`}
              animate={{ scale: active === i ? 1.05 : 1 }}
              whileTap={{ scale: 0.95 }}
            >
              {item.s}
            </motion.button>
            {i < stages.length - 1 && <span className="text-muted-foreground text-[10px]">→</span>}
          </div>
        ))}
      </div>
    </StageShell>
  );
}

function TrackBillStage() {
  const { note, show } = useTapNote();
  const [pin, setPin] = useState(45);
  return (
    <StageShell label="Track a real bill" note={note}>
      <button
        type="button"
        className="flex items-center gap-3 w-full cursor-pointer"
        onClick={() => {
          setPin((p) => (p + 20) % 90 || 15);
          show("Bill position updated — note the stage today.");
        }}
      >
        <motion.div
          className="h-3 w-3 rounded-full bg-primary"
          animate={{ scale: [1, 1.4, 1], opacity: [1, 0.5, 1] }}
          transition={{ duration: 1.4, repeat: Infinity }}
        />
        <div className="flex-1 h-1.5 rounded-full bg-muted overflow-hidden">
          <motion.div
            className="h-full bg-primary/70"
            animate={{ width: [`${pin - 10}%`, `${pin}%`, `${pin - 5}%`, `${pin - 10}%`] }}
            transition={{ duration: 4, repeat: Infinity }}
          />
        </div>
        <span className="text-[10px] text-muted-foreground">Today</span>
      </button>
    </StageShell>
  );
}

function VerifyScanStage() {
  const qs = [
    { q: "Who published?", tip: "Check the publisher’s reputation." },
    { q: "What’s the evidence?", tip: "Look for data, quotes, documents." },
    { q: "Second source?", tip: "Confirm with an independent source." },
  ];
  const { checked, toggle, has } = useCheckedSet();
  const { note, show } = useTapNote();

  return (
    <StageShell label="Verify before share" note={note}>
      <div className="flex items-center gap-3">
        <motion.button
          type="button"
          animate={{ rotate: [0, 8, -8, 0] }}
          transition={{ duration: 2, repeat: Infinity }}
          onClick={() => show("Run all three checks before you share.")}
          className="cursor-pointer"
          whileTap={{ scale: 0.9 }}
        >
          <Newspaper size={22} className="text-amber-600" />
        </motion.button>
        <div className="flex-1 space-y-1">
          {qs.map((item, i) => (
            <motion.button
              key={item.q}
              type="button"
              onClick={() => {
                toggle(item.q);
                show(item.tip);
              }}
              className={`block text-left text-[11px] cursor-pointer ${has(item.q) ? "text-emerald-800 font-medium" : "text-muted-foreground"}`}
              animate={{ opacity: [0.4, 1, 0.4] }}
              transition={{ duration: 2.4, repeat: Infinity, delay: i * 0.4 }}
            >
              {has(item.q) ? "✓ " : ""}
              {item.q}
            </motion.button>
          ))}
        </div>
      </div>
    </StageShell>
  );
}

function HeadlineTrustStage() {
  const active = useCycle(3, 1100);
  const ranks = [
    { r: "Clear + proof", tip: "Reward clarity and evidence." },
    { r: "Emotional", tip: "Emotion alone isn’t proof." },
    { r: "Vague claim", tip: "Vague claims need a pause." },
  ];
  const { checked, toggle, has } = useCheckedSet();
  const { note, show } = useTapNote();

  return (
    <StageShell label="Rank headline trust" note={note}>
      <div className="space-y-1">
        {ranks.map((item, i) => (
          <motion.button
            key={item.r}
            type="button"
            onClick={() => {
              toggle(item.r);
              show(item.tip);
            }}
            className={`w-full rounded-lg px-2 py-1 text-[10px] border text-left cursor-pointer ${
              has(item.r)
                ? "border-emerald-400 bg-emerald-50"
                : active === i
                  ? "border-amber-400 bg-amber-50"
                  : "border-border text-muted-foreground"
            }`}
            animate={{ x: active === i ? 4 : 0 }}
            whileTap={{ scale: 0.98 }}
          >
            #{i + 1} {has(item.r) ? "✓ " : ""}
            {item.r}
          </motion.button>
        ))}
      </div>
    </StageShell>
  );
}

function SpeechRightsStage() {
  const { note, show } = useTapNote();
  return (
    <StageShell label="Rights + responsibilities" note={note}>
      <button
        type="button"
        className="flex items-center gap-3 w-full cursor-pointer"
        onClick={() => show("Rights come with responsibilities on campus.")}
      >
        <motion.div animate={{ scale: [1, 1.08, 1] }} transition={{ duration: 1.8, repeat: Infinity }}>
          <Shield size={20} className="text-indigo-600" />
        </motion.div>
        <p className="text-xs text-muted-foreground leading-snug">
          Free speech on campus has rules — know both sides.
        </p>
      </button>
    </StageShell>
  );
}

function CityBudgetPieStage() {
  const active = useCycle(4, 1000);
  const slices = [
    { label: "Safety", color: "bg-sky-500", tip: "Safety: police, fire, emergency." },
    { label: "Parks", color: "bg-emerald-500", tip: "Parks: recreation youth feel." },
    { label: "Transit", color: "bg-amber-500", tip: "Transit: how people get around." },
    { label: "Other", color: "bg-slate-400", tip: "Other: admin and remaining services." },
  ];
  const { checked, toggle, has } = useCheckedSet();
  const { note, show } = useTapNote();

  return (
    <StageShell label="City budget 101" note={note}>
      <div className="flex gap-1.5">
        {slices.map((s, i) => (
          <motion.button
            key={s.label}
            type="button"
            onClick={() => {
              toggle(s.label);
              show(s.tip);
            }}
            className={`flex-1 rounded-lg ${s.color} text-white text-[9px] font-semibold text-center py-2 cursor-pointer ${
              has(s.label) || active === i ? "opacity-100" : "opacity-45"
            }`}
            animate={{ scale: active === i ? 1.06 : 1 }}
            whileTap={{ scale: 0.95 }}
          >
            {has(s.label) ? "✓ " : ""}
            {s.label}
          </motion.button>
        ))}
      </div>
    </StageShell>
  );
}

function BudgetAskStage() {
  const { note, show } = useTapNote();
  return (
    <StageShell label="Craft a budget ask" note={note}>
      <button
        type="button"
        className="flex items-center gap-2 w-full cursor-pointer"
        onClick={() => show("Make one concrete ask you could bring to a meeting.")}
      >
        <Target size={16} className="text-emerald-600" />
        <div className="flex-1 h-2 rounded-full bg-muted overflow-hidden relative">
          <motion.div
            className="absolute h-full w-10 rounded-full bg-emerald-400"
            animate={{ left: ["0%", "85%", "0%"] }}
            transition={{ duration: 2.8, repeat: Infinity }}
          />
        </div>
        <span className="text-[10px] font-medium text-emerald-800">Ask</span>
      </button>
    </StageShell>
  );
}

function ScalesStage() {
  const { note, show } = useTapNote();
  const [side, setSide] = useState<"trial" | "appeals" | null>(null);
  return (
    <StageShell label="Trial ↔ appeals" note={note}>
      <div className="flex items-center justify-center gap-4 py-1">
        <motion.button
          type="button"
          animate={{ rotate: [-6, 6, -6] }}
          transition={{ duration: 2.5, repeat: Infinity, ease: "easeInOut" }}
          onClick={() => {
            setSide("trial");
            show("Trial: finds facts.");
          }}
          className={`cursor-pointer ${side === "trial" ? "ring-2 ring-emerald-400 rounded" : ""}`}
          whileTap={{ scale: 0.9 }}
        >
          <Gavel size={22} className="text-slate-600" />
        </motion.button>
        <motion.button
          type="button"
          animate={{ rotate: [6, -6, 6] }}
          transition={{ duration: 2.5, repeat: Infinity, ease: "easeInOut" }}
          onClick={() => {
            setSide("appeals");
            show("Appeals: checks the law.");
          }}
          className={`cursor-pointer ${side === "appeals" ? "ring-2 ring-emerald-400 rounded" : ""}`}
          whileTap={{ scale: 0.9 }}
        >
          <Scale size={22} className="text-indigo-600" />
        </motion.button>
      </div>
    </StageShell>
  );
}

function CourtsMapStage() {
  const active = useCycle(3, 1200);
  const courts = [
    { c: "Trial", tip: "Trial courts hear evidence first." },
    { c: "Appeals", tip: "Appeals review legal errors." },
    { c: "High court", tip: "High court settles major questions." },
  ];
  const { checked, toggle, has } = useCheckedSet();
  const { note, show } = useTapNote();

  return (
    <StageShell label="How courts fit" note={note}>
      <div className="flex flex-col items-center gap-1">
        {courts.map((item, i) => (
          <motion.button
            key={item.c}
            type="button"
            onClick={() => {
              toggle(item.c);
              show(item.tip);
            }}
            className={`rounded-lg border px-3 py-1 text-[11px] font-medium cursor-pointer ${
              has(item.c)
                ? "border-emerald-400 bg-emerald-50 text-emerald-900"
                : active === i
                  ? "border-indigo-400 bg-indigo-50 text-indigo-900"
                  : "border-border text-muted-foreground"
            }`}
            style={{ width: `${55 + i * 15}%` }}
            animate={{ scale: active === i ? 1.03 : 1 }}
            whileTap={{ scale: 0.97 }}
          >
            {has(item.c) ? "✓ " : ""}
            {item.c}
          </motion.button>
        ))}
      </div>
    </StageShell>
  );
}
