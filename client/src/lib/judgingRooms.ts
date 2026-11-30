/**
 * Firestore multiplayer wait rooms for Judging Simulation.
 * Host creates a short code; other signed-in users join live.
 */

import {
  collection,
  doc,
  setDoc,
  getDoc,
  updateDoc,
  onSnapshot,
  serverTimestamp,
  type Unsubscribe,
} from "firebase/firestore";
import { db } from "@/config/firebase";

export type JudgingRoomStatus = "waiting" | "live" | "judging" | "done" | "closed";

export interface JudgingRoomPlayer {
  uid: string;
  name: string;
  side: "A" | "B" | "judge" | "spectator" | null;
  joinedAt: string;
  argument?: string;
}

export interface JudgingRoom {
  code: string;
  hostId: string;
  hostName: string;
  status: JudgingRoomStatus;
  /** How the host built the case — so joiners know if a teaching key exists */
  topicSource?: "preset" | "custom";
  presetId?: string;
  topicTitle: string;
  scenario: string;
  sideALabel: string;
  sideBLabel: string;
  sideAStance: string;
  sideBStance: string;
  players: Record<string, JudgingRoomPlayer>;
  judgeRuling?: string;
  createdAt?: unknown;
  updatedAt?: unknown;
}

function roomsCol() {
  if (!db) throw new Error("Firestore is not configured");
  return collection(db, "judgingRooms");
}

function randomCode(): string {
  const alphabet = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  let out = "";
  for (let i = 0; i < 6; i++) out += alphabet[Math.floor(Math.random() * alphabet.length)];
  return out;
}

export async function createJudgingRoom(opts: {
  hostId: string;
  hostName: string;
  topicTitle: string;
  scenario: string;
  sideALabel: string;
  sideBLabel: string;
  sideAStance: string;
  sideBStance: string;
  topicSource?: "preset" | "custom";
  presetId?: string;
}): Promise<string> {
  let code = randomCode();
  for (let attempt = 0; attempt < 5; attempt++) {
    const ref = doc(roomsCol(), code);
    const existing = await getDoc(ref);
    if (!existing.exists()) {
      const now = new Date().toISOString();
      const room: JudgingRoom = {
        code,
        hostId: opts.hostId,
        hostName: opts.hostName,
        status: "waiting",
        topicSource: opts.topicSource || "custom",
        presetId: opts.presetId || "",
        topicTitle: opts.topicTitle,
        scenario: opts.scenario,
        sideALabel: opts.sideALabel,
        sideBLabel: opts.sideBLabel,
        sideAStance: opts.sideAStance,
        sideBStance: opts.sideBStance,
        players: {
          [opts.hostId]: {
            uid: opts.hostId,
            name: opts.hostName,
            side: null,
            joinedAt: now,
          },
        },
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      };
      await setDoc(ref, room);
      return code;
    }
    code = randomCode();
  }
  throw new Error("Could not create a free room code");
}

export async function joinJudgingRoom(
  code: string,
  player: { uid: string; name: string },
): Promise<JudgingRoom> {
  const ref = doc(roomsCol(), code.toUpperCase().trim());
  const snap = await getDoc(ref);
  if (!snap.exists()) throw new Error("Room not found — check the code");
  const data = snap.data() as JudgingRoom;
  if (data.status === "closed") throw new Error("This room is closed");
  const now = new Date().toISOString();
  const players = {
    ...data.players,
    [player.uid]: data.players[player.uid] || {
      uid: player.uid,
      name: player.name,
      side: null,
      joinedAt: now,
    },
  };
  await updateDoc(ref, { players, updatedAt: serverTimestamp() });
  return { ...data, players };
}

export function subscribeJudgingRoom(
  code: string,
  onData: (room: JudgingRoom | null) => void,
): Unsubscribe {
  const ref = doc(roomsCol(), code.toUpperCase().trim());
  return onSnapshot(
    ref,
    (snap) => {
      if (!snap.exists()) onData(null);
      else onData(snap.data() as JudgingRoom);
    },
    () => onData(null),
  );
}

export async function updatePlayerSide(
  code: string,
  uid: string,
  side: JudgingRoomPlayer["side"],
): Promise<void> {
  const ref = doc(roomsCol(), code.toUpperCase().trim());
  const snap = await getDoc(ref);
  if (!snap.exists()) throw new Error("Room not found");
  const data = snap.data() as JudgingRoom;
  const me = data.players[uid];
  if (!me) throw new Error("Join the room first");
  await updateDoc(ref, {
    players: { ...data.players, [uid]: { ...me, side } },
    updatedAt: serverTimestamp(),
  });
}

export async function setPlayerArgument(
  code: string,
  uid: string,
  argument: string,
): Promise<void> {
  const ref = doc(roomsCol(), code.toUpperCase().trim());
  const snap = await getDoc(ref);
  if (!snap.exists()) throw new Error("Room not found");
  const data = snap.data() as JudgingRoom;
  const me = data.players[uid];
  if (!me) throw new Error("Join the room first");
  await updateDoc(ref, {
    players: { ...data.players, [uid]: { ...me, argument } },
    updatedAt: serverTimestamp(),
  });
}

export async function setRoomStatus(
  code: string,
  hostId: string,
  status: JudgingRoomStatus,
  judgeRuling?: string,
): Promise<void> {
  const ref = doc(roomsCol(), code.toUpperCase().trim());
  const snap = await getDoc(ref);
  if (!snap.exists()) throw new Error("Room not found");
  const data = snap.data() as JudgingRoom;
  if (data.hostId !== hostId) throw new Error("Only the host can change room status");
  const patch: Record<string, unknown> = { status, updatedAt: serverTimestamp() };
  if (judgeRuling !== undefined) patch.judgeRuling = judgeRuling;
  await updateDoc(ref, patch);
}
