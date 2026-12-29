import type { ProjectUniverseData } from "@/lib/project-data";
export function ProjectVisual({
  project: p,
  priority = false,
}: {
  project: ProjectUniverseData;
  priority?: boolean;
}) {
  const captured = p.slug === "merlin-hydraulics";
  return (
    <figure className={`project-visual ${p.slug}`}>
      <div className="art-mask">
        <picture>
          {priority && !captured && (
            <source
              media="(min-width: 800px)"
              srcSet={`/studies/${p.slug}-wide.svg`}
            />
          )}
          <img
            width={1200}
            height={captured ? 833 : 800}
            loading={priority ? "eager" : "lazy"}
            src={
              captured ? "/merlin-hydraulics.webp" : `/studies/${p.slug}.svg`
            }
            alt={p.visual}
          />
        </picture>
      </div>
      <figcaption className="eyebrow">
        {captured ? "Website capture · Oct 2026" : "Concept illustration"}
      </figcaption>
    </figure>
  );
}
