"use client";

import clsx from "clsx";
import { ChevronsLeftRight, Laptop, Smartphone } from "lucide-react";
import { useCallback, useEffect, useRef, useState, type CSSProperties } from "react";
import MorphButton from "@/components/ui/MorphButton/MorphButton";
import type { ClientStoriesContent } from "@/lib/content";
import OldSite from "./OldSite";
import styles from "./ClientStories.module.scss";

type Size = "desktop" | "phone";
// What part of the new site each comparison shows: how far in (zoom), where (x, y
// as shares of the screenshot) and where the marker sits (percent of the window).
type View = { zoom: number; x: number; y: number; spot?: [number, number] };

const VIEWS: Record<Size, View[]> = {
  desktop: [
    { zoom: 1, x: 0, y: 0 },
    { zoom: 1, x: 0, y: 0.17, spot: [88, 50] },
    { zoom: 2, x: 0.5, y: 0.165, spot: [68, 66] },
    { zoom: 2, x: 0.5, y: 0, spot: [49, 19] },
  ],
  phone: [
    { zoom: 1, x: 0, y: 0 },
    { zoom: 1, x: 0, y: 0.37 },
    { zoom: 1, x: 0, y: 0.19 },
    { zoom: 1, x: 0, y: 0 },
  ],
};
const PICTURES = {
  desktop: { src: "/demos/riva-desktop.webp", width: 1200, height: 2167 },
  phone: { src: "/demos/riva-phone.webp", width: 520, height: 2933 },
};

// The old and the new website in one window, split by a line the visitor drags,
// with what changes written on each side. The buttons under it pick what is compared.
// The line is driven by a real range input, so it also works with the keyboard.
export default function BeforeAfter({ content, ctaHref }: { content: ClientStoriesContent; ctaHref: string }) {
  const text = content.compare;
  const [position, setPosition] = useState(50);
  const [size, setSize] = useState<Size>("desktop");
  const [index, setIndex] = useState(0);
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

  // Picking something else to compare shows the old one first, then draws the new one over it.
  const pick = (next: number) => {
    setIndex(next);
    move(92);
    glide(40, 1100);
  };

  const aspect = content.aspects[index]!;
  const view = VIEWS[size][index]!;
  const picture = PICTURES[size];

  const side = (title: string, items: string[], label: string, className: string | undefined) => (
    <div className={clsx(styles.side, className)}>
      <span>{label}</span>
      <h3>{title}</h3>
      <ul>
        {items.map((item) => (
          <li key={item}>{item}</li>
        ))}
      </ul>
    </div>
  );

  return (
    <div className={styles.rebuild}>
      <div className={styles.compareToolbar}>
        <div className={styles.segmented} role="group" aria-label={text.sizeLabel}>
          <button type="button" aria-pressed={size === "desktop"} onClick={() => setSize("desktop")}>
            <Laptop size={16} aria-hidden="true" />
            {text.computer}
          </button>
          <button type="button" aria-pressed={size === "phone"} onClick={() => setSize("phone")}>
            <Smartphone size={16} aria-hidden="true" />
            {text.phone}
          </button>
        </div>
      </div>

      <div className={styles.rebuildStage}>
        {side(aspect.beforeTitle, aspect.before, text.before, styles.sideBefore)}

        <div className={styles.rebuildScreen}>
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
                <img
                  src={picture.src}
                  width={picture.width}
                  height={picture.height}
                  alt={text.newAlt}
                  loading="lazy"
                  decoding="async"
                  style={{ "--zoom": view.zoom, "--x": view.x, "--y": view.y } as CSSProperties}
                />
                <span
                  className={clsx(styles.compareSpot, view.spot && styles.compareSpotIsOn)}
                  style={view.spot ? { left: `${view.spot[0]}%`, top: `${view.spot[1]}%` } : undefined}
                  aria-hidden="true"
                />
              </div>
              <div className={styles.compareBefore} role="img" aria-label={text.oldAlt}>
                <OldSite page={index} />
              </div>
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

        {side(aspect.afterTitle, aspect.after, text.after, styles.sideAfter)}
      </div>

      <div className={styles.aspects} role="group" aria-label={text.aspectsLabel}>
        {content.aspects.map((item, i) => (
          <button key={item.id} type="button" aria-pressed={i === index} onClick={() => pick(i)}>
            <strong>{item.title}</strong>
            <small>{item.text}</small>
          </button>
        ))}
      </div>

      <div className={styles.storiesCta}>
        <MorphButton href={ctaHref} label={content.rebuildCta.label} hoverLabel={content.rebuildCta.hoverLabel} fullWidth className={styles.storiesBigCta} />
      </div>
    </div>
  );
}
