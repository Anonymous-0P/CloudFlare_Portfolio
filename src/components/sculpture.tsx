"use client";
import { useEffect, useRef } from "react";
import { WebGLRenderer, MathUtils } from "three";
import { assembly } from "./processor";
import { useSystem } from "./system-state";

export default function Sculpture({
  active,
  onLost,
}: {
  active: number;
  onLost: () => void;
}) {
  const element = useRef<HTMLCanvasElement>(null);
  const selected = useRef(active);
  const { progress } = useSystem();
  useEffect(() => {
    selected.current = active;
  }, [active]);
  useEffect(() => {
    const canvas = element.current!;
    const host = canvas.parentElement!;
    const region = host.closest<HTMLElement>(".hero-art")!;
    const compact = innerWidth < 1050;
    let renderer: WebGLRenderer | undefined;
    let model: ReturnType<typeof assembly> | undefined;
    let frame = 0,
      disposed = false;
    const lost = (event: Event) => {
      event.preventDefault();
      onLost();
    };
    canvas.addEventListener("webglcontextlost", lost);
    let px = 0,
      py = 0;
    const reset = () => {
      px = py = 0;
    };
    function pointer(e: PointerEvent) {
      if (e.pointerType !== "mouse") return;
      const box = region.getBoundingClientRect();
      px = (e.clientX - box.left) / box.width - 0.5;
      py = (e.clientY - box.top) / box.height - 0.5;
    }
    region.addEventListener("pointermove", pointer);
    region.addEventListener("pointerleave", reset);
    let dpr = Math.min(devicePixelRatio, compact ? 1.3 : 1.7);
    let size = 0;
    const resize = () => {
      if (!renderer || !host.clientWidth) return;
      if (Math.abs(size - host.clientWidth) < 1) return;
      size = host.clientWidth;
      renderer.setPixelRatio(Math.min(dpr, 1440 / host.clientWidth));
      renderer.setSize(host.clientWidth, host.clientHeight, false);
    };
    const observer = new ResizeObserver(resize);
    try {
      renderer = new WebGLRenderer({
        canvas,
        antialias: true,
        alpha: true,
        powerPreference: "low-power",
      });
      resize();
      observer.observe(host);
      model = assembly(compact);
      let time = 0,
        prev = 0,
        frames = 0,
        slow = 0;
      let x = 0,
        y = 0,
        open = Number(selected.current >= 0);
      const weights = Array.from({ length: 6 }, (_, i) =>
        Number(selected.current === i),
      );
      const tick = (now: number) => {
        if (disposed) return;
        frame = requestAnimationFrame(tick);
        if (document.hidden || !model || !renderer) return;
        const travel =
          Math.abs(open - Number(selected.current >= 0)) > 0.001 ||
          weights.some(
            (w, i) => Math.abs(w - Number(selected.current === i)) > 0.001,
          );
        const elapsed = now - prev;
        if (elapsed < (travel || px || py ? 15 : 32)) return;
        const dt = Math.min(0.07, elapsed / 1000);
        time += dt;
        prev = now;
        x = MathUtils.damp(x, px, 5, dt);
        y = MathUtils.damp(y, py, 5, dt);
        open = MathUtils.damp(open, Number(selected.current >= 0), 6.8, dt);
        weights.forEach(
          (w, i) =>
            (weights[i] = MathUtils.damp(
              w,
              Number(selected.current === i),
              8,
              dt,
            )),
        );
        const rest = 1 - open;
        model.pose(
          open,
          weights,
          rest *
            (x * 0.24 +
              Math.sin(time * 0.55) * 0.046 +
              progress.current * 0.44),
          rest *
            (y * 0.18 +
              Math.sin(time * 0.64) * 0.022 -
              progress.current * 0.22),
          rest * Math.sin(time * 0.95) * 0.032,
        );
        renderer.render(model.scene, model.camera);
        if (frames++ === 0) host.classList.add("painted");
        if (frames > 5 && elapsed > 54 && ++slow >= 8 && dpr > 0.9) {
          dpr = Math.max(0.9, dpr * 0.75);
          slow = 0;
          size = 0;
          resize();
        }
      };
      frame = requestAnimationFrame(tick);
    } catch {
      onLost();
    }
    return () => {
      disposed = true;
      cancelAnimationFrame(frame);
      host.classList.remove("painted");
      region.removeEventListener("pointermove", pointer);
      region.removeEventListener("pointerleave", reset);
      canvas.removeEventListener("webglcontextlost", lost);
      observer.disconnect();
      model?.dispose();
      renderer?.dispose();
      // Strict Mode reuses the canvas during its development cleanup pass.
      queueMicrotask(() => {
        if (!canvas.isConnected) renderer?.forceContextLoss();
      });
    };
  }, [progress, onLost]);
  return <canvas ref={element} />;
}
