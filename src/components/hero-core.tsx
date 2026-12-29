"use client";
import { useRef, useState } from "react";
import { ArrowUpRight, Layers3, Plus, X } from "lucide-react";
import { layers, projects } from "@/data/portfolio";
import { SceneLoader } from "./scene-loader";
import { useSystem } from "./system-state";

const examples = [0, 0, 2, 1, 0, 1];
const tracks = [
  "M165 233H50L-18 165H-110",
  "M165 247H36L-4 207H-55",
  "M170 261H24L-18 303H-90",
  "M182 275H58L8 325H-28",
  "M166 290H70L-18 378H-86",
  "M240 170V104L189 53H81",
  "M254 178V93L182 21H124",
  "M268 154V75L222 29V-12",
  "M125 239L61 175V129L-15 53H-70",
  "M270 345V442L219 493H124",
  "M284 364V463L212 535",
];
function Wiring() {
  return (
    <svg
      viewBox="0 0 600 500"
      className="wiring"
      fill="none"
      aria-hidden="true"
    >
      {[0, 180].map((r) => (
        <g key={r} transform={`rotate(${r} 300 250)`}>
          {tracks.map((d) => (
            <path key={d} d={d} />
          ))}
          {[
            [81, 53],
            [124, 21],
            [124, 493],
            [-55, 207],
            [-28, 325],
            [61, 129],
            [24, 261],
            [70, 290],
          ].map(([x, y], i) => (
            <circle key={x + "-" + i} cx={x} cy={y} r={i % 2 ? 3 : 2.4} />
          ))}
        </g>
      ))}
    </svg>
  );
}
export function HeroCore() {
  const { active, setActive } = useSystem();
  const [open, setOpen] = useState(false);
  const toggle = useRef<HTMLButtonElement>(null);
  const example = projects[examples[active]];
  function reset() {
    setOpen(false);
    toggle.current?.focus({ preventScroll: true });
  }
  return (
    <div
      className={open ? "hero-art inspecting" : "hero-art"}
      onKeyDown={(e) => {
        if (e.key === "Escape" && open) reset();
      }}
    >
      <div className="art-stage">
        {open && (
          <span className="layer-readout eyebrow">
            0{active + 1} / {layers[active].name}
          </span>
        )}
        <Wiring />
        <div className="crosses" aria-hidden="true">
          <i />
          <i />
          <i />
          <i />
        </div>
        <div className="art-caption eyebrow">
          <span>Fig. 01</span> System core
        </div>
        <SceneLoader active={open ? active : -1} />
      </div>
      <div className="core-interface">
        <button
          className="inspect"
          ref={toggle}
          onClick={() => {
            if (open) reset();
            else {
              setOpen(true);
              setActive(0);
            }
          }}
          aria-expanded={open}
          aria-controls="layer-inspector"
        >
          {open ? (
            <>
              <X size={16} />
              Reassemble
            </>
          ) : (
            <>
              <Layers3 size={18} />
              Explore layers
              <Plus size={15} />
            </>
          )}
        </button>
        <div id="layer-inspector" hidden={!open}>
          <span className="eyebrow">Software layers · conceptual model</span>
          <div
            className="core-controls"
            role="group"
            aria-label="Explore engineering layers"
          >
            {layers.map((layer, i) => (
              <button
                key={layer.name}
                aria-pressed={active === i}
                onClick={() => setActive(i)}
              >
                {layer.name}
              </button>
            ))}
          </div>
          <div className="core-description" aria-live="polite">
            <p>
              {layers[active].text}{" "}
              <a href={`/work/${example.slug}/`}>
                {example.name}
                <ArrowUpRight size={14} />
              </a>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
