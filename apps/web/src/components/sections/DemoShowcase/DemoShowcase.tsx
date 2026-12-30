import SectionHeading from "@/components/ui/SectionHeading/SectionHeading";
import { getDemos, getWhatsAppUrl } from "@/lib/content";
import DemoStage from "./DemoStage";
import styles from "./DemoShowcase.module.scss";

// Home page: our demo sites, one kind of business at a time, shown on a
// computer, a tablet and a phone. These are demos, and the text says so.
export default function DemoShowcase() {
  const content = getDemos();
  const links = content.items.map((item) => getWhatsAppUrl(item.message, `demo-${item.id}`));

  return (
    <section className={styles.demos}>
      <div className={styles.demosContent}>
        <SectionHeading eyebrow={content.eyebrow} title={content.title} subtitle={content.lead} />
        <DemoStage content={content} links={links} />
      </div>
    </section>
  );
}
