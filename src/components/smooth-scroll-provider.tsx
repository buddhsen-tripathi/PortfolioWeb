"use client";

import { useEffect, useState } from "react";
import { ReactLenis } from "lenis/react";

const REDUCED_MOTION = "(prefers-reduced-motion: reduce)";

/*
 * Smooth wheel scrolling, off for people who prefer reduced motion.
 *
 * Lenis is mounted next to the page, not around it: wrapping the page only once
 * the preference is known would change the element tree after hydration, and
 * React would rebuild the whole page. With `root`, Lenis drives the document's
 * own scroll and `useLenis()` finds it anywhere, so it needs no children.
 */
export function SmoothScrollProvider({ children }: { children: React.ReactNode }) {
  const [enabled, setEnabled] = useState(false);

  useEffect(() => {
    const mq = window.matchMedia(REDUCED_MOTION);
    const apply = () => setEnabled(!mq.matches);
    apply();
    mq.addEventListener("change", apply);
    return () => mq.removeEventListener("change", apply);
  }, []);

  return (
    <>
      {enabled && <ReactLenis root options={{ autoRaf: true, smoothWheel: true, lerp: 0.1, anchors: true }} />}
      {children}
    </>
  );
}
