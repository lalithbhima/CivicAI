import { useEffect } from "react";
import { playClickSound, primeClickSound } from "@/lib/sounds";

/** Every interactive tap/click in the app uses the same minimalist digital blip. */
const CLICKABLE_SELECTOR = [
  "button:not([disabled])",
  "input[type='button']:not([disabled])",
  "input[type='submit']:not([disabled])",
  "input[type='reset']:not([disabled])",
  "input[type='checkbox']:not([disabled])",
  "input[type='radio']:not([disabled])",
  "[role='button']:not([disabled]):not([aria-disabled='true'])",
  "[role='tab']:not([aria-disabled='true'])",
  "[role='menuitem']:not([aria-disabled='true'])",
  "[role='switch']:not([aria-disabled='true'])",
  "[role='option']:not([aria-disabled='true'])",
  "[role='link']:not([aria-disabled='true'])",
  "[data-agent-click='true']",
  ".civic-card",
  ".civic-button",
  "a.civic-button",
  "summary",
  "label[for]",
].join(", ");

export function useClickSounds() {
  useEffect(() => {
    const prime = () => primeClickSound();

    const handleClick = (event: MouseEvent) => {
      const target = event.target as Element | null;
      if (!target) return;

      const clickable = target.closest(CLICKABLE_SELECTOR);
      if (!clickable || clickable.closest("[data-no-sound]")) return;
      if (clickable instanceof HTMLButtonElement && clickable.disabled) return;
      if (clickable instanceof HTMLInputElement && clickable.disabled) return;

      playClickSound();
    };

    document.addEventListener("pointerdown", prime, { passive: true });
    document.addEventListener("touchstart", prime, { passive: true });
    document.addEventListener("click", handleClick, true);

    return () => {
      document.removeEventListener("pointerdown", prime);
      document.removeEventListener("touchstart", prime);
      document.removeEventListener("click", handleClick, true);
    };
  }, []);
}
