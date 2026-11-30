/** Broadcast when game/curriculum progress changes so Home/Header refresh. */

export const PROGRESS_EVENT = "civicai-progress-updated";

export function notifyProgressUpdated(): void {
  if (typeof window === "undefined") return;
  window.dispatchEvent(new Event(PROGRESS_EVENT));
}
