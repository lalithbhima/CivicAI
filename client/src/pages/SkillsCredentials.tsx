import { useEffect, useState } from "react";
import { useLocation } from "wouter";
import { ArrowLeft, Award, BadgeCheck, Loader2, Lock, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { useAuth } from "@/contexts/AuthContext";
import { CREDENTIAL_BADGES } from "@/data/credentialsData";
import {
  checkAutoEarn,
  getCredentialsState,
  markEvidence,
  reviewBadgeWithAi,
  type CredentialsState,
} from "@/lib/credentialsStorage";
import { useToast } from "@/hooks/use-toast";
import CivicAcademyThinkDeeper from "@/components/CivicAcademyThinkDeeper";

export default function SkillsCredentials() {
  const [, navigate] = useLocation();
  const { firebaseUser, profile } = useAuth();
  const uid = firebaseUser?.uid;
  const { toast } = useToast();

  const [state, setState] = useState<CredentialsState>(() => getCredentialsState(uid));
  const [drafts, setDrafts] = useState<Record<string, string>>({});
  const [reviewingId, setReviewingId] = useState<string | null>(null);

  const refresh = () => {
    checkAutoEarn(uid);
    setState(getCredentialsState(uid));
  };

  useEffect(() => {
    refresh();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [uid]);

  const earnedCount = Object.values(state.earned || {}).filter(
    (p) => p.earned || p.aiVerified,
  ).length;

  const onAskAi = async (badgeId: string, evidence: string) => {
    const text = evidence.trim();
    if (!text) {
      toast({
        title: "Add evidence",
        description: "Write what you learned or did for this badge.",
        variant: "destructive",
      });
      return;
    }
    setReviewingId(badgeId);
    markEvidence(uid, badgeId, text, false);
    try {
      const result = await reviewBadgeWithAi(uid, badgeId, text);
      setState(result.state);
      toast({
        title: result.earned ? "Badge earned!" : "Slight improvement",
        description: result.feedback.slice(0, 180),
      });
    } catch (err) {
      toast({
        title: "AI review failed",
        description: err instanceof Error ? err.message : "Try again in a moment.",
        variant: "destructive",
      });
      refresh();
    } finally {
      setReviewingId(null);
    }
  };

  return (
    <div className="pb-20">
      <div className="civic-gradient-primary text-white p-4">
        <div className="flex items-center gap-2 mb-1">
          <Button
            size="icon"
            variant="ghost"
            className="text-white hover:bg-white/20 -ml-1"
            onClick={() => navigate("/")}
          >
            <ArrowLeft size={20} />
          </Button>
          <Award size={24} />
          <h1 className="text-xl font-bold">Skills & Credentials</h1>
        </div>
        <p className="text-sm opacity-90 pl-10">
          {earnedCount}/20 knowledge badges · AI reviews your evidence
          {profile?.name ? ` · ${profile.name}` : ""}
        </p>
      </div>

      <div className="p-4 space-y-4">
        <div className="civic-card space-y-2">
          <p className="text-sm font-semibold flex items-center gap-2">
            <Sparkles size={16} className="text-primary" />
            How AI badge review works
          </p>
          <p className="text-xs text-muted-foreground leading-relaxed">
            Pick a civic topic, write what you learned or did, then ask CIVICAI to review it. If your
            evidence meets the criteria, you earn that knowledge badge. Earned badges are saved to
            your profile and included in the downloadable progress PDF in Settings.
          </p>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          {CREDENTIAL_BADGES.map((badge) => {
            const progress = state.earned?.[badge.id] || state.badges?.[badge.id];
            const evidence =
              drafts[badge.id] ??
              progress?.evidenceNote ??
              progress?.evidence ??
              progress?.evidenceNotes?.[progress.evidenceNotes.length - 1] ??
              "";
            const earned = Boolean(progress?.earned || progress?.aiVerified);
            const pending = Boolean(
              progress?.pendingVerify || progress?.verifyStatus === "pending",
            );
            const slightImprovement = progress?.verifyStatus === "rejected" && !earned;
            const busy = reviewingId === badge.id;

            return (
              <div
                key={badge.id}
                className="civic-card space-y-3 overflow-hidden"
                style={{
                  borderColor: earned ? badge.accent : undefined,
                  boxShadow: earned ? `0 0 0 1px ${badge.accent}33` : undefined,
                }}
              >
                <div className="flex gap-3">
                  <div
                    className={`relative shrink-0 w-[72px] h-[80px] rounded-lg overflow-hidden ${
                      earned ? "" : "grayscale opacity-70"
                    }`}
                    style={{ background: `${badge.accent}14` }}
                  >
                    <img
                      src={badge.image}
                      alt={`${badge.name} badge`}
                      className="w-full h-full object-contain p-0.5"
                      loading="lazy"
                    />
                    {!earned && (
                      <div className="absolute inset-0 flex items-center justify-center bg-background/40">
                        <Lock size={16} className="text-muted-foreground" />
                      </div>
                    )}
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-start justify-between gap-2">
                      <p className="font-semibold text-sm leading-snug">{badge.name}</p>
                      {earned && (
                        <span className="text-[10px] bg-emerald-100 text-emerald-800 px-1.5 py-0.5 rounded-full shrink-0 flex items-center gap-0.5">
                          <BadgeCheck size={10} /> Earned
                        </span>
                      )}
                      {busy && (
                        <span className="text-[10px] bg-amber-100 text-amber-900 px-1.5 py-0.5 rounded-full shrink-0">
                          Reviewing…
                        </span>
                      )}
                      {!busy && pending && !earned && (
                        <span className="text-[10px] bg-amber-100 text-amber-900 px-1.5 py-0.5 rounded-full shrink-0">
                          Pending
                        </span>
                      )}
                      {slightImprovement && (
                        <span className="text-[10px] bg-amber-100 text-amber-900 px-1.5 py-0.5 rounded-full shrink-0">
                          Slight improvement
                        </span>
                      )}
                    </div>
                    <p className="text-[11px] text-muted-foreground mt-1 line-clamp-2">
                      {badge.description}
                    </p>
                  </div>
                </div>

                <ul className="list-disc pl-4 space-y-0.5">
                  {badge.criteria.map((c) => (
                    <li key={c} className="text-[11px] text-muted-foreground">
                      {c}
                    </li>
                  ))}
                </ul>

                <Textarea
                  placeholder="Describe what you learned or did for this topic — specifics help the AI verify…"
                  value={evidence}
                  onChange={(e) =>
                    setDrafts((prev) => ({ ...prev, [badge.id]: e.target.value }))
                  }
                  className="min-h-[88px] text-sm"
                  disabled={busy}
                />

                {progress?.aiFeedback && (
                  <div
                    className={`rounded-md px-3 py-2 text-[11px] leading-relaxed ${
                      earned
                        ? "bg-emerald-50 text-emerald-900"
                        : "bg-amber-50 text-amber-900"
                    }`}
                  >
                    <span className="font-semibold">
                      {earned ? "Passed" : "Slight improvement"}:{" "}
                    </span>
                    {progress.aiFeedback}
                  </div>
                )}

                <div className="flex flex-wrap gap-2">
                  <Button
                    size="sm"
                    onClick={() => onAskAi(badge.id, drafts[badge.id] ?? evidence)}
                    disabled={busy || !(drafts[badge.id] ?? evidence).trim() || reviewingId !== null}
                  >
                    {busy ? (
                      <>
                        <Loader2 size={14} className="animate-spin mr-1" />
                        AI reviewing…
                      </>
                    ) : earned ? (
                      <>
                        <Sparkles size={14} className="mr-1" />
                        Re-check with AI
                      </>
                    ) : (
                      <>
                        <Sparkles size={14} className="mr-1" />
                        Ask AI to verify
                      </>
                    )}
                  </Button>
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => {
                      markEvidence(uid, badge.id, drafts[badge.id] ?? evidence, false);
                      refresh();
                      toast({ title: "Evidence saved", description: "Ask AI when you are ready." });
                    }}
                    disabled={busy || !(drafts[badge.id] ?? evidence).trim()}
                  >
                    Save draft
                  </Button>
                </div>
              </div>
            );
          })}
        </div>

        <CivicAcademyThinkDeeper
          topic="civic skills and credentials"
          slideContent="Skills Credentials — earn AI-verified knowledge badges by showing evidence of civic learning."
          activityType="credentials"
          toolContext={`Badges earned: ${earnedCount}/${CREDENTIAL_BADGES.length}.`}
        />
      </div>
    </div>
  );
}
