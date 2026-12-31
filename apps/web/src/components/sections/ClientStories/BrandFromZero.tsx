"use client";

import clsx from "clsx";
import { Check } from "lucide-react";
import { useEffect, useRef, useState, type CSSProperties } from "react";
import MorphButton from "@/components/ui/MorphButton/MorphButton";
import type { ClientStoriesContent } from "@/lib/content";
import styles from "./ClientStories.module.scss";

type BrandFromZeroProps = { content: ClientStoriesContent; ctaHref: string; isActive: boolean };

const HOLD_MS = 4000;
const order = (i: number) => ({ "--i": i }) as CSSProperties;

// The coffee shop, from no website to a finished one, in four steps: nothing,
// menu, website, management. It plays by itself while on screen (not with
// "reduce motion"), pauses under the mouse, and each step can be picked.
export default function BrandFromZero({ content, ctaHref, isActive }: BrandFromZeroProps) {
  const text = content.zero;
  const [step, setStep] = useState(0);
  const [wasActive, setWasActive] = useState(isActive);
  const box = useRef<HTMLDivElement | null>(null);
  const bars = useRef<(HTMLElement | null)[]>([]);
  const elapsed = useRef(0);
  const visible = useRef(false);
  const hover = useRef(false);

  // Each time the story is opened again it starts from the beginning.
  if (wasActive !== isActive) {
    setWasActive(isActive);
    if (isActive) setStep(0);
  }

  useEffect(() => {
    const element = box.current;
    if (!element) return;
    const observer = new IntersectionObserver(([entry]) => (visible.current = Boolean(entry?.isIntersecting)), { threshold: 0.4 });
    observer.observe(element);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    elapsed.current = 0;
    const calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    bars.current.forEach((bar, i) => bar?.style.setProperty("--p", i < step || (calm && i === step) ? "1" : "0"));
    if (calm || !isActive) return;
    const hold = step === text.steps.length - 1 ? HOLD_MS * 1.8 : HOLD_MS;
    let last = performance.now();
    let frame = requestAnimationFrame(function tick(time) {
      const delta = Math.min(100, time - last);
      last = time;
      if (visible.current && !hover.current) {
        elapsed.current += delta;
        bars.current[step]?.style.setProperty("--p", String(Math.min(1, elapsed.current / hold)));
        if (elapsed.current >= hold) {
          setStep((step + 1) % text.steps.length);
          return;
        }
      }
      frame = requestAnimationFrame(tick);
    });
    return () => cancelAnimationFrame(frame);
  }, [step, isActive, text.steps.length]);

  const scene = (index: number, className?: string) => clsx(styles.zeroScene, className, step === index && styles.zeroSceneIsOn);

  return (
    <>
      <div className={styles.storiesCanvas}>
        <div
          ref={box}
          className={styles.zero}
          onMouseEnter={() => (hover.current = true)}
          onMouseLeave={() => (hover.current = false)}
        >
          <div className={scene(0, styles.zeroEmptyScene)}>
            <h4>{text.startTitle}</h4>
            <div className={styles.zeroEmpties}>
              {text.empties.map((label) => (
                <span key={label}>{label}</span>
              ))}
            </div>
            <p>{text.startText}</p>
          </div>

          <div className={scene(1, styles.zeroMenuScene)}>
            <div className={styles.zeroMenu}>
              <h4>{text.menuTitle}</h4>
              {text.menu.map((item, i) => (
                <div key={item.name} style={order(i)}>
                  <span>{item.name}</span>
                  <b dir="ltr">{item.price}</b>
                </div>
              ))}
            </div>
          </div>

          <div className={scene(2, styles.zeroSiteScene)} dir="ltr">
            <div className={styles.zeroDesk}>
              {/* eslint-disable-next-line @next/next/no-img-element -- static export: pre-sized WebP files */}
              <img src="/stories/jannat-desktop.webp" width={1200} height={2167} alt={text.siteAlt} loading="lazy" decoding="async" />
            </div>
            <div className={styles.zeroPhone}>
              {/* eslint-disable-next-line @next/next/no-img-element -- static export: pre-sized WebP files */}
              <img src="/stories/jannat-phone.webp" width={520} height={2933} alt={text.phoneAlt} loading="lazy" decoding="async" />
            </div>
          </div>

          {/* The real back office, as it looks. */}
          <div className={scene(3, styles.zeroAdminScene)} dir="ltr">
            <span className={styles.zeroAdminBadge}>{text.manageTitle}</span>
            <div className={styles.zeroAdmin}>
              {/* eslint-disable-next-line @next/next/no-img-element -- static export: pre-sized WebP file */}
              <img src="/stories/jannat-admin.webp" width={1200} height={750} alt={text.adminAlt} loading="lazy" decoding="async" />
            </div>
          </div>
        </div>

        <div className={styles.zeroSteps}>
          {text.steps.map((label, i) => (
            <button key={label} type="button" aria-current={i === step ? "step" : undefined} onClick={() => setStep(i)}>
              <i
                ref={(el) => {
                  bars.current[i] = el;
                }}
                aria-hidden="true"
              />
              {label}
            </button>
          ))}
        </div>
      </div>

      <div className={styles.storiesPanel}>
        <h3>{content.deliveredTitle}</h3>
        <ul className={styles.delivered}>
          {content.delivered.map((item, i) => (
            <li key={item.title} className={clsx(i <= step && styles.deliveredIsDone)}>
              <button type="button" aria-current={i === step ? "step" : undefined} onClick={() => setStep(i)}>
                <b aria-hidden="true">
                  <Check size={15} />
                </b>
                <span>
                  <strong>{item.title}</strong>
                  <small>{item.text}</small>
                </span>
              </button>
            </li>
          ))}
        </ul>
        <div className={styles.storiesCta}>
          <MorphButton href={ctaHref} label={content.startCta.label} hoverLabel={content.startCta.hoverLabel} fullWidth className={styles.storiesBigCta} />
        </div>
      </div>
    </>
  );
}
