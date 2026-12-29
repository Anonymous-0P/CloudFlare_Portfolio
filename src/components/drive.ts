import * as T from "three";
import gsap from "gsap";
import { buildWorld } from "./world-model";
import { destinations } from "@/lib/destinations";

export function drive(
  canvas: HTMLCanvasElement,
  reduced: boolean,
  onStop: (i: number) => void,
  onLost: () => void,
  onPosition: (x: number, z: number) => void,
) {
  const mobile = matchMedia("(max-width: 820px), (pointer: coarse)").matches;
  const renderer = new T.WebGLRenderer({
    canvas,
    antialias: true,
    powerPreference: "high-performance",
  });
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = T.PCFSoftShadowMap;
  const world = buildWorld(mobile);
  const { scene, camera, rover, wheels, body, view, obstacles } = world;
  const keys = new Set<string>();
  let dpr = Math.min(mobile ? 1.35 : 1.6, devicePixelRatio),
    aspect = 1;
  let x = 0,
    z = 0,
    v = 0,
    heading = 0.71,
    steer = 0,
    playing = false,
    near = -1,
    visible = true,
    paused = false;
  let frame = 0,
    prev = 0,
    time = 0,
    look = 0,
    slow = 0;
  const tween = { open: 0 };
  let motor: AudioContext | undefined,
    osc: OscillatorNode | undefined,
    volume: GainNode | undefined;
  function sound(enabled: boolean) {
    if (!enabled) {
      if (volume) volume.gain.value = 0;
      return;
    }
    try {
      if (!motor) {
        motor = new AudioContext();
        osc = motor.createOscillator();
        volume = motor.createGain();
        osc.type = "triangle";
        osc.frequency.value = 60;
        volume.gain.value = 0;
        osc.connect(volume).connect(motor.destination);
        osc.start();
      }
      void motor.resume();
      if (volume) volume.gain.value = 0.024;
    } catch {
      /* Audio is optional on restricted browsers. */
    }
  }
  function paint() {
    view(aspect, tween.open, x, z, look);
    renderer.render(scene, camera);
  }
  function resize() {
    const w = canvas.clientWidth,
      h = canvas.clientHeight;
    if (!w || !h) return;
    aspect = w / h;
    renderer.setPixelRatio(Math.min(dpr, 2048 / Math.max(w, h)));
    renderer.setSize(w, h, false);
    paint();
  }
  function notify() {
    onPosition(rover.position.x, rover.position.z);
    const index = destinations.findIndex(
      (d) => Math.hypot(d.x - rover.position.x, d.z - rover.position.z) < 4.5,
    );
    if (near !== index) {
      near = index;
      onStop(index);
    }
  }
  function travel(i: number) {
    keys.clear();
    v = 0;
    steer = 0;
    const station = destinations[i];
    const target = station
      ? { x: station.x, z: station.z + 0.9 }
      : { x: 0, z: 1.03 };
    heading = station ? Math.PI + 0.39 : 1.0;
    rover.rotation.y = heading;
    rover.position.set(target.x, 0, target.z);
    x = target.x;
    z = target.z - 0.85;
    gsap.killTweensOf(rover.scale);
    if (!reduced)
      gsap.fromTo(
        rover.scale,
        { x: 0.25, y: 0.25, z: 0.25 },
        { x: 1, y: 1, z: 1, ease: "back.out(1.5)", duration: 0.47 },
      );
    notify();
    paint();
  }
  function update(dt: number) {
    const go = Number(keys.has("up")) - Number(keys.has("down"));
    const turn = Number(keys.has("right")) - Number(keys.has("left"));
    const brake = keys.has("brake");
    const desired = brake ? 0 : go * (go === 1 ? 8.9 : 5.3);
    v = T.MathUtils.damp(v, desired, brake ? 15 : go ? 2.6 : 3.6, dt);
    steer = T.MathUtils.damp(steer, turn, 13, dt);
    heading -=
      steer *
      dt *
      (1.54 + Math.min(1, Math.abs(v) / 4) * 0.85) *
      (v < -0.5 ? -1 : 1);
    const p = rover.position;
    const oldX = p.x,
      oldZ = p.z;
    p.x += Math.sin(heading) * v * dt;
    p.z += Math.cos(heading) * v * dt;
    for (const [ox, oz, r] of obstacles) {
      const dx = p.x - ox,
        dz = p.z - oz,
        d = Math.hypot(dx, dz);
      if (d < r + 1.02 && d > 0) {
        p.x = ox + (dx * (r + 1.02)) / d;
        p.z = oz + (dz * (r + 1.02)) / d;
      }
    }
    p.x = T.MathUtils.clamp(p.x, -21, 21);
    p.z = T.MathUtils.clamp(p.z, -22, 22);
    if (Math.hypot(p.x - oldX, p.z - oldZ) < Math.abs(v) * dt * 0.2) v *= 0.48;
    rover.rotation.y = heading;
    for (const [i, w] of wheels.entries()) {
      w.rotation.order = "YXZ";
      w.rotation.x += (v * dt) / 0.45;
      w.rotation.y = i % 2 ? -0.32 * steer : 0;
    }
    if (!reduced) {
      body.rotation.z = steer * v * 0.009;
      body.rotation.x = (v - desired) * 0.009;
      body.position.y =
        0.012 * Math.sin(time * 8) + Math.abs(v) * 0.002 * Math.sin(time * 20);
    }
    if (osc && motor)
      osc.frequency.setTargetAtTime(
        60 + Math.abs(v) * 11,
        motor.currentTime,
        0.06,
      );
    x = T.MathUtils.damp(x, p.x, 6.4, dt);
    z = T.MathUtils.damp(z, p.z - 0.72, 6.4, dt);
    notify();
  }
  function tick(now: number) {
    frame = 0;
    if (!visible || paused) return;
    const elapsed = now - prev;
    const moving =
      keys.size > 0 || Math.abs(v) > 0.04 || (tween.open > 0 && tween.open < 1);
    if (elapsed >= (moving ? 15 : 40)) {
      const dt = Math.min(0.07, elapsed / 1000);
      time += dt;
      prev = now;
      if (playing) update(dt);
      if (!reduced)
        look = T.MathUtils.damp(
          look,
          playing ? 0 : 0.67 * Math.sin(time * 0.48),
          4,
          dt,
        );
      if (playing || !reduced) paint();
      if (moving && elapsed > 46 && ++slow > 12 && dpr > 0.8) {
        dpr = Math.max(0.8, dpr * 0.78);
        resize();
        slow = 0;
      }
    }
    if (playing || !reduced) frame = requestAnimationFrame(tick);
  }
  function schedule() {
    if (visible && !paused && !frame) frame = requestAnimationFrame(tick);
  }
  const stop = () => keys.clear();
  function visibility() {
    visible = !document.hidden;
    stop();
    if (!visible) void motor?.suspend();
    else {
      if (!paused) void motor?.resume();
      schedule();
    }
  }
  const lost = (e: Event) => {
    e.preventDefault();
    onLost();
  };
  const resizer = new ResizeObserver(resize);
  resizer.observe(canvas);
  window.addEventListener("blur", stop);
  document.addEventListener("visibilitychange", visibility);
  canvas.addEventListener("webglcontextlost", lost);
  resize();
  schedule();
  return {
    keys,
    travel,
    sound,
    start() {
      playing = true;
      heading = 1;
      gsap.to(tween, {
        open: 1,
        duration: reduced ? 0 : 1.3,
        ease: "power3.inOut",
      });
      schedule();
    },
    pause(state: boolean) {
      paused = state;
      stop();
      if (paused) void motor?.suspend();
      else {
        void motor?.resume();
        schedule();
      }
    },
    dispose() {
      cancelAnimationFrame(frame);
      gsap.killTweensOf(tween);
      gsap.killTweensOf(rover.scale);
      resizer.disconnect();
      window.removeEventListener("blur", stop);
      document.removeEventListener("visibilitychange", visibility);
      canvas.removeEventListener("webglcontextlost", lost);
      osc?.stop();
      void motor?.close();
      // Release the GPU resources after the first portfolio frame can paint.
      const release = () => {
        world.dispose();
        renderer.dispose();
        renderer.forceContextLoss();
      };
      if ("requestIdleCallback" in window)
        window.requestIdleCallback(release, { timeout: 400 });
      else setTimeout(release, 40);
    },
  };
}
