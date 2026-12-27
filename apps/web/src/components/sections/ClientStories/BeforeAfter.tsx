"use client";

import clsx from "clsx";
import { ChevronsLeftRight, Laptop, Smartphone } from "lucide-react";
import { useCallback, useEffect, useRef, useState, type CSSProperties } from "react";
import Button from "@/components/ui/Button/Button";
import type { ClientStoriesContent } from "@/lib/content";
import OldSite from "./OldSite";
import styles from "./ClientStories.module.scss";

type Size = "desktop" | "phone";

// Where each point of the list sits on the desktop picture, in percent.
// The last one has no spot: it switches to the phone view instead.
const SPOTS: ([number, number] | null)[] = [[24, 30], [50, 90], [71, 68], [80, 5], null];
const PICTURES = {
  desktop: { src: "/demos/riva-desktop.webp", width: 1200, height: 2167 },
  phone: { src: "/demos/riva-phone.webp", width: 520, height: 2933 },
};

// The old and the new website in one window, split by a line the visitor drags.
// The line is driven by a real range input, so it also works with the keyboard.
export default function BeforeAfter({ content, ctaHref }: { content: ClientStoriesContent; ctaHref: string }) {
  const text = content.compare;
  const [position, setPosition] = useState(50);
  const [size, setSize] = useState<Size>("desktop");
  const [change, setChange] = useState(0);
  const box = useRef<HTMLDivElement | null>(null);
  const body = useRef<HTMLDivElement | null>(null);
  const frame = useRef(0);
  const current = useRef(50);

  const move = useCallback((value: number) => {
    current.current = value;
    setPosition(value);
  }, []);

  const glide = useCallback(
    (to: number, ms = 700) => {
      cancelAnimationFrame(frame.current);
      if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return move(to);
      const from = current.current;
      const start = performance.now();
      const tick = (time: number) => {
        const k = Math.min(1, (time - start) / ms);
        move(from + (to - from) * (1 - Math.pow(1 - k, 3)));
        if (k < 1) frame.current = requestAnimationFrame(tick);
      };
      frame.current = requestAnimationFrame(tick);
    },
    [move],
  );

  // The first time it is seen, the line sweeps once to show that it moves.
  useEffect(() => {
    const element = box.current;
    if (!element) return;
    const timers: number[] = [];
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry?.isIntersecting) return;
        observer.disconnect();
        glide(88, 900);
        timers.push(window.setTimeout(() => glide(12, 1500), 1000), window.setTimeout(() => glide(50, 900), 2700));
      },
      { threshold: 0.55 },
    );
    observer.observe(element);
    const stop = () => {
      timers.forEach(window.clearTimeout);
      cancelAnimationFrame(frame.current);
    };
    element.addEventListener("pointerdown", stop);
    element.addEventListener("keydown", stop);
    return () => {
      observer.disconnect();
      stop();
      element.removeEventListener("pointerdown", stop);
      element.removeEventListener("keydown", stop);
    };
  }, [glide]);

  // The old site has a fixed desktop layout, scaled as a whole: exactly how it looks on a phone.
  useEffect(() => {
    const element = body.current;
    if (!element) return;
    const observer = new ResizeObserver(() => {
      const scale = size === "phone" ? element.clientWidth / 800 : Math.max(element.clientWidth / 800, element.clientHeight / 620);
      element.style.setProperty("--k", String(scale));
    });
    observer.observe(element);
    return () => observer.disconnect();
  }, [size]);

  const changeSize = (next: Size) => {
    setSize(next);
    glide(50, 500);
  };

  const pick = (index: number) => {
    const spot = SPOTS[index];
    setChange(index);
    setSize(spot ? "desktop" : "phone");
    // Pull the line just past the spot so the change is visible.
    glide(spot ? Math.max(0, spot[0] - 14) : 50);
  };

  const spot = SPOTS[change];
  const picture = PICTURES[size];

  return (
    <>
      <div className={styles.storiesCanvas}>
        <div className={styles.compareToolbar}>
          <div className={styles.segmented} role="group" aria-label={text.showLabel}>
            {(
              [
                [100, text.before],
                [50, text.compare],
                [0, text.after],
              ] as const
            ).map(([value, label]) => (
              <button key={value} type="button" aria-pressed={Math.abs(position - value) < 1} onClick={() => glide(value)}>
                {label}
              </button>
            ))}
          </div>
          <div className={styles.segmented} role="group" aria-label={text.sizeLabel}>
            <button type="button" aria-pressed={size === "desktop"} onClick={() => changeSize("desktop")}>
              <Laptop size={16} aria-hidden="true" />
              {text.computer}
            </button>
            <button type="button" aria-pressed={size === "phone"} onClick={() => changeSize("phone")}>
              <Smartphone size={16} aria-hidden="true" />
              {text.phone}
            </button>
          </div>
        </div>

        <div
          ref={box}
          data-compare
          dir="ltr"
          className={clsx(styles.compare, size === "phone" && styles.compareIsPhone)}
          style={{ "--pos": position } as CSSProperties}
        >
          <div className={styles.compareBar} aria-hidden="true">
            <i />
            <i />
            <i />
            <span>your-business.ma</span>
          </div>
          <div ref={body} className={styles.compareBody}>
            <div className={styles.compareAfter}>
              {/* eslint-disable-next-line @next/next/no-img-element -- static export: pre-sized WebP files */}
              <img src={picture.src} width={picture.width} height={picture.height} alt={text.newAlt} loading="lazy" decoding="async" />
              <span
                className={clsx(styles.compareSpot, spot && size === "desktop" && styles.compareSpotIsOn)}
                style={spot ? { left: `${spot[0]}%`, top: `${spot[1]}%` } : undefined}
                aria-hidden="true"
              />
            </div>
            <div className={styles.compareBefore} role="img" aria-label={text.oldAlt}>
              <OldSite />
              {size === "phone" && <p dir="auto">{text.phoneNote}</p>}
            </div>
            <span className={clsx(styles.compareTag, styles.compareTagBefore)}>{text.before}</span>
            <span className={clsx(styles.compareTag, styles.compareTagAfter)}>{text.after}</span>
          </div>
          <input
            type="range"
            min={0}
            max={100}
            value={Math.round(position)}
            aria-label={text.dragLabel}
            onChange={(event) => move(Number(event.target.value))}
          />
          <div className={styles.compareLine} aria-hidden="true">
            <span>
              <ChevronsLeftRight size={20} />
            </span>
          </div>
        </div>
      </div>

      <div className={styles.storiesPanel}>
        <h3>{content.changesTitle}</h3>
        <div className={styles.changes}>
          {content.changes.map((item, i) => (
            <button key={item.title} type="button" className={styles.change} aria-pressed={i === change} onClick={() => pick(i)}>
              <b aria-hidden="true">{i + 1}</b>
              <span>
                <strong>{item.title}</strong>
                <small>{item.text}</small>
              </span>
            </button>
          ))}
        </div>
        <div className={styles.storiesCta}>
          <Button href={ctaHref}>{content.rebuildCta.label}</Button>
        </div>
      </div>
    </>
  );
}
