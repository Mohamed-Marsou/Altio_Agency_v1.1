"use client";

import clsx from "clsx";
import { Check } from "lucide-react";
import { useEffect, useRef, useState, type CSSProperties } from "react";
import Button from "@/components/ui/Button/Button";
import type { ClientStoriesContent } from "@/lib/content";
import styles from "./ClientStories.module.scss";

type BrandFromZeroProps = { content: ClientStoriesContent; ctaHref: string; isActive: boolean };

const HOLD_MS = 4000;
const SWATCHES = [
  ["#1c1612", "#f5f0e8"],
  ["#f2b233", "#1c1612"],
  ["#ffffff", "#1c1612"],
  ["#9a5416", "#ffffff"],
] as const;

function Mark() {
  return (
    <>
      <circle className={styles.markFill} cx="32" cy="32" r="18" fill="#f2b233" />
      <path className={styles.markHalf} d="M32 14a18 18 0 000 36z" fill="#1c1612" />
      <circle className={styles.markRing} cx="32" cy="32" r="18" fill="none" stroke="#1c1612" strokeWidth="4" transform="rotate(-90 32 32)" />
    </>
  );
}

// A business that starts with nothing, built in four steps: nothing, logo,
// colours and type, website. It plays by itself while on screen (not with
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

          <div className={scene(1, styles.zeroLogoScene)}>
            <svg viewBox="0 0 64 64" role="img" aria-label={text.logoAlt}>
              <circle className={styles.markGuide} cx="32" cy="32" r="28" />
              <path className={styles.markGuide} d="M32 0v64M0 32h64" />
              <Mark />
            </svg>
            <div className={styles.zeroWord} dir="ltr" aria-hidden="true">
              {[..."halfway"].map((letter, i) => (
                <span key={i} style={{ "--i": i } as CSSProperties}>
                  {letter}
                </span>
              ))}
            </div>
          </div>

          <div className={scene(2)} dir="ltr">
            {SWATCHES.map(([background, color], i) => (
              <div key={background} className={styles.zeroSwatch} style={{ "--i": i, background, color } as CSSProperties}>
                <span dir="auto">{text.swatches[i]}</span>
                {background.toUpperCase()}
              </div>
            ))}
            <div className={styles.zeroType}>
              <b aria-hidden="true">Aa</b>
              <span dir="auto">
                {text.motto[0]}
                <br />
                {text.motto[1]}
              </span>
            </div>
            <div className={styles.zeroCup} aria-hidden="true">
              <svg viewBox="0 0 64 64">
                <Mark />
              </svg>
            </div>
            <div className={styles.zeroLid} aria-hidden="true" />
          </div>

          <div className={scene(3, styles.zeroSiteScene)} dir="ltr">
            <div className={styles.zeroDesk}>
              {/* eslint-disable-next-line @next/next/no-img-element -- static export: pre-sized WebP files */}
              <img src="/demos/halfway-desktop.webp" width={1200} height={2167} alt={text.siteAlt} loading="lazy" decoding="async" />
            </div>
            <div className={styles.zeroPhone}>
              {/* eslint-disable-next-line @next/next/no-img-element -- static export: pre-sized WebP files */}
              <img src="/demos/halfway-phone.webp" width={520} height={2933} alt={text.phoneAlt} loading="lazy" decoding="async" />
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
              <b aria-hidden="true">
                <Check size={15} />
              </b>
              <span>
                <strong>{item.title}</strong>
                <small>{item.text}</small>
              </span>
            </li>
          ))}
        </ul>
        <div className={styles.storiesCta}>
          <Button href={ctaHref}>{content.startCta.label}</Button>
        </div>
      </div>
    </>
  );
}
