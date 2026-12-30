"use client";
import { useEffect, useRef, useState } from "react";

/** The opening plays once for each page load, so coming back from the app shows the finished page. */
let played = false;
/** The map story starts here. It must match --story in globals.css. */
const STORY_MS = 3300;
const STORY = ["mate-go", "you-go", "alone", "together", "arrive"];
const OPENING = ["intro-logo", "intro-in", "intro-veil", "logo-top", "logo-bottom", "logo-pin"];

/** The big logo at the start. CSS runs it. This only plays the rest quickly after a tap or a key. Scrolling never stops it. */
export function useIntro() {
  const ref = useRef<HTMLElement>(null);
  const [on] = useState(() => !played);
  useEffect(() => {
    if (!on) return;
    const events = ["click", "keydown"] as const;
    const stop = () => events.forEach((e) => removeEventListener(e, skip));
    const skip = (e: Event) => {
      // These keys scroll the page.
      if (e instanceof KeyboardEvent && /^(Arrow|Page|Home|End| )/.test(e.key)) return;
      stop();
      for (const a of ref.current?.getAnimations({ subtree: true }) ?? []) {
        const name = (a as CSSAnimation).animationName;
        if (OPENING.includes(name)) a.updatePlaybackRate(9);
        else if (STORY.includes(name) && Number(a.currentTime) < STORY_MS) a.currentTime = STORY_MS;
      }
    };
    events.forEach((e) => addEventListener(e, skip, { passive: true }));
    const done = setTimeout(() => { played = true; stop(); }, 4200);
    return () => { clearTimeout(done); stop(); };
  }, [on]);
  // Leaving early counts too.
  useEffect(() => () => { if (performance.now() > 1000) played = true; }, []);
  return { ref, "data-intro": on ? "play" : "off" };
}
