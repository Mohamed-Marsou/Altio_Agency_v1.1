import SectionHeading from "@/components/ui/SectionHeading/SectionHeading";
import { getClientStories, getWhatsAppUrl } from "@/lib/content";
import StoriesCarousel from "./StoriesCarousel";
import styles from "./ClientStories.module.scss";

// Home page: two client stories in a small carousel. An outdated website rebuilt
// (before / after) and a coffee shop taken online from nothing. The texts are in
// client-stories.json. No counts anywhere, on purpose.
export default function ClientStories() {
  const content = getClientStories();

  return (
    <section className={styles.stories}>
      <div className={styles.storiesContent}>
        <SectionHeading eyebrow={content.eyebrow} title={content.title} subtitle={content.lead} />
        <StoriesCarousel
          content={content}
          rebuildHref={getWhatsAppUrl(content.rebuildCta.message, "stories-rebuild")}
          startHref={getWhatsAppUrl(content.startCta.message, "stories-new-website")}
        />
      </div>
    </section>
  );
}
