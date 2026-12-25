"use client";

import clsx from "clsx";
import { useEffect, useRef, useState } from "react";
import type { ProjectShot } from "@/lib/content";
import CoverScene from "./CoverScenes";
import styles from "./WorkCover.module.scss";

type WorkCoverProps = { id: string; url: string; shots: ProjectShot[] };

const COVER_ANIMATION_MS = 2000;
const HOLD_MS = 3000; // after the cover animation, and on the first screenshot
const SLIDE_MS = 2000; // every screenshot after the first

// The picture of a project on the Home page. At rest: the project's own drawing.
// While the card is hovered or focused: the drawing animates, 3 s later the first
// screenshot appears (3 s), then the others (2 s each), looping from the second.
// Leaving the card goes back to the drawing. Touch screens have no hover, so
// there the card plays while it is on screen.
export default function WorkCover({ id, url, shots }: WorkCoverProps) {
  const ref = useRef<HTMLSpanElement>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [wasPlayed, setWasPlayed] = useState(false);
  const [active, setActive] = useState(-1); // -1 = the drawing

  useEffect(() => {
    const card = ref.current?.closest("li");
    if (!card) return;
    const start = () => {
      setWasPlayed(true);
      setIsPlaying(true);
    };
    const stop = () => {
      setIsPlaying(false);
      setActive(-1);
    };

    if (window.matchMedia("(hover: none)").matches) {
      const observer = new IntersectionObserver(([entry]) => (entry?.isIntersecting ? start() : stop()), { threshold: 0.6 });
      observer.observe(card);
      return () => observer.disconnect();
    }

    card.addEventListener("pointerenter", start);
    card.addEventListener("pointerleave", stop);
    card.addEventListener("focusin", start);
    card.addEventListener("focusout", stop);
    return () => {
      card.removeEventListener("pointerenter", start);
      card.removeEventListener("pointerleave", stop);
      card.removeEventListener("focusin", start);
      card.removeEventListener("focusout", stop);
    };
  }, []);

  useEffect(() => {
    if (!isPlaying) return;
    const delay = active === -1 ? COVER_ANIMATION_MS + HOLD_MS : active === 0 ? HOLD_MS : SLIDE_MS;
    const next = active + 1 < shots.length ? active + 1 : Math.min(1, shots.length - 1);
    const timer = window.setTimeout(() => setActive(next), delay);
    return () => window.clearTimeout(timer);
  }, [isPlaying, active, shots.length]);

  return (
    <span ref={ref} className={clsx(styles.workCover, isPlaying && "is-playing")}>
      <span className={styles.workCoverWindow}>
        <span className={styles.workCoverBar}>
          <i />
          <i />
          <i />
          <b dir="ltr">{url}</b>
        </span>
        <span className={styles.workCoverScreen}>
          <span className={styles.workCoverScene} aria-hidden="true">
            {/* The key restarts the drawing's animations on every new hover. */}
            <CoverScene key={String(isPlaying)} id={id} />
          </span>
          {/* Screenshots are only downloaded once a visitor shows interest. */}
          {wasPlayed &&
            shots.map((shot, index) => (
              // eslint-disable-next-line @next/next/no-img-element -- static export: pre-sized WebP files
              <img
                key={shot.src}
                src={(shot.wide ?? shot).src}
                srcSet={(shot.wide ?? shot).srcSet}
                sizes="(min-width: 640px) 45vw, 90vw"
                width={(shot.wide ?? shot).width}
                height={(shot.wide ?? shot).height}
                alt={index === active ? shot.alt : ""}
                decoding="async"
                className={clsx(styles.workCoverShot, index === active && styles.workCoverShotIsActive)}
              />
            ))}
        </span>
      </span>
    </span>
  );
}
