"use client";

import clsx from "clsx";
import { useEffect, useRef, useState } from "react";
import type { ProjectShot } from "@/lib/content";
import styles from "./WorkCover.module.scss";

type WorkCoverProps = { url: string; shot: ProjectShot };

const COVER_MS = 3000;

// The picture of a project on the Home page: first the animated drawn cover
// (a browser window whose page builds itself, tinted by data-vibe), then, 3 s
// after the card scrolls into view, the main screenshot of the live site.
// With "reduce motion" the screenshot is shown straight away.
export default function WorkCover({ url, shot }: WorkCoverProps) {
  const ref = useRef<HTMLSpanElement>(null);
  const [isShot, setIsShot] = useState(false);

  useEffect(() => {
    const node = ref.current;
    if (!node) return;
    const delay = window.matchMedia("(prefers-reduced-motion: reduce)").matches ? 0 : COVER_MS;
    let timer: number | undefined;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry?.isIntersecting) return;
        observer.disconnect();
        timer = window.setTimeout(() => setIsShot(true), delay);
      },
      { threshold: 0.4 },
    );
    observer.observe(node);
    return () => {
      observer.disconnect();
      window.clearTimeout(timer);
    };
  }, []);

  return (
    <span ref={ref} className={clsx(styles.workCover, isShot && styles.workCoverIsShot)}>
      <span className={styles.workCoverWindow}>
        <span className={styles.workCoverBar}>
          <i />
          <i />
          <i />
          <b dir="ltr">{url}</b>
        </span>
        <span className={styles.workCoverScreen}>
          <span className={styles.workCoverDraw} aria-hidden="true">
            <i />
            <i />
            <span>
              <b />
              <b />
              <b />
            </span>
            <em />
          </span>
          {/* eslint-disable-next-line @next/next/no-img-element -- static export: pre-sized WebP files */}
          <img
            src={shot.src}
            srcSet={shot.srcSet}
            sizes="(min-width: 640px) 45vw, 90vw"
            width={shot.width}
            height={shot.height}
            alt={shot.alt}
            loading="lazy"
            decoding="async"
            className={styles.workCoverShot}
          />
        </span>
      </span>
    </span>
  );
}
