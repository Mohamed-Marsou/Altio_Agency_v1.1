"use client";

import { useMemo, useState } from "react";
import Button from "@/components/ui/Button/Button";
import type { Project, WorkPageContent } from "@/lib/content";
import ProjectCard from "./ProjectCard";
import RealProjects from "./RealProjects";
import styles from "./ProjectsBrowser.module.scss";

type ProjectsBrowserProps = {
  projects: Project[];
  content: WorkPageContent;
  nextHref: string;
};

type TypeFilter = "all" | "websites" | "stores" | "apps" | "managed";

// Our real client work, then the demos with their filters: the kind of site
// (All, Websites, Stores, Apps, Managed) and a "live only" switch. Client
// component because these change what is shown. They only touch the demos.
// Before JavaScript runs everything is visible (the filters simply do nothing).
export default function ProjectsBrowser({ projects, content, nextHref }: ProjectsBrowserProps) {
  const [type, setType] = useState<TypeFilter>("all");
  const [liveOnly, setLiveOnly] = useState(false);
  const { filters, labels } = content;

  const typeChips: { key: TypeFilter; label: string }[] = [
    { key: "all", label: filters.all },
    { key: "websites", label: filters.websites },
    { key: "stores", label: filters.stores },
    { key: "apps", label: filters.apps },
    { key: "managed", label: filters.managed },
  ];
  // Only offer filters that lead somewhere.
  const shownTypes = typeChips.filter((chip) => chip.key === "all" || projects.some((p) => p.category === chip.key));
  const canNarrow = projects.some((p) => p.status !== "live");

  // Real client work has its own card above, so it is not repeated as a demo.
  const demos = useMemo(() => projects.filter((p) => !content.real.items.some((item) => item.slug === p.slug)), [projects, content]);
  const visible = useMemo(
    () =>
      demos.filter(
        (project) =>
          (type === "all" || project.category === type) && (!liveOnly || project.status === "live"),
      ),
    [demos, type, liveOnly],
  );

  return (
    <>
      <RealProjects real={content.real} />

      <header className={styles.projectsBrowserIntro}>
        <h2 className={styles.projectsBrowserHeading}>{content.allProjects}</h2>
        <p>{content.demosLead}</p>
      </header>

      <div className={styles.projectsBrowserBar}>
        <div className={styles.projectsBrowserTabs} role="group" aria-label={filters.typeLabel}>
          {shownTypes.map((chip) => (
            <button key={chip.key} type="button" aria-pressed={type === chip.key} onClick={() => setType(chip.key)}>
              {chip.label}
            </button>
          ))}
        </div>

        {canNarrow && (
          <button type="button" role="switch" aria-checked={liveOnly} className={styles.projectsBrowserSwitch} onClick={() => setLiveOnly(!liveOnly)}>
            {filters.liveOnly}
            <i aria-hidden="true" />
          </button>
        )}
      </div>

      {visible.length === 0 ? (
        <p className={styles.projectsBrowserEmpty}>{content.noResults}</p>
      ) : (
        <ul className={styles.projectsBrowserGrid}>
          {visible.map((project) => (
            <li key={project.slug}>
              <ProjectCard project={project} labels={labels} />
            </li>
          ))}
          <li className={styles.projectsBrowserNext}>
            <h3>{content.next.title}</h3>
            <p>{content.next.text}</p>
            <Button href={nextHref} variant="secondary">
              {content.next.cta}
            </Button>
          </li>
        </ul>
      )}

    </>
  );
}
