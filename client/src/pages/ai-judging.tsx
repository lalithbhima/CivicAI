/**
 * Judging Simulation — RAG-grounded mock court / debate with optional multiplayer rooms.
 */
import { useEffect, useMemo, useState } from "react";
import { useLocation } from "wouter";
import {
  ArrowLeft,
  Scale,
  Sparkles,
  Users,
  BookOpen,
  Gavel,
  Loader2,
  Copy,
  Shuffle,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Input } from "@/components/ui/input";
import { Card, CardContent } from "@/components/ui/card";
import { stripAiFormatting } from "@shared/aiText";
import { buildJudgeGroundingBlock, retrieveJudgingDocs } from "@shared/judgingRag";
import { runAiTool } from "@/lib/aiClient";
import { logStudentWork } from "@/lib/activityLog";
import { useAuth } from "@/contexts/AuthContext";
import { useUser } from "@/contexts/UserContext";
import { useToast } from "@/hooks/use-toast";
import { JUDGING_PRESETS, type JudgingPreset } from "@/data/judgingPresets";
import {
  createJudgingRoom,
  joinJudgingRoom,
  subscribeJudgingRoom,
  updatePlayerSide,
  setPlayerArgument,
  setRoomStatus,
  type JudgingRoom,
} from "@/lib/judgingRooms";
import { cn } from "@/lib/utils";
import VerifiedSourceBadges from "@/components/VerifiedSourceBadges";

type Mode = "menu" | "solo-setup" | "solo-sim" | "multi-setup" | "multi";
type TopicSource = "preset" | "custom";

interface SidePair {
  aLabel: string;
  aStance: string;
  bLabel: string;
  bStance: string;
  /** Which logical side is A after shuffle (for answer key mapping) */
  aIsX: boolean;
}

function shuffleSides(preset: JudgingPreset): SidePair {
  const flip = Math.random() < 0.5;
  if (flip) {
    return {
      aLabel: preset.sideY.label,
      aStance: preset.sideY.stance,
      bLabel: preset.sideX.label,
      bStance: preset.sideX.stance,
      aIsX: false,
    };
  }
  return {
    aLabel: preset.sideX.label,
    aStance: preset.sideX.stance,
    bLabel: preset.sideY.label,
    bStance: preset.sideY.stance,
    aIsX: true,
  };
}

