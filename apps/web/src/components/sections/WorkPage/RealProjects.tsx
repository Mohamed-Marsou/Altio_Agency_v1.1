"use client";

import { BadgeCheck, Check, ExternalLink, ImageIcon } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import Link from "@/components/ui/LocaleLink/LocaleLink";
import type { WorkPageContent } from "@/lib/content";
import styles from "./RealProjects.module.scss";

const HOLD_MS = 7000;

// Our real client work, one card at a time (the demos are listed below it). The
// projects are in work-page.json under "real": add one there and it gets its own
// tab. It moves on every 7 s, waits while the mouse is on the tab of the card
// being shown, and never moves with "reduce motion".
export default function RealProjects({ real }: { real: WorkPageContent["real"] }) {
  const [active, setActive] = useState(0);
  const hovered = useRef<number | null>(null);
  const bars = useRef<(HTMLElement | null)[]>([]);
  const count = real.items.length;
  const item = real.items[active]!;

  useEffect(() => {
    const calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    bars.current.forEach((bar, i) => bar?.style.setProperty("--p", calm && i === active ? "1" : "0"));
    if (calm || count < 2) return;
    let elapsed = 0;
    let last = performance.now();
    let frame = requestAnimationFrame(function tick(time) {
      const delta = Math.min(100, time - last);
      last = time;
      if (hovered.current !== active) {
        elapsed += delta;
        bars.current[active]?.style.setProperty("--p", String(Math.min(1, elapsed / HOLD_MS)));
        if (elapsed >= HOLD_MS) return setActive((active + 1) % count);
      }
      frame = requestAnimationFrame(tick);
    });
    return () => cancelAnimationFrame(frame);
  }, [active, count]);

  return (
    <article className={styles.realCard}>
      <div className={styles.realTabs} role="group" aria-label={real.listLabel}>
        {real.items.map((entry, i) => (
          <button
            key={entry.name}
            type="button"
            aria-pressed={i === active}
            onClick={() => setActive(i)}
            onPointerEnter={(event) => {
              if (event.pointerType === "mouse") hovered.current = i;
            }}
            onPointerLeave={() => (hovered.current = null)}
          >
            {entry.name}
            <i
              ref={(element) => {
                bars.current[i] = element;
              }}
              aria-hidden="true"
            />
          </button>
        ))}
      </div>

      <div key={item.name} className={styles.realBody}>
        <div className={styles.realText}>
          <span className={styles.realBadge}>
            <BadgeCheck size={16} aria-hidden="true" />
            {real.badge}
          </span>
          <h2>{item.title}</h2>
          <p>{item.text}</p>
          {item.features.length > 0 && (
            <ul className={styles.realFeatures}>
              {item.features.map((feature) => (
                <li key={feature}>
                  <Check size={14} aria-hidden="true" />
                  {feature}
                </li>
              ))}
            </ul>
          )}
          <dl>
            <div>
              <dt>{real.facts.client}</dt>
              <dd>{item.client}</dd>
            </div>
            <div>
              <dt>{real.facts.work}</dt>
              <dd>{item.work}</dd>
            </div>
            <div>
              <dt>{real.facts.since}</dt>
              <dd>{item.since}</dd>
            </div>
          </dl>
          <div className={styles.realActions}>
            {item.url ? (
              <a className={styles.realVisit} href={`https://${item.url}`} target="_blank" rel="noopener noreferrer">
                {real.visit}
                <ExternalLink size={16} aria-hidden="true" />
              </a>
            ) : (
              <span className={styles.realSoon}>{real.soon}</span>
            )}
            {item.slug && (
              <Link className={styles.realCase} href={`/work/${item.slug}/`}>
                {real.caseLink}
              </Link>
            )}
          </div>
        </div>

        <div className={styles.realPicture} aria-hidden="true">
          <span className={styles.realBar}>
            <i />
            <i />
            <i />
          </span>
          {item.image ? (
            // eslint-disable-next-line @next/next/no-img-element -- static export: pre-sized WebP file
            <img src={item.image} width={1440} height={1600} alt="" loading="lazy" decoding="async" />
          ) : (
            <span className={styles.realEmpty}>
              <ImageIcon size={34} />
              {real.picture}
            </span>
          )}
        </div>
      </div>
    </article>
  );
}
