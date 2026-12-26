import type { Project, WorkPageContent } from "@/lib/content";
import ProjectArt from "./ProjectArt";

type ProjectPreviewProps = {
  project: Project;
  labels: WorkPageContent["labels"];
};

// The picture of a project on a card (Home, Work grid, "next project"): the
// browser window with the real screenshots, labelled by the project's status.
export default function ProjectPreview({ project, labels }: ProjectPreviewProps) {
  const isSoon = project.status === "soon";

  return (
    <ProjectArt
      kind={project.art}
      image={project.coverImage}
      shots={project.shots}
      url={project.url}
      isLive={project.status === "live"}
      liveLabel={labels.live}
      privateLabel={isSoon ? labels.soon : labels.privateBuild}
      privatePreviewLabel={isSoon ? labels.soon : labels.privatePreview}
    />
  );
}
