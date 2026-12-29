"use client";
import { useRef, useState } from "react";
import {
  GalleryHorizontalEnd,
  List,
  MoveRight,
  ArrowUpRight,
} from "lucide-react";
import { projectUniverseData as projects } from "@/lib/project-data";
import { ProjectThumbnail, CaseLink } from "./project-thumbnail";
import { ProjectDetailPanel } from "./project-detail-panel";

export function ProjectUniverse() {
  const [current, setCurrent] = useState(0);
  const [list, setList] = useState(false);
  const [panel, setPanel] = useState(false);
  const focus = useRef<HTMLButtonElement[]>([]);
  const start = useRef<[number, number] | null>(null);
  const selected = projects[current];
  function move(index: number, keyboard = false) {
    const n = (index + projects.length) % projects.length;
    setCurrent(n);
    if (keyboard) focus.current[n]?.focus({ preventScroll: true });
  }
  const index = (
    <ol className="work-index">
      {projects.map((p) => (
        <li key={p.slug} className={p.index === current ? "chosen" : ""}>
          {list ? (
            <>
              <span className="eyebrow">0{p.index + 1}</span>
              <a href={`/work/${p.slug}/`}>{p.name}</a>
              <span>{p.tag}</span>
              <CaseLink project={p} />
            </>
          ) : (
            <button
              ref={(el) => {
                if (el) focus.current[p.index] = el;
              }}
              aria-pressed={p.index === current}
              onClick={() => move(p.index)}
              onKeyDown={(e) => {
                const keys: Record<string, number> = {
                  ArrowDown: p.index + 1,
                  ArrowRight: p.index + 1,
                  ArrowLeft: p.index - 1,
                  ArrowUp: p.index - 1,
                  Home: 0,
                  End: projects.length - 1,
                };
                if (e.key in keys) {
                  e.preventDefault();
                  move(keys[e.key], true);
                }
              }}
            >
              <span className="eyebrow">0{p.index + 1}</span>
              {p.name}
              <MoveRight strokeWidth={1.4} />
            </button>
          )}
        </li>
      ))}
    </ol>
  );
  return (
    <section
      className="work section-pad"
      id="work"
      aria-labelledby="work-title"
    >
      <div className="wrap">
        <div className="work-heading">
          <h2 id="work-title" data-reveal>
            Selected work<span className="period">.</span>
          </h2>
          <div className="view-switch" role="group" aria-label="Project layout">
            <button aria-pressed={!list} onClick={() => setList(false)}>
              <GalleryHorizontalEnd size={17} />
              Gallery
            </button>
            <button aria-pressed={list} onClick={() => setList(true)}>
              <List size={18} />
              List
            </button>
          </div>
        </div>
        <div className={list ? "work-list" : "gallery"}>
          <div className="js-only">
            <div className="eyebrow section-label">01 / Projects</div>
            {index}
          </div>
          {!list && (
            <div className="feature">
              <div
                className="preview-stage"
                onTouchStart={(e) => {
                  const t = e.touches[0];
                  start.current =
                    e.touches.length === 1 ? [t.clientX, t.clientY] : null;
                }}
                onTouchEnd={(e) => {
                  if (!start.current) return;
                  const t = e.changedTouches[0];
                  const dx = t.clientX - start.current[0],
                    dy = t.clientY - start.current[1];
                  if (Math.abs(dx) > 55 && Math.abs(dx) > Math.abs(dy) * 1.4)
                    move(current + (dx < 0 ? 1 : -1));
                  start.current = null;
                }}
              >
                <ProjectThumbnail
                  key={selected.slug}
                  project={selected}
                  onOpen={() => setPanel(true)}
                />
              </div>
              <div className="feature-info" aria-live="polite">
                <div>
                  <h3>{selected.name}</h3>
                  <p>
                    {selected.tag} · {selected.title}
                  </p>
                </div>
                <CaseLink project={selected} />
              </div>
            </div>
          )}
        </div>
        <noscript>
          {projects.map((p) => (
            <p key={p.slug}>
              <a className="text-link" href={`/work/${p.slug}/`}>
                {p.name} <ArrowUpRight size={16} />
              </a>
            </p>
          ))}
        </noscript>
        {panel && (
          <ProjectDetailPanel
            project={selected}
            onClose={() => setPanel(false)}
          />
        )}
      </div>
    </section>
  );
}
