"use client";
import { useRef, useState, useEffect } from "react";
import {
  Smartphone,
  Braces,
  Database,
  Boxes,
  Server,
  ShieldCheck,
  Play,
  RotateCcw,
} from "lucide-react";
import { layers } from "@/data/portfolio";
import { useSystem } from "./system-state";
const icons = [Smartphone, Braces, Boxes, Database, Server, ShieldCheck];
const steps = [
  "A user taps a vehicle in the mobile app. The app asks for its details.",
  "The API accepts the request and passes the vehicle identifier to the backend.",
  "Application logic decides which vehicle details belong in the response.",
  "The database looks up the matching record and returns the requested fields.",
  "The application server handles the request. A web server routes the response back to the app.",
  "Access checks limit what the user can see. They apply throughout the request.",
];
const route = [0, 1, 5, 2, 3, 4, 0];
const paths = [
  "M72 70H268",
  "M268 70H172V215H72",
  "M72 215H172V148H369V70H464",
  "M464 70V215",
  "M464 215H268",
  "M268 215V148H72V70",
];
export function Engineering() {
  const { active, setActive } = useSystem();
  const [step, setStep] = useState(-1);
  const refs = useRef<HTMLButtonElement[]>([]);
  const root = useRef<HTMLDivElement>(null);
  const manual = useRef(false);
  const done = step === route.length - 1;
  const playing = step >= 0 && !done;
  function select(i: number) {
    manual.current = true;
    setStep(-1);
    setActive(i);
  }
  useEffect(() => {
    if (!playing) return;
    const timer = setTimeout(() => {
      setStep(step + 1);
      setActive(route[step + 1]);
    }, 2000);
    return () => clearTimeout(timer);
  }, [step, playing, setActive]);
  useEffect(() => {
    const mq = matchMedia("(prefers-reduced-motion: reduce)");
    function move() {
      if (playing) return;
      const el = root.current!;
      const { top, bottom, height } = el.getBoundingClientRect();
      if (mq.matches || el.contains(document.activeElement)) return;
      if (bottom < 0 || top > innerHeight) {
        manual.current = false;
        return;
      }
      if (
        !manual.current &&
        top <= innerHeight * 0.4 &&
        bottom > innerHeight * 0.4
      ) {
        setStep(-1);
        setActive(
          Math.min(5, Math.floor(((innerHeight * 0.4 - top) * 6) / height)),
        );
      }
    }
    window.addEventListener("scroll", move, { passive: true });
    return () => window.removeEventListener("scroll", move);
  }, [setActive, playing]);
  const locations = [
    [72, 70],
    [268, 70],
    [464, 70],
    [464, 215],
    [268, 215],
    [72, 215],
  ];
  return (
    <section id="about" className="wrap section-pad">
      <div className="eyebrow section-label">02 / Approach</div>
      <h2 className="statement" data-reveal>
        I start with a tap on the screen and <em>follow the request</em> all the
        way to production<span className="period">.</span>
      </h2>
      <div className="system-layout" ref={root} id="systems">
        <div className="system-intro">
          <h3>Inside a request</h3>
          <p>
            When someone opens a vehicle record, what should they see? I use
            questions like that to shape the API, the data model and the access
            rules before I deploy.
          </p>
          <div className="layer-tabs" role="tablist" aria-label="System layers">
            {layers.map((l, i) => (
              <button
                key={l.name}
                ref={(b) => {
                  if (b) refs.current[i] = b;
                }}
                role="tab"
                id={"layer-" + i}
                aria-selected={i === active}
                tabIndex={active === i ? 0 : -1}
                aria-controls="layer-panel"
                onClick={() => select(i)}
                onKeyDown={(e) => {
                  const keys: Record<string, number> = {
                    ArrowRight: i + 1,
                    ArrowLeft: i - 1,
                    Home: 0,
                    End: 5,
                  };
                  if (e.key in keys) {
                    e.preventDefault();
                    const next = (keys[e.key] + 6) % 6;
                    select(next);
                    refs.current[next].focus();
                  }
                }}
              >
                {l.name}
              </button>
            ))}
          </div>
        </div>
        <div className="network-stage">
          <div className="diagram-top">
            <span className="eyebrow">Illustrative flow</span>
            <button
              className="js-only"
              onClick={() => {
                manual.current = true;
                if (playing) {
                  setStep(-1);
                  return;
                }
                setStep(0);
                setActive(0);
              }}
            >
              {playing ? (
                <>
                  <RotateCcw size={16} />
                  Stop
                </>
              ) : (
                <>
                  <Play size={15} />
                  {done ? "Replay" : "Run request"}
                </>
              )}
            </button>
          </div>
          <div className="architecture-diagram" aria-hidden="true">
            <svg viewBox="0 0 536 278" fill="none">
              <path className="system-path" d={paths.join(" ")} />
              {playing && (
                <path
                  key={step}
                  d={paths[step]}
                  pathLength={100}
                  className="packet"
                />
              )}
              {locations.map(([x, y], i) => {
                const Icon = icons[i];
                return (
                  <g
                    key={i}
                    className={"system-node" + (i === active ? " active" : "")}
                    transform={`translate(${x} ${y})`}
                    onClick={() => select(i)}
                  >
                    <rect x="-37" y="-36" width="74" height="64" rx="9" />
                    <Icon
                      x="-18"
                      y="-22"
                      width="36"
                      height="36"
                      strokeWidth={1.4}
                    />
                    <text y="55" textAnchor="middle">
                      {layers[i].name}
                    </text>
                  </g>
                );
              })}
            </svg>
          </div>
          <div
            id="layer-panel"
            role="tabpanel"
            aria-labelledby={"layer-" + active}
            tabIndex={0}
          >
            <p aria-live="polite" key={active}>
              {done
                ? "The app displays the vehicle details the user is allowed to see."
                : steps[active]}
            </p>
            <span>{layers[active].tools}</span>
          </div>
        </div>
      </div>
      <noscript>
        {steps.map((s, i) => (
          <p key={s}>
            {layers[i].name} — {s}
          </p>
        ))}
      </noscript>
    </section>
  );
}