export default function AIJudging() {
  const [, navigate] = useLocation();
  const { firebaseUser, profile } = useAuth();
  const { user } = useUser();
  const { toast } = useToast();

  const displayName =
    profile?.name?.trim() || user?.name?.trim() || firebaseUser?.displayName || "Student";

  const [mode, setMode] = useState<Mode>("menu");
  const [topicSource, setTopicSource] = useState<TopicSource>("preset");
  const [presetId, setPresetId] = useState(JUDGING_PRESETS[0]?.id || "");
  const [customTitle, setCustomTitle] = useState("");
  const [customScenario, setCustomScenario] = useState("");
  const [customA, setCustomA] = useState("");
  const [customB, setCustomB] = useState("");
  const [customAStance, setCustomAStance] = useState("");
  const [customBStance, setCustomBStance] = useState("");

  const [title, setTitle] = useState("");
  const [scenario, setScenario] = useState("");
  const [sides, setSides] = useState<SidePair | null>(null);
  const [activePreset, setActivePreset] = useState<JudgingPreset | null>(null);
  const [mySide, setMySide] = useState<"A" | "B" | "judge" | null>(null);
  const [argA, setArgA] = useState("");
  const [argB, setArgB] = useState("");
  const [ruling, setRuling] = useState("");
  const [loading, setLoading] = useState(false);
  const [showAnswerKey, setShowAnswerKey] = useState(false);
  const [retrievedPreview, setRetrievedPreview] = useState<string[]>([]);

  // Multiplayer
  const [roomCode, setRoomCode] = useState("");
  const [joinCode, setJoinCode] = useState("");
  const [room, setRoom] = useState<JudgingRoom | null>(null);
  const [roomBusy, setRoomBusy] = useState(false);

  const uid = firebaseUser?.uid;

  useEffect(() => {
    if (!roomCode) return;
    return subscribeJudgingRoom(roomCode, setRoom);
  }, [roomCode]);

  /** Keep every client's local case view + doc pack in sync with the hosted room. */
  useEffect(() => {
    if (!room) return;
    setTitle(room.topicTitle);
    setScenario(room.scenario);
    setSides({
      aLabel: room.sideALabel,
      aStance: room.sideAStance,
      bLabel: room.sideBLabel,
      bStance: room.sideBStance,
    });
    setRetrievedPreview(
      retrieveJudgingDocs(
        `${room.topicTitle} ${room.scenario} ${room.sideALabel} ${room.sideBLabel} ${room.sideAStance} ${room.sideBStance}`,
        5,
      ).map((d) => `${d.source}: ${d.title}`),
    );
    if (room.topicSource === "preset" && room.presetId) {
      setActivePreset(JUDGING_PRESETS.find((p) => p.id === room.presetId) || null);
    } else {
      setActivePreset(null);
    }
  }, [room?.code, room?.topicTitle, room?.scenario, room?.presetId, room?.topicSource, room?.sideALabel, room?.sideBLabel, room?.sideAStance, room?.sideBStance]);

  const playerList = useMemo(
    () => (room ? Object.values(room.players) : []),
    [room],
  );

  const startSoloFromPreset = () => {
    const preset = JUDGING_PRESETS.find((p) => p.id === presetId);
    if (!preset) return;
    const pair = shuffleSides(preset);
    setActivePreset(preset);
    setTitle(preset.title);
    setScenario(preset.scenario);
    setSides(pair);
    setMySide(null);
    setArgA("");
    setArgB("");
    setRuling("");
    setShowAnswerKey(false);
    setRetrievedPreview(
      retrieveJudgingDocs(`${preset.title} ${preset.scenario}`, 5).map(
        (d) => `${d.source}: ${d.title}`,
      ),
    );
    setMode("solo-sim");
  };

  const startSoloCustom = () => {
    if (!customTitle.trim() || !customScenario.trim() || !customA.trim() || !customB.trim()) {
      toast({ title: "Fill in topic, scenario, and both sides" });
      return;
    }
    const flip = Math.random() < 0.5;
    const pair: SidePair = flip
      ? {
          aLabel: customB.trim(),
          aStance: customBStance.trim() || customB.trim(),
          bLabel: customA.trim(),
          bStance: customAStance.trim() || customA.trim(),
          aIsX: false,
        }
      : {
          aLabel: customA.trim(),
          aStance: customAStance.trim() || customA.trim(),
          bLabel: customB.trim(),
          bStance: customBStance.trim() || customB.trim(),
          aIsX: true,
        };
    setActivePreset(null);
    setTitle(customTitle.trim());
    setScenario(customScenario.trim());
    setSides(pair);
    setMySide(null);
    setArgA("");
    setArgB("");
    setRuling("");
    setShowAnswerKey(false);
    setRetrievedPreview(
      retrieveJudgingDocs(`${customTitle} ${customScenario}`, 5).map(
        (d) => `${d.source}: ${d.title}`,
      ),
    );
    setMode("solo-sim");
  };

  const runJudge = async (sideAArg: string, sideBArg: string) => {
    if (!sides) return;
    setLoading(true);
    setRuling("");
    try {
      const grounding = buildJudgeGroundingBlock(
        `${title}\n${scenario}\n${sides.aLabel}\n${sides.aStance}\n${sides.bLabel}\n${sides.bStance}\n${sideAArg}\n${sideBArg}`,
      );
      const message = [
        grounding,
        "",
        `CASE TITLE: ${title}`,
        `SCENARIO: ${scenario}`,
        "",
        `SIDE A — ${sides.aLabel}`,
        `Official stance: ${sides.aStance}`,
        `Argument submitted: ${sideAArg || "(none submitted)"}`,
        "",
        `SIDE B — ${sides.bLabel}`,
        `Official stance: ${sides.bStance}`,
        `Argument submitted: ${sideBArg || "(none submitted)"}`,
        "",
        "Issue an educational ruling using ONLY the authorized document pack.",
      ].join("\n");

      const reply = await runAiTool("judging", message);
      const clean = stripAiFormatting(reply);
      setRuling(clean);
      logStudentWork(
        {
          category: "ai-judging",
          title: `Judging Simulation — ${title}`,
          work: [
            `Topic: ${title}`,
            `My side: ${mySide || "n/a"}`,
            `Side A (${sides.aLabel}): ${sideAArg}`,
            `Side B (${sides.bLabel}): ${sideBArg}`,
            "",
            "JUDGE RULING:",
            clean,
            retrievedPreview.length
              ? `\nDocs used in pack:\n${retrievedPreview.map((d) => `- ${d}`).join("\n")}`
              : "",
          ].join("\n"),
        },
        uid,
      );
      toast({ title: "Judge has ruled", description: "Review the grounded decision below." });
    } catch (err) {
      console.error(err);
      toast({ title: "Judge unavailable", description: "Try again in a moment." });
    } finally {
      setLoading(false);
    }
  };

  const handleSoloJudge = () => {
    if (!sides || !mySide) {
      toast({ title: "Pick a side first (or Judge)" });
      return;
    }
    if (!argA.trim() && !argB.trim()) {
      toast({ title: "Add at least one side’s argument" });
      return;
    }
    void runJudge(argA, argB);
  };

  const hostRoom = async () => {
    if (!uid) {
      toast({ title: "Sign in required", description: "Multiplayer rooms need a signed-in account." });
      navigate("/auth");
      return;
    }

    let topicTitle = "";
    let scenarioText = "";
    let pair: SidePair;
    let source: TopicSource = topicSource;
    let usedPresetId = "";
    let usedPreset: JudgingPreset | null = null;

    if (topicSource === "preset") {
      const preset = JUDGING_PRESETS.find((p) => p.id === presetId);
      if (!preset) {
        toast({ title: "Pick a preset case first" });
        return;
      }
      pair = shuffleSides(preset);
      topicTitle = preset.title;
      scenarioText = preset.scenario;
      usedPresetId = preset.id;
      usedPreset = preset;
    } else {
      if (!customTitle.trim() || !customScenario.trim() || !customA.trim() || !customB.trim()) {
        toast({
          title: "Complete your custom case",
          description: "Need a title, scenario, and both side names before hosting.",
        });
        return;
      }
      const flip = Math.random() < 0.5;
      pair = flip
        ? {
            aLabel: customB.trim(),
            aStance: customBStance.trim() || customB.trim(),
            bLabel: customA.trim(),
            bStance: customAStance.trim() || customA.trim(),
          }
        : {
            aLabel: customA.trim(),
            aStance: customAStance.trim() || customA.trim(),
            bLabel: customB.trim(),
            bStance: customBStance.trim() || customB.trim(),
          };
      topicTitle = customTitle.trim();
      scenarioText = customScenario.trim();
      source = "custom";
    }

    setRoomBusy(true);
    try {
      const code = await createJudgingRoom({
        hostId: uid,
        hostName: displayName,
        topicTitle,
        scenario: scenarioText,
        sideALabel: pair.aLabel,
        sideBLabel: pair.bLabel,
        sideAStance: pair.aStance,
        sideBStance: pair.bStance,
        topicSource: source,
        presetId: usedPresetId,
      });
      setRoomCode(code);
      setActivePreset(usedPreset);
      setTitle(topicTitle);
      setScenario(scenarioText);
      setSides(pair);
      setMode("multi");
      toast({
        title: "Room hosted",
        description: `Share code ${code} — ${source === "preset" ? "preset" : "custom"} case synced for everyone.`,
      });
    } catch (err) {
      console.error(err);
      toast({ title: "Could not create room", description: String((err as Error).message || err) });
    } finally {
      setRoomBusy(false);
    }
  };

  const joinRoom = async () => {
    if (!uid) {
      toast({ title: "Sign in required", description: "Multiplayer rooms need a signed-in account." });
      navigate("/auth");
      return;
    }
    if (!joinCode.trim()) return;
    setRoomBusy(true);
    try {
      await joinJudgingRoom(joinCode.trim(), { uid, name: displayName });
      setRoomCode(joinCode.trim().toUpperCase());
      setMode("multi");
      toast({ title: "Joined room" });
    } catch (err) {
      console.error(err);
      toast({ title: "Could not join", description: String((err as Error).message || err) });
    } finally {
      setRoomBusy(false);
    }
  };

  const multiRunJudge = async () => {
    if (!room || !uid || room.hostId !== uid) return;
    setLoading(true);
    try {
      const aArgs = playerList
        .filter((p) => p.side === "A")
        .map((p) => `${p.name}: ${p.argument || "(no argument)"}`)
        .join("\n");
      const bArgs = playerList
        .filter((p) => p.side === "B")
        .map((p) => `${p.name}: ${p.argument || "(no argument)"}`)
        .join("\n");
      const grounding = buildJudgeGroundingBlock(
        `${room.topicTitle}\n${room.scenario}\n${room.sideALabel}\n${room.sideBLabel}\n${aArgs}\n${bArgs}`,
      );
      const message = [
        grounding,
        "",
        `CASE TITLE: ${room.topicTitle}`,
        `SCENARIO: ${room.scenario}`,
        "",
        `SIDE A — ${room.sideALabel}`,
        `Stance: ${room.sideAStance}`,
        `Team arguments:\n${aArgs || "(none)"}`,
        "",
        `SIDE B — ${room.sideBLabel}`,
        `Stance: ${room.sideBStance}`,
        `Team arguments:\n${bArgs || "(none)"}`,
        "",
        "Issue an educational ruling using ONLY the authorized document pack.",
      ].join("\n");
      const reply = stripAiFormatting(await runAiTool("judging", message));
      await setRoomStatus(room.code, uid, "done", reply);
      logStudentWork(
        {
          category: "ai-judging",
          title: `Multiplayer Judging — ${room.topicTitle}`,
          work: `Room ${room.code}\n\n${reply}`,
        },
        uid,
      );
    } catch (err) {
      console.error(err);
      toast({ title: "Judge failed", description: String((err as Error).message || err) });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="civicai-overlay h-[100dvh] max-h-[100dvh] flex flex-col overflow-hidden">
      <div className="shrink-0 z-10 bg-background/95 backdrop-blur border-b px-4 py-3 flex items-center gap-2">
        <Button
          size="icon"
          variant="ghost"
          onClick={() => {
            if (mode === "menu") navigate("/");
            else {
              setMode("menu");
              setRoomCode("");
              setRoom(null);
            }
          }}
        >
          <ArrowLeft size={20} />
        </Button>
        <div className="flex-1 min-w-0">
          <h1 className="font-bold text-sm flex items-center gap-2">
            <Scale size={16} className="text-primary" /> Judging Simulation
          </h1>
          <p className="text-[11px] text-muted-foreground truncate">
            RAG-grounded mock court · Constitution pack · optional multiplayer
          </p>
        </div>
      </div>

      <div
        className="flex-1 min-h-0 overflow-y-auto overscroll-contain p-4 pb-28"
        data-agent-orb="judging-menu"
        data-agent-label="Judging Simulation menu"
      >
        <div className="max-w-2xl mx-auto space-y-4">
        {mode === "menu" && (
          <>
            <Card className="border-primary/20 bg-primary/5">
              <CardContent className="p-4 space-y-2 text-sm">
                <p className="font-semibold flex items-center gap-2">
                  <Gavel size={16} /> How it works
                </p>
                <p className="text-muted-foreground text-xs leading-relaxed">
                  The AI judge may only use a built-in document pack (Constitution, Bill of Rights,
                  landmark educational summaries). That retrieval step reduces made-up citations.
                  Pick a preset or create your own topic, choose a side without bias (sides are
                  shuffled), then submit arguments and get a grounded ruling.
                </p>
              </CardContent>
            </Card>

            <div className="grid gap-3 sm:grid-cols-2">
              <button
                type="button"
                className="civic-card text-left p-4 hover:ring-2 hover:ring-primary/40 transition"
                onClick={() => {
                  setTopicSource("preset");
                  setMode("solo-setup");
                }}
              >
                <BookOpen className="text-primary mb-2" size={22} />
                <h3 className="font-semibold">Preset topics</h3>
                <p className="text-xs text-muted-foreground mt-1">
                  Stored classroom cases with answer keys after the ruling.
                </p>
              </button>
              <button
                type="button"
                className="civic-card text-left p-4 hover:ring-2 hover:ring-primary/40 transition"
                onClick={() => {
                  setTopicSource("custom");
                  setMode("solo-setup");
                }}
              >
                <Sparkles className="text-primary mb-2" size={22} />
                <h3 className="font-semibold">Create your own topic</h3>
                <p className="text-xs text-muted-foreground mt-1">
                  Write a dispute, name both sides, then simulate the judge.
                </p>
              </button>
            </div>

            <Card>
              <CardContent className="p-4 space-y-3">
                <h3 className="font-semibold flex items-center gap-2 text-sm">
                  <Users size={16} /> Multiplayer wait room
                </h3>
                <p className="text-xs text-muted-foreground">
                  Host a room with a short code using a preset OR your own custom scenario. Title,
                  facts, and both side labels/stances sync live so every signed-in CIVICAI player sees
                  the same case.
                </p>
                <Button
                  size="sm"
                  className="w-full"
                  onClick={() => {
                    setTopicSource("preset");
                    setMode("multi-setup");
                  }}
                >
                  <Users size={14} className="mr-2" /> Host multiplayer room
                </Button>
                <div className="flex gap-2">
                  <Input
                    placeholder="Enter room code"
                    value={joinCode}
                    onChange={(e) => setJoinCode(e.target.value.toUpperCase())}
                    className="uppercase tracking-widest"
                    maxLength={8}
                  />
                  <Button size="sm" variant="outline" disabled={roomBusy} onClick={() => void joinRoom()}>
                    Join
                  </Button>
                </div>
              </CardContent>
            </Card>
          </>
        )}

        {mode === "multi-setup" && (
          <div className="space-y-4">
            <h2 className="font-bold">Host multiplayer · build the case</h2>
            <p className="text-xs text-muted-foreground">
              Choose a preset or write a custom dispute. When you create the room, the full case is
              stored for everyone who joins with the code.
            </p>
            <div className="flex gap-2">
              {(
                [
                  ["preset", "Preset case"],
                  ["custom", "Create your own"],
                ] as const
              ).map(([id, label]) => (
                <button
                  key={id}
                  type="button"
                  onClick={() => setTopicSource(id)}
                  className={cn(
                    "flex-1 rounded-xl border px-3 py-2 text-xs font-semibold",
                    topicSource === id
                      ? "border-primary bg-primary/10 text-primary"
                      : "text-muted-foreground",
                  )}
                >
                  {label}
                </button>
              ))}
            </div>

            {topicSource === "preset" ? (
              <div className="space-y-2">
                {JUDGING_PRESETS.map((p) => (
                  <button
                    key={p.id}
                    type="button"
                    onClick={() => setPresetId(p.id)}
                    className={cn(
                      "w-full text-left rounded-xl border p-3 transition",
                      presetId === p.id ? "border-primary bg-primary/10" : "hover:bg-muted/50",
                    )}
                  >
                    <p className="font-medium text-sm">{p.title}</p>
                    <p className="text-xs text-muted-foreground mt-1 line-clamp-2">{p.scenario}</p>
                  </button>
                ))}
              </div>
            ) : (
              <div className="space-y-3">
                <Input
                  placeholder="Case title"
                  value={customTitle}
                  onChange={(e) => setCustomTitle(e.target.value)}
                />
                <Textarea
                  placeholder="Neutral scenario (facts both sides agree on)"
                  value={customScenario}
                  onChange={(e) => setCustomScenario(e.target.value)}
                  className="min-h-[90px]"
                />
                <div className="grid sm:grid-cols-2 gap-3">
                  <div className="space-y-2">
                    <Input
                      placeholder="Side 1 name"
                      value={customA}
                      onChange={(e) => setCustomA(e.target.value)}
                    />
                    <Textarea
                      placeholder="Side 1 stance"
                      value={customAStance}
                      onChange={(e) => setCustomAStance(e.target.value)}
                      className="min-h-[70px]"
                    />
                  </div>
                  <div className="space-y-2">
                    <Input
                      placeholder="Side 2 name"
                      value={customB}
                      onChange={(e) => setCustomB(e.target.value)}
                    />
                    <Textarea
                      placeholder="Side 2 stance"
                      value={customBStance}
                      onChange={(e) => setCustomBStance(e.target.value)}
                      className="min-h-[70px]"
                    />
                  </div>
                </div>
              </div>
            )}

            <Button className="w-full" disabled={roomBusy} onClick={() => void hostRoom()}>
              {roomBusy ? (
                <>
                  <Loader2 className="animate-spin mr-2" size={16} /> Creating room…
                </>
              ) : (
                <>
                  <Shuffle size={14} className="mr-2" /> Create room &amp; shuffle sides
                </>
              )}
            </Button>
            <Button variant="outline" className="w-full" onClick={() => setMode("menu")}>
              Cancel
            </Button>
          </div>
        )}

        {mode === "solo-setup" && (
          <div className="space-y-4">
            {topicSource === "preset" ? (
              <>
                <h2 className="font-bold">Choose a preset case</h2>
                <div className="space-y-2">
                  {JUDGING_PRESETS.map((p) => (
                    <button
                      key={p.id}
                      type="button"
                      onClick={() => setPresetId(p.id)}
                      className={cn(
                        "w-full text-left rounded-xl border p-3 transition",
                        presetId === p.id ? "border-primary bg-primary/10" : "hover:bg-muted/50",
                      )}
                    >
                      <p className="font-medium text-sm">{p.title}</p>
                      <p className="text-xs text-muted-foreground mt-1 line-clamp-2">{p.scenario}</p>
                    </button>
                  ))}
                </div>
                <Button className="w-full" onClick={startSoloFromPreset}>
                  <Shuffle size={14} className="mr-2" /> Start (sides shuffled)
                </Button>
              </>
            ) : (
              <>
                <h2 className="font-bold">Create your topic</h2>
                <Input
                  placeholder="Case title"
                  value={customTitle}
                  onChange={(e) => setCustomTitle(e.target.value)}
                />
                <Textarea
                  placeholder="Neutral scenario (facts both sides agree on)"
                  value={customScenario}
                  onChange={(e) => setCustomScenario(e.target.value)}
                  className="min-h-[90px]"
                />
                <div className="grid sm:grid-cols-2 gap-3">
                  <div className="space-y-2">
                    <Input
                      placeholder="Side 1 name"
                      value={customA}
                      onChange={(e) => setCustomA(e.target.value)}
                    />
                    <Textarea
                      placeholder="Side 1 stance"
                      value={customAStance}
                      onChange={(e) => setCustomAStance(e.target.value)}
                      className="min-h-[70px]"
                    />
                  </div>
                  <div className="space-y-2">
                    <Input
                      placeholder="Side 2 name"
                      value={customB}
                      onChange={(e) => setCustomB(e.target.value)}
                    />
                    <Textarea
                      placeholder="Side 2 stance"
                      value={customBStance}
                      onChange={(e) => setCustomBStance(e.target.value)}
                      className="min-h-[70px]"
                    />
                  </div>
                </div>
                <Button className="w-full" onClick={startSoloCustom}>
                  <Shuffle size={14} className="mr-2" /> Start (sides shuffled as A/B)
                </Button>
              </>
            )}
          </div>
        )}

        {mode === "solo-sim" && sides && (
          <div className="space-y-4">
            <div>
              <h2 className="font-bold text-lg">{title}</h2>
              <p className="text-sm text-muted-foreground mt-1">{scenario}</p>
            </div>

            {retrievedPreview.length > 0 && (
              <div className="rounded-xl border bg-muted/30 p-3 text-xs space-y-1">
                <p className="font-semibold flex items-center gap-1">
                  <BookOpen size={12} /> Official document pack for this case
                </p>
                <p className="text-[10px] text-muted-foreground">
                  Sourced from National Archives (Constitution &amp; amendments) and U.S. Courts
                  landmark educational summaries. The judge may only cite these.
                </p>
                {retrievedPreview.map((d) => (
                  <p key={d} className="text-muted-foreground">
                    · {d}
                  </p>
                ))}
              </div>
            )}

            <div>
              <p className="text-xs font-medium mb-2">
                Pick your role (labels shuffled so Side A is not “always correct”)
              </p>
              <div className="grid grid-cols-3 gap-2">
                {(
                  [
                    ["A", sides.aLabel],
                    ["B", sides.bLabel],
                    ["judge", "Judge"],
                  ] as const
                ).map(([id, label]) => (
                  <button
                    key={id}
                    type="button"
                    onClick={() => setMySide(id)}
                    className={cn(
                      "rounded-xl border px-2 py-3 text-center text-xs font-medium transition",
                      mySide === id ? "border-primary bg-primary/15" : "hover:bg-muted/40",
                    )}
                  >
                    {id !== "judge" ? `Side ${id}` : "Neutral"}
                    <span className="block text-[10px] font-normal text-muted-foreground mt-0.5">
                      {label}
                    </span>
                  </button>
                ))}
              </div>
            </div>

            <div className="grid sm:grid-cols-2 gap-3">
              <div className="rounded-xl border p-3 space-y-2">
                <p className="text-xs font-semibold">Side A — {sides.aLabel}</p>
                <p className="text-[11px] text-muted-foreground">{sides.aStance}</p>
                <Textarea
                  placeholder={
                    mySide === "A"
                      ? "Write your Side A argument…"
                      : "Draft Side A’s argument (or leave for practice)…"
                  }
                  value={argA}
                  onChange={(e) => setArgA(e.target.value)}
                  className={cn(
                    "min-h-[100px] text-sm",
                    mySide === "A" && "ring-2 ring-primary/40",
                  )}
                />
              </div>
              <div className="rounded-xl border p-3 space-y-2">
                <p className="text-xs font-semibold">Side B — {sides.bLabel}</p>
                <p className="text-[11px] text-muted-foreground">{sides.bStance}</p>
                <Textarea
                  placeholder={
                    mySide === "B"
                      ? "Write your Side B argument…"
                      : "Draft Side B’s argument (or leave for practice)…"
                  }
                  value={argB}
                  onChange={(e) => setArgB(e.target.value)}
                  className={cn(
                    "min-h-[100px] text-sm",
                    mySide === "B" && "ring-2 ring-primary/40",
                  )}
                />
              </div>
            </div>

            <Button className="w-full" disabled={loading || !mySide} onClick={handleSoloJudge}>
              {loading ? (
                <>
                  <Loader2 className="animate-spin mr-2" size={16} /> Judge consulting document pack…
                </>
              ) : (
                <>
                  <Gavel size={16} className="mr-2" /> Call the RAG judge
                </>
              )}
            </Button>

            {ruling && (
              <div className="rounded-xl border border-primary/30 bg-primary/5 p-4 space-y-3">
                <p className="font-semibold text-sm flex items-center gap-2">
                  <Gavel size={14} /> Educational ruling
                </p>
                <pre className="text-sm whitespace-pre-wrap font-sans">{ruling}</pre>
                <VerifiedSourceBadges
                  text={`${ruling}\n${retrievedPreview.join("\n")}`}
                  sources={[
                    {
                      url: "https://www.archives.gov/founding-docs/bill-of-rights-transcript",
                      title: "Bill of Rights — National Archives",
                    },
                    {
                      url: "https://www.archives.gov/founding-docs/constitution-transcript",
                      title: "U.S. Constitution — National Archives",
                    },
                    {
                      url: "https://www.uscourts.gov/about-federal-courts/educational-resources/supreme-court-landmarks",
                      title: "Supreme Court Landmarks — U.S. Courts",
                    },
                  ]}
                />
                {activePreset && (
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => setShowAnswerKey((v) => !v)}
                  >
                    {showAnswerKey ? "Hide" : "Show"} teaching answer key
                  </Button>
                )}
                {showAnswerKey && activePreset && (
                  <div className="text-xs space-y-2 border-t pt-3">
                    <p className="font-semibold">Key documents</p>
                    <p>{activePreset.answerKey.keyDocs.join(" · ")}</p>
                    <p className="font-semibold">Balanced takeaway</p>
                    <p>{activePreset.answerKey.balancedTakeaway}</p>
                    <p className="font-semibold">Strong points ({activePreset.sideX.label})</p>
                    <ul className="list-disc pl-4">
                      {activePreset.answerKey.strongPointsX.map((s) => (
                        <li key={s}>{s}</li>
                      ))}
                    </ul>
                    <p className="font-semibold">Strong points ({activePreset.sideY.label})</p>
                    <ul className="list-disc pl-4">
                      {activePreset.answerKey.strongPointsY.map((s) => (
                        <li key={s}>{s}</li>
                      ))}
                    </ul>
                    <p className="font-semibold">Watch for</p>
                    <ul className="list-disc pl-4">
                      {activePreset.answerKey.commonMisconceptions.map((s) => (
                        <li key={s}>{s}</li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>
            )}
          </div>
        )}

        {mode === "multi" && (
          <div className="space-y-4">
            {!room ? (
              <p className="text-sm text-muted-foreground flex items-center gap-2">
                <Loader2 className="animate-spin" size={14} /> Connecting to room…
              </p>
            ) : (
              <>
                <div className="flex items-center justify-between gap-2">
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <h2 className="font-bold">{room.topicTitle}</h2>
                      <span className="text-[10px] rounded-full bg-muted px-2 py-0.5 capitalize">
                        {room.topicSource === "preset" ? "Preset case" : "Custom case"}
                      </span>
                    </div>
                    <p className="text-xs text-muted-foreground">Host: {room.hostName}</p>
                  </div>
                  <button
                    type="button"
                    className="rounded-lg border px-3 py-2 text-sm font-mono tracking-widest"
                    onClick={() => {
                      void navigator.clipboard.writeText(room.code);
                      toast({ title: "Code copied", description: room.code });
                    }}
                  >
                    {room.code} <Copy size={12} className="inline ml-1" />
                  </button>
                </div>
                <p className="text-sm text-muted-foreground">{room.scenario}</p>

                <div className="grid sm:grid-cols-2 gap-2">
                  <div className="rounded-xl border p-3 space-y-1">
                    <p className="text-xs font-semibold">Side A · {room.sideALabel}</p>
                    <p className="text-xs text-muted-foreground">{room.sideAStance}</p>
                  </div>
                  <div className="rounded-xl border p-3 space-y-1">
                    <p className="text-xs font-semibold">Side B · {room.sideBLabel}</p>
                    <p className="text-xs text-muted-foreground">{room.sideBStance}</p>
                  </div>
                </div>

                {retrievedPreview.length > 0 && (
                  <div className="rounded-xl border bg-muted/30 p-3 text-xs space-y-1">
                    <p className="font-semibold flex items-center gap-1">
                      <BookOpen size={12} /> Official document pack (same for all players)
                    </p>
                    {retrievedPreview.map((d) => (
                      <p key={d} className="text-muted-foreground">
                        · {d}
                      </p>
                    ))}
                  </div>
                )}

                <div className="rounded-xl border p-3 space-y-2">
                  <p className="text-xs font-semibold">Waiting room · {playerList.length} player(s)</p>
                  {playerList.map((p) => (
                    <div key={p.uid} className="flex justify-between text-xs">
                      <span>
                        {p.name}
                        {p.uid === room.hostId ? " (host)" : ""}
                      </span>
                      <span className="text-muted-foreground">
                        {p.side === "A"
                          ? `Side A · ${room.sideALabel}`
                          : p.side === "B"
                            ? `Side B · ${room.sideBLabel}`
                            : p.side === "judge"
                              ? "Judge seat"
                              : p.side === "spectator"
                                ? "Spectator"
                                : "Choosing…"}
                      </span>
                    </div>
                  ))}
                </div>

                {uid && (
                  <div className="grid grid-cols-2 gap-2">
                    {(
                      [
                        ["A", `Side A · ${room.sideALabel}`],
                        ["B", `Side B · ${room.sideBLabel}`],
                        ["judge", "Watch as judge"],
                        ["spectator", "Spectator"],
                      ] as const
                    ).map(([side, label]) => (
                      <Button
                        key={side}
                        size="sm"
                        variant={room.players[uid]?.side === side ? "default" : "outline"}
                        onClick={() => void updatePlayerSide(room.code, uid, side)}
                      >
                        {label}
                      </Button>
                    ))}
                  </div>
                )}

                {uid && (room.players[uid]?.side === "A" || room.players[uid]?.side === "B") && (
                  <div className="space-y-2">
                    <Textarea
                      placeholder="Your argument for the team…"
                      value={room.players[uid]?.argument || ""}
                      onChange={(e) => {
                        const v = e.target.value;
                        setRoom((r) =>
                          r
                            ? {
                                ...r,
                                players: {
                                  ...r.players,
                                  [uid]: { ...r.players[uid], argument: v },
                                },
                              }
                            : r,
                        );
                      }}
                      onBlur={(e) => void setPlayerArgument(room.code, uid, e.target.value)}
                      className="min-h-[100px]"
                    />
                    <p className="text-[10px] text-muted-foreground">Saved when you leave the box.</p>
                  </div>
                )}

                {uid && room.hostId === uid && (
                  <Button className="w-full" disabled={loading} onClick={() => void multiRunJudge()}>
                    {loading ? (
                      <>
                        <Loader2 className="animate-spin mr-2" size={16} /> Judging…
                      </>
                    ) : (
                      <>
                        <Gavel size={16} className="mr-2" /> Host: call RAG judge for the room
                      </>
                    )}
                  </Button>
                )}

                {room.judgeRuling && (
                  <div className="rounded-xl border border-primary/30 bg-primary/5 p-4 space-y-3">
                    <p className="font-semibold text-sm">Room ruling</p>
                    <pre className="text-sm whitespace-pre-wrap font-sans">{room.judgeRuling}</pre>
                    <VerifiedSourceBadges
                      text={`${room.judgeRuling}\n${room.topicTitle}\n${room.scenario}`}
                      sources={[
                        {
                          url: "https://www.archives.gov/founding-docs/bill-of-rights-transcript",
                          title: "Bill of Rights — National Archives",
                        },
                        {
                          url: "https://www.uscourts.gov/about-federal-courts/educational-resources/supreme-court-landmarks",
                          title: "Supreme Court Landmarks — U.S. Courts",
                        },
                      ]}
                    />
                    {activePreset && (
                      <>
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => setShowAnswerKey((v) => !v)}
                        >
                          {showAnswerKey ? "Hide" : "Show"} teaching answer key
                        </Button>
                        {showAnswerKey && (
                          <div className="text-xs space-y-2 border-t pt-3">
                            <p className="font-semibold">Key documents</p>
                            <p>{activePreset.answerKey.keyDocs.join(" · ")}</p>
                            <p className="font-semibold">Balanced takeaway</p>
                            <p>{activePreset.answerKey.balancedTakeaway}</p>
                          </div>
                        )}
                      </>
                    )}
                  </div>
                )}
              </>
            )}
          </div>
        )}
        </div>
      </div>
    </div>
  );
}
