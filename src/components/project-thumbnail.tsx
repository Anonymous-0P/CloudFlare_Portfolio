import { ArrowUpRight, Plus } from "lucide-react";
import { ProjectUniverseData } from "@/lib/project-data";
import { ProjectVisual } from "./project-visual";
export function ProjectThumbnail({
  project,
  onOpen,
}: {
  project: ProjectUniverseData;
  onOpen: () => void;
}) {
  return (
    <div className="project-thumbnail" key={project.slug}>
      <ProjectVisual project={project} />
      <button
        className="open-preview"
        aria-haspopup="dialog"
        aria-label={`Preview ${project.name}`}
        onClick={onOpen}
      >
        <span>
          Project details <Plus size={18} />
        </span>
      </button>
    </div>
  );
}
export function CaseLink({ project }: { project: ProjectUniverseData }) {
  return (
    <a
      className="case-link text-link"
      href={`/work/${project.slug}/`}
      aria-label={`Read ${project.name} case study`}
    >
      Case study <ArrowUpRight size={18} />
    </a>
  );
}
