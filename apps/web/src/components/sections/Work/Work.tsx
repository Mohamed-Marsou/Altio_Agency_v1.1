import Link from "@/components/ui/LocaleLink/LocaleLink";
import { ArrowRight, ExternalLink } from "lucide-react";
import { getProject, getWork, getWorkPage } from "@/lib/content";
import Button from "@/components/ui/Button/Button";
import SectionHeading from "@/components/ui/SectionHeading/SectionHeading";
import WorkCover from "./WorkCover";
import styles from "./Work.module.scss";

// Section 6 of the Home page: "Selected work". One card per live project plus the
// "your project" card, two per row. The card links to the case study; the address
// under it opens the live site. Server component (the cover is the client part).
export default function Work() {
  const work = getWork();
  const { visit } = getWorkPage().labels;

  return (
    <section className={styles.workSection}>
      <div className={styles.workContent}>
        <div className={styles.workHeader}>
          <SectionHeading eyebrow={work.eyebrow} title={work.title} />
          <Button href={work.linkHref} variant="secondary">
            {work.linkLabel}
          </Button>
        </div>

        <ul className={styles.workList}>
          {work.items.map((item) => {
            const project = getProject(item.id);
            const shots = project?.shots ?? [];

            return (
              <li key={item.id} className={styles.workItem} data-vibe={project?.vibe} data-project={project?.slug}>
                <Link href={item.href} className={styles.workCard}>
                  <span className={styles.workCardPreview}>
                    {project && shots.length > 0 ? (
                      <WorkCover id={project.slug} url={project.url || project.slug} shots={shots} />
                    ) : (
                      <span className={styles.workCardPlaceholder}>
                        <ArrowRight size={28} aria-hidden="true" />
                      </span>
                    )}

                    {/* Hover: a blue outline draws itself around the preview like a
                        progress bar. pathLength={1} makes "1" = the whole outline. */}
                    <svg className={styles.workCardOutline} aria-hidden="true">
                      <rect className={styles.workCardOutlinePath} pathLength={1} />
                    </svg>
                  </span>

                  <span className={styles.workCardTag}>{item.tag}</span>
                  <h3 className={styles.workCardTitle}>{item.title}</h3>
                  <p className={styles.workCardMeta}>{item.meta}</p>
                </Link>

                {project?.url && (
                  <a className={styles.workCardVisit} href={`https://${project.url}`} target="_blank" rel="noopener noreferrer">
                    {visit} <bdi dir="ltr">{project.url}</bdi>
                    <ExternalLink size={13} aria-hidden="true" />
                  </a>
                )}
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}
