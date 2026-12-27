import SectionHeading from "@/components/ui/SectionHeading/SectionHeading";
import { getClientStories, getWhatsAppUrl } from "@/lib/content";
import StoriesCarousel from "./StoriesCarousel";
import styles from "./ClientStories.module.scss";

// Home page: two starting points, side by side in a small carousel. A dated
// website rebuilt (before / after) and a business taken online from zero.
// The pictures come from our demo projects, and the section says so. Replace the
// pictures and texts (client-stories.json) once real client work can be shown.
export default function ClientStories() {
  const content = getClientStories();

  return (
    <section className={styles.stories}>
      <div className={styles.storiesContent}>
        <div className={styles.storiesHead}>
          <SectionHeading eyebrow={content.eyebrow} title={content.title} subtitle={content.lead} />
          <span className={styles.storiesBadge}>
            <i aria-hidden="true" />
            {content.badge}
          </span>
        </div>
        <StoriesCarousel
          content={content}
          rebuildHref={getWhatsAppUrl(content.rebuildCta.message)}
          startHref={getWhatsAppUrl(content.startCta.message)}
        />
      </div>
    </section>
  );
}
