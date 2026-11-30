/**
 * Live Peer Circle rooms — host shares a code; everyone discusses named responses in real time.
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

export type CircleRoomStatus = "lobby" | "live" | "ended";

export interface CircleRoomMember {
  uid: string;
  name: string;
  joinedAt: string;
}

export interface CircleResponse {
  uid: string;
  name: string;
  text: string;
  at: string;
}

export interface CircleRound {
  id: string;
  question: string;
  status: "open" | "closed";
  responses: Record<string, CircleResponse>;
  openedAt: string;
  closedAt?: string;
}

export interface CircleRoom {
  code: string;
  hostId: string;
  hostName: string;
  title: string;
  status: CircleRoomStatus;
  members: Record<string, CircleRoomMember>;
  currentRoundId: string | null;
  rounds: Record<string, CircleRound>;
  createdAt?: unknown;
  updatedAt?: unknown;
}

function roomsCol() {
  if (!db) throw new Error("Firestore is not configured — sign in and try again.");
  return collection(db, "circleRooms");
}

function randomCode(): string {
  const alphabet = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  let out = "";
  for (let i = 0; i < 6; i++) out += alphabet[Math.floor(Math.random() * alphabet.length)];
  return out;
}

function roundId(): string {
  return `r-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`;
}

export async function createCircleRoom(opts: {
  hostId: string;
  hostName: string;
  title: string;
}): Promise<string> {
  let code = randomCode();
  for (let attempt = 0; attempt < 6; attempt++) {
    const ref = doc(roomsCol(), code);
    const existing = await getDoc(ref);
    if (!existing.exists()) {
      const now = new Date().toISOString();
      const room: CircleRoom = {
        code,
        hostId: opts.hostId,
        hostName: opts.hostName,
        title: opts.title.trim() || "Peer Circle",
        status: "lobby",
        members: {
          [opts.hostId]: {
            uid: opts.hostId,
            name: opts.hostName,
            joinedAt: now,
          },
        },
        currentRoundId: null,
        rounds: {},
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

export async function joinCircleRoom(
  code: string,
  member: { uid: string; name: string },
): Promise<CircleRoom> {
  const ref = doc(roomsCol(), code.toUpperCase().trim());
  const snap = await getDoc(ref);
  if (!snap.exists()) throw new Error("Circle not found — check the code");
  const data = snap.data() as CircleRoom;
  if (data.status === "ended") throw new Error("This circle has ended");
  const now = new Date().toISOString();
  const members = {
    ...data.members,
    [member.uid]: {
      uid: member.uid,
      name: member.name,
      joinedAt: data.members[member.uid]?.joinedAt || now,
    },
  };
  await updateDoc(ref, { members, updatedAt: serverTimestamp() });
  return { ...data, members };
}

export function subscribeCircleRoom(
  code: string,
  onData: (room: CircleRoom | null) => void,
): Unsubscribe {
  const ref = doc(roomsCol(), code.toUpperCase().trim());
  return onSnapshot(
    ref,
    (snap) => {
      if (!snap.exists()) onData(null);
      else onData(snap.data() as CircleRoom);
    },
    () => onData(null),
  );
}

export async function postCircleQuestion(
  code: string,
  hostId: string,
  question: string,
): Promise<void> {
  const q = question.trim();
  if (!q) throw new Error("Enter a question");
  const ref = doc(roomsCol(), code.toUpperCase().trim());
  const snap = await getDoc(ref);
  if (!snap.exists()) throw new Error("Circle not found");
  const data = snap.data() as CircleRoom;
  if (data.hostId !== hostId) throw new Error("Only the host can post questions");
  if (data.status === "ended") throw new Error("Circle has ended");

  const rounds = { ...(data.rounds || {}) };
  const prevId = data.currentRoundId;
  if (prevId && rounds[prevId] && rounds[prevId].status === "open") {
    rounds[prevId] = {
      ...rounds[prevId],
      status: "closed",
      closedAt: new Date().toISOString(),
    };
  }

  const id = roundId();
  const now = new Date().toISOString();
  rounds[id] = {
    id,
    question: q,
    status: "open",
    responses: {},
    openedAt: now,
  };

  await updateDoc(ref, {
    rounds,
    currentRoundId: id,
    status: "live",
    updatedAt: serverTimestamp(),
  });
}

/** Host closes the current question so the group can review, then host may post a new one. */
export async function closeCurrentQuestion(code: string, hostId: string): Promise<void> {
  const ref = doc(roomsCol(), code.toUpperCase().trim());
  const snap = await getDoc(ref);
  if (!snap.exists()) throw new Error("Circle not found");
  const data = snap.data() as CircleRoom;
  if (data.hostId !== hostId) throw new Error("Only the host can move on");
  const rid = data.currentRoundId;
  if (!rid || !data.rounds?.[rid]) throw new Error("No open question");
  const rounds = {
    ...data.rounds,
    [rid]: {
      ...data.rounds[rid],
      status: "closed" as const,
      closedAt: new Date().toISOString(),
    },
  };
  await updateDoc(ref, { rounds, updatedAt: serverTimestamp() });
}

export async function submitCircleResponse(
  code: string,
  member: { uid: string; name: string },
  text: string,
): Promise<void> {
  const body = text.trim();
  if (!body) throw new Error("Write a response first");
  const ref = doc(roomsCol(), code.toUpperCase().trim());
  const snap = await getDoc(ref);
  if (!snap.exists()) throw new Error("Circle not found");
  const data = snap.data() as CircleRoom;
  if (data.status === "ended") throw new Error("Circle has ended");
  if (!data.members?.[member.uid]) throw new Error("Join the circle first");
  const rid = data.currentRoundId;
  if (!rid || !data.rounds?.[rid]) throw new Error("Wait for the host to post a question");
  const round = data.rounds[rid];
  if (round.status !== "open") throw new Error("This question is closed — wait for the next one");

  const responses = {
    ...round.responses,
    [member.uid]: {
      uid: member.uid,
      name: member.name,
      text: body.slice(0, 2000),
      at: new Date().toISOString(),
    },
  };

  await updateDoc(ref, {
    rounds: {
      ...data.rounds,
      [rid]: { ...round, responses },
    },
    updatedAt: serverTimestamp(),
  });
}

export async function endCircleRoom(code: string, hostId: string): Promise<void> {
  const ref = doc(roomsCol(), code.toUpperCase().trim());
  const snap = await getDoc(ref);
  if (!snap.exists()) throw new Error("Circle not found");
  const data = snap.data() as CircleRoom;
  if (data.hostId !== hostId) throw new Error("Only the host can end the circle");

  const rounds = { ...(data.rounds || {}) };
  const rid = data.currentRoundId;
  if (rid && rounds[rid]?.status === "open") {
    rounds[rid] = {
      ...rounds[rid],
      status: "closed",
      closedAt: new Date().toISOString(),
    };
  }

  await updateDoc(ref, {
    status: "ended",
    rounds,
    updatedAt: serverTimestamp(),
  });
}

export function sortedMembers(room: CircleRoom): CircleRoomMember[] {
  return Object.values(room.members || {}).sort((a, b) =>
    a.joinedAt.localeCompare(b.joinedAt),
  );
}

export function sortedRounds(room: CircleRoom): CircleRound[] {
  return Object.values(room.rounds || {}).sort((a, b) =>
    a.openedAt.localeCompare(b.openedAt),
  );
}

export function sortedResponses(round: CircleRound): CircleResponse[] {
  return Object.values(round.responses || {}).sort((a, b) => a.at.localeCompare(b.at));
}
