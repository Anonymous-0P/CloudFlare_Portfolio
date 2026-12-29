"use client";
import { useRef, useEffect } from "react";
import { ArrowUpRight, X } from "lucide-react";
import type { ProjectUniverseData } from "@/lib/project-data";
import { ProjectVisual } from "./project-visual";

export function ProjectDetailPanel({
  project: p,
  onClose,
}: {
  project: ProjectUniverseData;
  onClose: () => void;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const el = ref.current!;
    el.showModal();
    return () => el.close();
  }, []);
  function close() {
    const el = ref.current;
    if (!el || el.classList.contains("leaving")) return;
    const finish = () => {
      el.close();
      onClose();
    };
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) {
      finish();
      return;
    }
    el.classList.add("leaving");
    Promise.allSettled(el.getAnimations().map((a) => a.finished)).then(finish);
  }
  return (
    <dialog
      ref={ref}
      className="project-detail-panel"
      aria-labelledby="project-detail-title"
      onCancel={(e) => {
        e.preventDefault();
        close();
      }}
      onClick={(e) => {
        if (e.target === ref.current) close();
      }}
    >
      <div className="panel-content">
        <div className="panel-heading">
          <span className="eyebrow">
            0{p.index + 1} / {p.tag}
          </span>
          <button aria-label="Close project details" onClick={close}>
            <X />
          </button>
        </div>
        <h2 id="project-detail-title">{p.name}</h2>
        <ProjectVisual project={p} />
        <p>{p.description}</p>
        <h3>My contribution</h3>
        <p>{p.contribution}</p>
        <div className="stack">
          {p.stack.map((item) => (
            <span key={item}>{item}</span>
          ))}
        </div>
        <h3>Outcome</h3>
        <p>{p.outcome}</p>
        <div className="actions">
          <a className="primary" href={`/work/${p.slug}/`}>
            Read case study <ArrowUpRight size={17} />
          </a>
          <a
            className="text-link"
            href={p.url}
            target="_blank"
            rel="noopener noreferrer"
          >
            Live site <ArrowUpRight size={17} />
          </a>
        </div>
      </div>
    </dialog>
  );
}
