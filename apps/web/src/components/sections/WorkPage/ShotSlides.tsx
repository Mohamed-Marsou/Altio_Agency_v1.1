"use client";

import clsx from "clsx";
import { useEffect, useState } from "react";
import type { ProjectShot } from "@/lib/content";
import styles from "./ProjectArt.module.scss";

type ShotSlidesProps = {
  shots: ProjectShot[];
  /** Hero version: asks the browser for the bigger file. */
  isLarge?: boolean;
};

const SLIDE_MS = 3800;

// The screen inside the browser window of a project: its real screenshots take
// turns. Each one fades in while it slowly "scrolls" down the page (a CSS
// transition on object-position), then the next one takes over. The first
// screenshot is in the server HTML, so the page is complete before any script runs.
// With "reduce motion" it simply stays on the first screen.
export default function ShotSlides({ shots, isLarge = false }: ShotSlidesProps) {
  const [active, setActive] = useState(0);

  useEffect(() => {
    if (shots.length < 2) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const timer = window.setInterval(() => setActive((index) => (index + 1) % shots.length), SLIDE_MS);
    return () => window.clearInterval(timer);
  }, [shots.length]);

  return (
    <div className={styles.projectArtScreen}>
      {shots.map((shot, index) => (
        // eslint-disable-next-line @next/next/no-img-element -- static export: pre-sized WebP files
        <img
          key={shot.src}
          src={(shot.wide ?? shot).src}
          srcSet={(shot.wide ?? shot).srcSet}
          sizes={isLarge ? "(min-width: 1024px) 560px, 90vw" : "(min-width: 1024px) 380px, 90vw"}
          width={(shot.wide ?? shot).width}
          height={(shot.wide ?? shot).height}
          alt=""
          loading={index === 0 && isLarge ? "eager" : "lazy"}
          decoding="async"
          className={clsx(styles.projectArtShot, shot.wide && styles.projectArtShotIsWide, index === active && styles.projectArtShotIsActive)}
        />
      ))}
      {shots.length > 1 && (
        <span className={styles.projectArtPips}>
          {shots.map((shot, index) => (
            <i key={shot.src} className={index === active ? styles.projectArtPipIsActive : undefined} />
          ))}
        </span>
      )}
    </div>
  );
}
