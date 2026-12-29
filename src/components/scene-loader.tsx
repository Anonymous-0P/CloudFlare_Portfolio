"use client";
import dynamic from "next/dynamic";
import { Component, useRef, useEffect, useState, useCallback } from "react";
const Scene = dynamic(() => import("./sculpture"), { ssr: false });
class Boundary extends Component<
  { children: React.ReactNode },
  { failed: boolean }
> {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  render() {
    return this.state.failed ? null : this.props.children;
  }
}
export function SceneLoader({ active }: { active: number }) {
  const root = useRef<HTMLDivElement>(null);
  const [live, setLive] = useState(false);
  const [lost, setLost] = useState(false);
  const onLost = useCallback(() => setLost(true), []);
  useEffect(() => {
    const mq = matchMedia(
      "(prefers-reduced-motion: reduce), (max-width: 767px)",
    );
    const connection = (
      navigator as Navigator & { connection?: { saveData?: boolean } }
    ).connection;
    let visible = false,
      capable: boolean | undefined,
      delay = 0;
    function update() {
      clearTimeout(delay);
      if (
        document.documentElement.dataset.launch ||
        document.querySelector(".world[open]") ||
        !visible ||
        mq.matches ||
        document.hidden ||
        connection?.saveData
      ) {
        setLive(false);
        return;
      }
      delay = window.setTimeout(() => {
        if (capable === undefined) {
          try {
            const gl = document.createElement("canvas").getContext("webgl2");
            capable = !!gl;
            gl?.getExtension("WEBGL_lose_context")?.loseContext();
          } catch {
            capable = false;
          }
        }
        setLive(capable);
      }, 160);
    }
    const observer = new IntersectionObserver(([e]) => {
      visible = e.isIntersecting;
      if (!visible) setLost(false);
      update();
    });
    observer.observe(root.current!);
    mq.addEventListener("change", update);
    document.addEventListener("visibilitychange", update);
    window.addEventListener("worldchange", update);
    return () => {
      clearTimeout(delay);
      observer.disconnect();
      mq.removeEventListener("change", update);
      document.removeEventListener("visibilitychange", update);
      window.removeEventListener("worldchange", update);
    };
  }, []);
  const poster = active < 0 ? "assembled" : "layer-" + (active + 1);
  return (
    <div ref={root} className="hero-canvas" aria-hidden="true">
      <img
        className="sculpture-fallback"
        alt=""
        src={`/core/${poster}.webp`}
        width="1296"
        height="1080"
        loading="lazy"
        srcSet={
          active < 0
            ? "/core/small.webp 648w, /core/assembled.webp 1296w"
            : undefined
        }
        sizes="(max-width: 799px) 98vw, 47vw"
        decoding="async"
      />
      {live && !lost && (
        <Boundary>
          <Scene active={active} onLost={onLost} />
        </Boundary>
      )}
    </div>
  );
}
