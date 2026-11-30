/**
 * @deprecated Old local streak/check-in circles — replaced by live Firestore rooms in circleRooms.ts
 */

export type CircleMemberRole = "member" | "mentor" | "teacher";
export interface CircleMember {
  name: string;
  role: CircleMemberRole;
}
export interface CircleCheckIn {
  date: string;
  note: string;
  by: string;
}
export interface AccountabilityCircle {
  id: string;
  name: string;
  goal: string;
  members: CircleMember[];
  streakDays: number;
  lastCheckIn: string;
  checkIns: CircleCheckIn[];
  createdAt: string;
}
export type CivicCircle = AccountabilityCircle;
export type Circle = AccountabilityCircle;

export function getCircles(_userId?: string | null): AccountabilityCircle[] {
  return [];
}
export function addCircle(
  _input: { name: string; goal: string; members?: CircleMember[]; id?: string },
  _userId?: string | null,
): AccountabilityCircle {
  throw new Error("Use live Peer Circles (circleRooms) instead");
}
export const createCircle = addCircle;
export function updateCircle(): null {
  return null;
}
export function removeCircle(): void {}
export function addCheckIn(): null {
  return null;
}
export function joinDemoCircle(): AccountabilityCircle {
  throw new Error("Demo circles removed — host or join a live room");
}
export function getCircle(): undefined {
  return undefined;
}
