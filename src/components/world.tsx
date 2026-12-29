"use client";
import { useRef, useEffect, useState, useCallback } from "react";
import {
  ArrowUpRight,
  Volume2,
  VolumeX,
  Map as MapIcon,
  RotateCcw,
  X,
  ChevronUp,
  ChevronLeft,
  ChevronRight,
  ChevronDown,
  Gamepad2,
} from "lucide-react";
import { Logo } from "./navigation";
import { destinations } from "@/lib/destinations";
import type { drive } from "./drive";

const bindings: Record<string, string> = {
  w: "up",
  s: "down",
  a: "left",
  d: "right",
  arrowup: "up",
  arrowdown: "down",
  arrowleft: "left",
  arrowright: "right",
  " ": "brake",
};
const arrows = [
  ["left", ChevronLeft],
  ["right", ChevronRight],
  ["down", ChevronDown],
  ["up", ChevronUp],
] as const;
const storageKey = "pk-world-entered";
function remember() {
  try {
    sessionStorage.setItem(storageKey, "1");
  } catch {}
}
export function World() {
  const [show, setShow] = useState(false);
  const [initial, setInitial] = useState(true);
  const [requested, setRequested] = useState(false);
  const [warm, setWarm] = useState(false);
  const [available, setAvailable] = useState(true);
  const [progress, setProgress] = useState(0);
  const [playing, setPlaying] = useState(false),
    [sound, setSound] = useState(false);
  const [map, setMap] = useState(false),
    [near, setNear] = useState(-1);
  const modal = useRef<HTMLDialogElement>(null),
    canvas = useRef<HTMLCanvasElement>(null);
  const instance = useRef<ReturnType<typeof drive> | null>(null);
  const startRef = useRef<HTMLButtonElement>(null);
  const pin = useRef<SVGCircleElement>(null);
  const mapRef = useRef<HTMLButtonElement>(null);
  const exit = useCallback(() => {
    modal.current?.close();
    delete document.documentElement.dataset.launch;
    remember();
    setWarm(false);
    setRequested(false);
    setShow(false);
    setPlaying(false);
    setMap(false);
    setNear(-1);
    setProgress(0);
    setSound(false);
  }, []);
  useEffect(() => {
    const mq = matchMedia("(prefers-reduced-motion: reduce)");
    setInitial(false);
    if (document.documentElement.dataset.launch) setShow(true);
    const change = () => {
      if (mq.matches) exit();
    };
    const hash = () => {
      if (location.hash) exit();
    };
    mq.addEventListener("change", change);
    window.addEventListener("hashchange", hash);
    return () => {
      mq.removeEventListener("change", change);
      window.removeEventListener("hashchange", hash);
    };
  }, [exit]);
  useEffect(() => {
    if (!show) return;
    const el = modal.current!;
    if (!el.open) el.showModal();
    startRef.current?.classList.add("initial-focus");
    startRef.current?.focus({ preventScroll: true });
    delete document.documentElement.dataset.launch;
    window.dispatchEvent(new Event("worldchange"));
    return () => {
      el.close();
      window.dispatchEvent(new Event("worldchange"));
    };
  }, [show, exit]);
  useEffect(() => {
    if (!show || !warm) return;
    const view = canvas.current!;
    let disposed = false;
    function fail() {
      if (!disposed) {
        setAvailable(false);
        exit();
      }
    }
    const start = async () => {
      try {
        setProgress(10);
        await new Promise<void>((resolve) =>
          requestAnimationFrame(() => requestAnimationFrame(() => resolve())),
        );
        if (disposed) return;
        if (
          !view.getContext("webgl2", {
            antialias: true,
            alpha: true,
            powerPreference: "high-performance",
          })
        ) {
          fail();
          return;
        }
        setProgress(20);
        const { drive } = await import("./drive");
        if (disposed) return;
        setProgress(70);
        await new Promise(requestAnimationFrame);
        if (disposed) return;
        instance.current = drive(
          view,
          matchMedia("(prefers-reduced-motion: reduce)").matches,
          setNear,
          fail,
          (x, z) => {
            pin.current?.setAttribute("cx", String(75 + x * 2.64));
            pin.current?.setAttribute("cy", String(75 + z * 2.64));
          },
        );
        setProgress(100);
      } catch {
        fail();
      }
    };
    void start();
    return () => {
      disposed = true;
      instance.current?.dispose();
      instance.current = null;
    };
  }, [show, warm, exit]);
  useEffect(() => {
    if (!playing || !instance.current) return;
    const keys = instance.current!.keys;
    const down = (e: KeyboardEvent) => {
      if (map || e.ctrlKey || e.altKey || e.metaKey) return;
      const key = bindings[e.key.toLowerCase()];
      if (
        key &&
        !(e.key === " " && document.activeElement?.matches("button,a"))
      ) {
        e.preventDefault();
        keys.add(key);
      }
      if (
        e.key === "Enter" &&
        document.activeElement === canvas.current &&
        near >= 0
      ) {
        e.preventDefault();
        modal.current
          ?.querySelector<HTMLAnchorElement>(".destination a")
          ?.click();
      }
    };
    const up = (e: KeyboardEvent) => keys.delete(bindings[e.key.toLowerCase()]);
    window.addEventListener("keydown", down);
    window.addEventListener("keyup", up);
    return () => {
      window.removeEventListener("keydown", down);
      window.removeEventListener("keyup", up);
    };
  }, [playing, map, near]);
  useEffect(() => {
    instance.current?.pause(map);
  }, [map]);
  function begin() {
    if (!playing) {
      setWarm(true);
      setRequested(true);
    }
  }
  useEffect(() => {
    if (!requested || !instance.current || progress !== 100 || playing) return;
    setPlaying(true);
    remember();
    instance.current.start();
    canvas.current?.focus({ preventScroll: true });
  }, [requested, progress, playing]);
  function jump(i: number) {
    instance.current?.travel(i);
    setMap(false);
    canvas.current?.focus({ preventScroll: true });
  }
  useEffect(() => {
    instance.current?.sound(sound);
  }, [sound, progress]);
  const dest = destinations[near];
  return (
    <>
      {available && (
        <button className="world-launch js-only" onClick={() => setShow(true)}>
          <Gamepad2 size={19} />
          Play in 3D
        </button>
      )}
      {(initial || show) && (
        <dialog
          suppressHydrationWarning
          onPointerMove={(e) => {
            if (
              e.pointerType === "mouse" &&
              !warm &&
              e.target !== e.currentTarget.querySelector(".world-exit")
            )
              setWarm(true);
          }}
          ref={modal}
          className={`world ${playing ? "driving" : "launch"} ${progress === 100 ? "loaded" : ""}`}
          aria-label="Prakash Karekar’s interactive portfolio"
          onCancel={(e) => {
            e.preventDefault();
            if (map) {
              setMap(false);
              mapRef.current?.focus();
            } else exit();
          }}
        >
          <picture>
            <source
              media="(max-width: 600px), (max-height: 550px)"
              srcSet="/core/launch-mobile.webp"
            />
            <img
              className="launch-model"
              src="/core/launch.webp"
              loading="eager"
              fetchPriority="high"
              alt=""
              width="1248"
              height="1248"
            />
          </picture>
          <canvas
            ref={canvas}
            tabIndex={-1}
            aria-label="Use the arrow keys or WASD to drive. Use the map for direct navigation."
            onClick={begin}
          />
          <div className="world-top">
            <span className="world-brand">
              <Logo />
              <span>
                Prakash Karekar<small>Software developer</small>
              </span>
            </span>
            <button className="world-exit" onClick={exit}>
              View portfolio <ArrowUpRight size={17} />
            </button>
          </div>
          {!playing ? (
            <div className="launch-ui">
              {requested && (
                <svg
                  className="load-ring"
                  aria-hidden="true"
                  viewBox="0 0 100 54"
                >
                  <ellipse
                    cx="50"
                    cy="27"
                    rx="49.3"
                    ry="26"
                    pathLength="100"
                    strokeDasharray="100"
                    strokeDashoffset={100 - progress}
                  />
                </svg>
              )}
              <button
                className="start-drive"
                ref={startRef}
                onBlur={(e) =>
                  e.currentTarget.classList.remove("initial-focus")
                }
                onClick={begin}
                aria-disabled={requested}
              >
                <svg
                  className="sketch"
                  viewBox="0 0 120 88"
                  fill="none"
                  aria-hidden="true"
                >
                  <path
                    d="M115 76 Q30 90 11 9M5 36L10 6L35 23"
                    stroke="currentColor"
                    strokeWidth="3.5"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
                {!requested ? (
                  <>
                    <span className="mouse-prompt">Click</span>
                    <span className="touch-prompt">Tap</span> to start
                  </>
                ) : (
                  <span role="status">Loading {progress}%</span>
                )}
              </button>
              <span className="eyebrow world-location">Bengaluru, India</span>
            </div>
          ) : (
            <>
              <div className="driving-tools">
                <button
                  ref={mapRef}
                  aria-expanded={map}
                  aria-controls={map ? "map-list" : undefined}
                  onClick={() => setMap(!map)}
                >
                  {map ? <X size={20} /> : <MapIcon size={20} />}{" "}
                  {map ? "Close" : "Map"}
                </button>
                <button aria-label="Reset rover" onClick={() => jump(-1)}>
                  <RotateCcw size={20} />
                </button>
              </div>
              {map && (
                <div className="destinations" id="map-list">
                  <span className="eyebrow">Travel to</span>
                  {destinations.map((d, i) => (
                    <button key={d.name} onClick={() => jump(i)}>
                      <span>0{i + 1}</span>
                      {d.name}
                      <ArrowUpRight size={17} />
                    </button>
                  ))}
                </div>
              )}
              {!map && (
                <div aria-live="polite" className="destination">
                  {dest ? (
                    <>
                      <div>
                        <h2>{dest.name}</h2>
                        <p>{dest.text}</p>
                      </div>
                      <a href={dest.href} onClick={exit}>
                        {near < 4 ? "Case study" : "View"}{" "}
                        <ArrowUpRight size={18} />
                      </a>
                    </>
                  ) : (
                    <span className="drive-hint">
                      <span className="keyboard-hint">
                        WASD or arrows to drive · Space to brake
                      </span>
                      <span className="touch-hint">Drive with the arrows</span>{" "}
                      · Map to jump
                    </span>
                  )}
                </div>
              )}
              <svg viewBox="0 0 150 150" className="radar" aria-hidden="true">
                <path d="M38 49L75 30 112 49V101L75 120 38 101ZM38 49L112 101M75 30V120M38 101L112 49" />
                {destinations.map((d, i) => (
                  <g
                    key={d.name}
                    transform={`translate(${75 + d.x * 2.64} ${75 + d.z * 2.64})`}
                  >
                    <circle r="10" fill={near === i ? "#ffb363" : "#fbf4dc"} />
                    <text y="3.5" fill="#0f1b22">
                      {i + 1}
                    </text>
                  </g>
                ))}
                <circle
                  ref={pin}
                  r="5"
                  stroke="#151b25"
                  strokeWidth="2"
                  fill="#ff8c31"
                  cx="75"
                  cy="78"
                />
              </svg>
              <div className="drive-buttons">
                {arrows.map(([id, Icon]) => (
                  <button
                    key={id}
                    aria-label={"Drive " + id}
                    onPointerDown={(e) => {
                      e.currentTarget.setPointerCapture(e.pointerId);
                      instance.current?.keys.add(id);
                    }}
                    onLostPointerCapture={() =>
                      instance.current?.keys.delete(id)
                    }
                    onPointerUp={() => instance.current?.keys.delete(id)}
                    onPointerCancel={() => instance.current?.keys.delete(id)}
                    onContextMenu={(e) => e.preventDefault()}
                  >
                    <Icon />
                  </button>
                ))}
              </div>
            </>
          )}
          <button
            className="sound"
            aria-label={sound ? "Mute motor" : "Enable motor sound"}
            aria-pressed={sound}
            onClick={() => {
              setWarm(true);
              setSound(!sound);
            }}
          >
            {sound ? <Volume2 size={21} /> : <VolumeX size={21} />}
          </button>
        </dialog>
      )}
      {initial && (
        <script
          dangerouslySetInnerHTML={{
            __html: `
        if (document.documentElement.dataset.launch) {
          const launch = document.querySelector("dialog.world");
          if (launch && !launch.open) {
            launch.showModal();
            const skip = launch.querySelector(".world-exit");
            // Even if hydration is interrupted, the direct path remains operable.
            skip.addEventListener("click", function fallback() {
              if (document.documentElement.dataset.launch) {
                delete document.documentElement.dataset.launch;
                launch.close();
              }
            }, {once:true});
          }
        }`,
          }}
        />
      )}
    </>
  );
}
