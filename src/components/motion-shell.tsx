"use client";
import { useEffect } from "react";
import { SystemProvider, useSystem } from "./system-state";
function Story({ children }: { children: React.ReactNode }) {
  const { progress } = useSystem();
  useEffect(() => {
    const mq = matchMedia("(prefers-reduced-motion: reduce)");
    let stop: (() => void) | undefined;
    let run = 0;
    function update() {
      const id = ++run;
      stop?.();
      stop = undefined;
      if (
        mq.matches ||
        document.documentElement.dataset.launch ||
        document.querySelector(".world[open]")
      )
        return;
      void import("./timeline")
        .then(({ runMotion }) => {
          if (run === id) stop = runMotion(progress);
        })
        .catch(() => {
          /* All content is visible without scroll effects. */
        });
    }
    update();
    window.addEventListener("worldchange", update);
    mq.addEventListener("change", update);
    return () => {
      run++;
      stop?.();
      window.removeEventListener("worldchange", update);
      mq.removeEventListener("change", update);
    };
  }, [progress]);
  return children;
}
export function MotionShell({ children }: { children: React.ReactNode }) {
  return (
    <SystemProvider>
      <Story>{children}</Story>
    </SystemProvider>
  );
}
