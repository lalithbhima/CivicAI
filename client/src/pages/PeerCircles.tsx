import { useEffect, useMemo, useState } from "react";
import { useLocation } from "wouter";
import {
  ArrowLeft,
  Copy,
  Crown,
  Loader2,
  LogIn,
  MessageCircle,
  Radio,
  Users,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { useAuth } from "@/contexts/AuthContext";
import { useToast } from "@/hooks/use-toast";
import {
  closeCurrentQuestion,
  createCircleRoom,
  endCircleRoom,
  joinCircleRoom,
  postCircleQuestion,
  sortedMembers,
  sortedResponses,
  sortedRounds,
  submitCircleResponse,
  subscribeCircleRoom,
  type CircleRoom,
} from "@/lib/circleRooms";
import CivicAcademyThinkDeeper from "@/components/CivicAcademyThinkDeeper";

type Screen = "home" | "host" | "join" | "room";

export default function PeerCircles() {
  const [, navigate] = useLocation();
  const { firebaseUser, profile } = useAuth();
  const { toast } = useToast();
  const uid = firebaseUser?.uid;
  const displayName = profile?.name || firebaseUser?.displayName || "Student";

  const [screen, setScreen] = useState<Screen>("home");
  const [title, setTitle] = useState("");
  const [joinCode, setJoinCode] = useState("");
  const [joinName, setJoinName] = useState(displayName);
  const [roomCode, setRoomCode] = useState<string | null>(null);
  const [room, setRoom] = useState<CircleRoom | null>(null);
  const [busy, setBusy] = useState(false);
  const [questionDraft, setQuestionDraft] = useState("");
  const [responseDraft, setResponseDraft] = useState("");

  const isHost = Boolean(uid && room && room.hostId === uid);
  const members = useMemo(() => (room ? sortedMembers(room) : []), [room]);
  const rounds = useMemo(() => (room ? sortedRounds(room) : []), [room]);
  const currentRound = room?.currentRoundId
    ? room.rounds?.[room.currentRoundId] || null
    : null;
  const myResponse =
    uid && currentRound?.responses?.[uid] ? currentRound.responses[uid] : null;

  useEffect(() => {
    setJoinName(displayName);
  }, [displayName]);

  useEffect(() => {
    if (!roomCode) {
      setRoom(null);
      return;
    }
    const unsub = subscribeCircleRoom(roomCode, (data) => {
      setRoom(data);
      if (!data) {
        toast({
          title: "Circle unavailable",
          description: "The room may have been removed.",
          variant: "destructive",
        });
        setRoomCode(null);
        setScreen("home");
      }
    });
    return () => unsub();
  }, [roomCode, toast]);

  const requireAuth = () => {
    if (!uid) {
      toast({
        title: "Sign in required",
        description: "Sign in to host or join a live Peer Circle.",
        variant: "destructive",
      });
      return false;
    }
    return true;
  };

  const handleHost = async () => {
    if (!requireAuth() || !uid) return;
    if (!title.trim()) {
      toast({ title: "Add a circle title", variant: "destructive" });
      return;
    }
    setBusy(true);
    try {
      const code = await createCircleRoom({
        hostId: uid,
        hostName: displayName,
        title: title.trim(),
      });
      setRoomCode(code);
      setScreen("room");
      toast({ title: "Circle created", description: `Share code ${code}` });
    } catch (err) {
      toast({
        title: "Could not host",
        description: err instanceof Error ? err.message : "Try again",
        variant: "destructive",
      });
    } finally {
      setBusy(false);
    }
  };

  const handleJoin = async () => {
    if (!requireAuth() || !uid) return;
    const code = joinCode.trim().toUpperCase();
    if (code.length < 4) {
      toast({ title: "Enter the room code", variant: "destructive" });
      return;
    }
    setBusy(true);
    try {
      await joinCircleRoom(code, {
        uid,
        name: (joinName || displayName).trim() || "Student",
      });
      setRoomCode(code);
      setScreen("room");
    } catch (err) {
      toast({
        title: "Could not join",
        description: err instanceof Error ? err.message : "Check the code",
        variant: "destructive",
      });
    } finally {
      setBusy(false);
    }
  };

  const copyCode = async () => {
    if (!room?.code) return;
    try {
      await navigator.clipboard.writeText(room.code);
      toast({ title: "Code copied", description: room.code });
    } catch {
      toast({ title: room.code, description: "Copy this code to share" });
    }
  };

  const handlePostQuestion = async () => {
    if (!room || !uid) return;
    setBusy(true);
    try {
      await postCircleQuestion(room.code, uid, questionDraft);
      setQuestionDraft("");
      setResponseDraft("");
    } catch (err) {
      toast({
        title: "Could not post question",
        description: err instanceof Error ? err.message : "Try again",
        variant: "destructive",
      });
    } finally {
      setBusy(false);
    }
  };

  const handleSubmitResponse = async () => {
    if (!room || !uid) return;
    setBusy(true);
    try {
      await submitCircleResponse(
        room.code,
        { uid, name: displayName },
        responseDraft,
      );
      setResponseDraft("");
      toast({ title: "Response shared" });
    } catch (err) {
      toast({
        title: "Could not send",
        description: err instanceof Error ? err.message : "Try again",
        variant: "destructive",
      });
    } finally {
      setBusy(false);
    }
  };

  const handleMoveOn = async () => {
    if (!room || !uid) return;
    setBusy(true);
    try {
      await closeCurrentQuestion(room.code, uid);
      toast({ title: "Question closed", description: "Post a new question when ready." });
    } catch (err) {
      toast({
        title: "Could not move on",
        description: err instanceof Error ? err.message : "Try again",
        variant: "destructive",
      });
    } finally {
      setBusy(false);
    }
  };

  const handleEnd = async () => {
    if (!room || !uid) return;
    setBusy(true);
    try {
      await endCircleRoom(room.code, uid);
      toast({ title: "Circle ended" });
    } catch (err) {
      toast({
        title: "Could not end",
        description: err instanceof Error ? err.message : "Try again",
        variant: "destructive",
      });
    } finally {
      setBusy(false);
    }
  };

  const leaveRoom = () => {
    setRoomCode(null);
    setRoom(null);
    setScreen("home");
    setQuestionDraft("");
    setResponseDraft("");
  };

  return (
    <div className="pb-20">
      <div className="civic-gradient-primary text-white p-4">
        <div className="flex items-center gap-2 mb-1">
          <Button
            size="icon"
            variant="ghost"
            className="text-white hover:bg-white/20 -ml-1"
            onClick={() => {
              if (screen === "room") leaveRoom();
              else if (screen !== "home") setScreen("home");
              else navigate("/");
            }}
          >
            <ArrowLeft size={20} />
          </Button>
          <Users size={24} />
          <h1 className="text-xl font-bold">Peer Circles</h1>
        </div>
        <p className="text-sm opacity-90 pl-10">
          Live group discussion — host a room, share a code, respond together
        </p>
      </div>

      <div className="p-4 space-y-4">
        {screen === "home" && (
          <>
            <div className="civic-card space-y-2">
              <p className="text-sm font-semibold flex items-center gap-1.5">
                <Radio size={16} className="text-primary" />
                How live circles work
              </p>
              <p className="text-xs text-muted-foreground leading-relaxed">
                One person hosts and gets a short code. Everyone joins the same room, the host posts
                a question, and each person shares a response under their name. Everyone can read
                every response. When the host is ready, they move on to a new question or end the
                circle.
              </p>
            </div>

            <div className="grid gap-3 sm:grid-cols-2">
              <button
                type="button"
                onClick={() => setScreen("host")}
                className="civic-card text-left space-y-2 hover:ring-2 hover:ring-primary/40 transition"
              >
                <Crown size={22} className="text-primary" />
                <p className="font-semibold text-sm">Host a circle</p>
                <p className="text-xs text-muted-foreground">
                  Create a room, get a code, and lead the questions.
                </p>
              </button>
              <button
                type="button"
                onClick={() => setScreen("join")}
                className="civic-card text-left space-y-2 hover:ring-2 hover:ring-primary/40 transition"
              >
                <LogIn size={22} className="text-primary" />
                <p className="font-semibold text-sm">Join a circle</p>
                <p className="text-xs text-muted-foreground">
                  Enter a host’s code to jump into the live discussion.
                </p>
              </button>
            </div>

            {!uid && (
              <p className="text-xs text-amber-800 bg-amber-50 border border-amber-200 rounded-lg px-3 py-2">
                Sign in to host or join a live circle so everyone stays in sync.
              </p>
            )}
          </>
        )}

        {screen === "host" && (
          <div className="civic-card space-y-3">
            <p className="text-sm font-semibold">Host a circle</p>
            <Input
              placeholder="Circle title (e.g. First Amendment discussion)"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
            />
            <p className="text-[11px] text-muted-foreground">
              You’ll get a 6-character code to share with the group.
            </p>
            <div className="flex gap-2">
              <Button onClick={() => void handleHost()} disabled={busy || !title.trim()}>
                {busy ? <Loader2 size={16} className="animate-spin mr-1" /> : null}
                Create & get code
              </Button>
              <Button variant="outline" onClick={() => setScreen("home")}>
                Cancel
              </Button>
            </div>
          </div>
        )}

        {screen === "join" && (
          <div className="civic-card space-y-3">
            <p className="text-sm font-semibold">Join a circle</p>
            <Input
              placeholder="Room code"
              value={joinCode}
              onChange={(e) => setJoinCode(e.target.value.toUpperCase())}
              className="tracking-widest font-mono uppercase"
              maxLength={8}
            />
            <Input
              placeholder="Your name (shown with your responses)"
              value={joinName}
              onChange={(e) => setJoinName(e.target.value)}
            />
            <div className="flex gap-2">
              <Button onClick={() => void handleJoin()} disabled={busy || joinCode.trim().length < 4}>
                {busy ? <Loader2 size={16} className="animate-spin mr-1" /> : null}
                Join room
              </Button>
              <Button variant="outline" onClick={() => setScreen("home")}>
                Cancel
              </Button>
            </div>
          </div>
        )}

        {screen === "room" && room && (
          <div className="space-y-4">
            <div className="civic-card space-y-3">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <p className="text-xs text-primary font-semibold uppercase tracking-wide">
                    {room.status === "ended"
                      ? "Ended"
                      : room.status === "live"
                        ? "Live"
                        : "Lobby"}
                  </p>
                  <p className="font-semibold text-sm">{room.title}</p>
                  <p className="text-[11px] text-muted-foreground mt-0.5">
                    Hosted by {room.hostName}
                    {isHost ? " (you)" : ""}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => void copyCode()}
                  className="rounded-xl border bg-primary/5 px-3 py-2 text-center hover:bg-primary/10"
                >
                  <p className="text-[10px] text-muted-foreground">Code</p>
                  <p className="font-mono text-lg font-bold tracking-widest text-primary">
                    {room.code}
                  </p>
                  <p className="text-[10px] text-primary inline-flex items-center gap-0.5 justify-center">
                    <Copy size={10} /> Copy
                  </p>
                </button>
              </div>

              <div>
                <p className="text-xs font-medium mb-1.5">
                  In the room · {members.length}
                </p>
                <div className="flex flex-wrap gap-1.5">
                  {members.map((m) => (
                    <span
                      key={m.uid}
                      className={`text-[11px] px-2 py-0.5 rounded-full ${
                        m.uid === room.hostId
                          ? "bg-primary/15 text-primary"
                          : "bg-muted text-muted-foreground"
                      }`}
                    >
                      {m.uid === room.hostId ? "👑 " : ""}
                      {m.name}
                      {m.uid === uid ? " · you" : ""}
                    </span>
                  ))}
                </div>
              </div>

              {isHost && room.status !== "ended" && (
                <div className="flex flex-wrap gap-2 pt-1">
                  {currentRound?.status === "open" && (
                    <Button size="sm" variant="secondary" onClick={() => void handleMoveOn()} disabled={busy}>
                      Move on from this question
                    </Button>
                  )}
                  <Button size="sm" variant="outline" onClick={() => void handleEnd()} disabled={busy}>
                    End circle
                  </Button>
                </div>
              )}

              {room.status === "ended" && (
                <p className="text-xs text-muted-foreground bg-muted/50 rounded-lg px-3 py-2">
                  This circle has ended. You can still review responses below.
                </p>
              )}
            </div>

            {isHost && room.status !== "ended" && (
              <div className="civic-card space-y-3 border border-primary/20">
                <p className="text-sm font-semibold flex items-center gap-1.5">
                  <MessageCircle size={16} className="text-primary" />
                  {currentRound?.status === "open"
                    ? "Post next question (closes the current one)"
                    : "Post a question"}
                </p>
                <Textarea
                  placeholder="Type the discussion question for the circle…"
                  value={questionDraft}
                  onChange={(e) => setQuestionDraft(e.target.value)}
                  className="min-h-[80px]"
                />
                <Button
                  onClick={() => void handlePostQuestion()}
                  disabled={busy || !questionDraft.trim()}
                >
                  {busy ? <Loader2 size={14} className="animate-spin mr-1" /> : null}
                  {currentRound ? "Post new question" : "Start with this question"}
                </Button>
              </div>
            )}

            {!currentRound && room.status !== "ended" && !isHost && (
              <div className="civic-card text-center py-8 space-y-1">
                <p className="text-sm font-medium">Waiting for the host</p>
                <p className="text-xs text-muted-foreground">
                  The host will post the first question soon.
                </p>
              </div>
            )}

            {currentRound && (
              <div className="civic-card space-y-3">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <p className="text-[10px] font-semibold uppercase tracking-wide text-primary">
                      {currentRound.status === "open" ? "Current question" : "Question closed"}
                    </p>
                    <p className="text-sm font-semibold mt-0.5">{currentRound.question}</p>
                  </div>
                  <span className="text-[10px] text-muted-foreground shrink-0">
                    {sortedResponses(currentRound).length} responses
                  </span>
                </div>

                {currentRound.status === "open" && room.status !== "ended" && (
                  <div className="space-y-2">
                    <Textarea
                      placeholder={
                        myResponse
                          ? "Update your response…"
                          : "Share your response (your name will show)"
                      }
                      value={responseDraft}
                      onChange={(e) => setResponseDraft(e.target.value)}
                      className="min-h-[90px]"
                    />
                    <Button
                      size="sm"
                      onClick={() => void handleSubmitResponse()}
                      disabled={busy || !responseDraft.trim()}
                    >
                      {myResponse ? "Update response" : "Share response"}
                    </Button>
                    {myResponse && (
                      <p className="text-[11px] text-muted-foreground">
                        You already responded — posting again will update it.
                      </p>
                    )}
                  </div>
                )}

                <div className="space-y-2">
                  <p className="text-xs font-medium">Responses</p>
                  {sortedResponses(currentRound).length === 0 ? (
                    <p className="text-xs text-muted-foreground">No responses yet.</p>
                  ) : (
                    sortedResponses(currentRound).map((r) => (
                      <div
                        key={r.uid}
                        className="rounded-lg border bg-muted/30 px-3 py-2 space-y-0.5"
                      >
                        <p className="text-[11px] font-semibold text-primary">
                          {r.name}
                          {r.uid === uid ? " · you" : ""}
                        </p>
                        <p className="text-sm whitespace-pre-wrap">{r.text}</p>
                      </div>
                    ))
                  )}
                </div>
              </div>
            )}

            {rounds.filter((r) => r.id !== currentRound?.id).length > 0 && (
              <div className="civic-card space-y-3">
                <p className="text-sm font-semibold">Earlier questions</p>
                {[...rounds]
                  .reverse()
                  .filter((r) => r.id !== currentRound?.id)
                  .map((r) => (
                    <div key={r.id} className="rounded-lg border p-3 space-y-2">
                      <p className="text-xs font-medium">{r.question}</p>
                      <div className="space-y-1.5">
                        {sortedResponses(r).map((resp) => (
                          <div key={resp.uid} className="text-xs">
                            <span className="font-semibold text-primary">{resp.name}: </span>
                            <span className="text-muted-foreground whitespace-pre-wrap">
                              {resp.text}
                            </span>
                          </div>
                        ))}
                        {sortedResponses(r).length === 0 && (
                          <p className="text-[11px] text-muted-foreground">No responses</p>
                        )}
                      </div>
                    </div>
                  ))}
              </div>
            )}

            <Button variant="outline" className="w-full" onClick={leaveRoom}>
              Leave room
            </Button>
          </div>
        )}

        <CivicAcademyThinkDeeper
          topic={room?.title || "peer circle discussion"}
          slideContent="Peer Circles — live discussion rooms for civic questions and group reflection."
          activityType="peer circles"
          toolContext={
            screen === "room" && room
              ? `Room: ${room.title}. Code: ${room.code}. Members: ${members.length}. Current question: ${currentRound?.question || "none"}.`
              : `Screen: ${screen}. ${screen === "host" ? `Draft title: ${title || "none"}.` : screen === "join" ? `Join code: ${joinCode || "none"}.` : ""}`
          }
          studentWork={responseDraft.trim() || myResponse?.text}
        />
      </div>
    </div>
  );
}
