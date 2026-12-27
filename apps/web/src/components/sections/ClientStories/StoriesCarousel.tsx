"use client";

import clsx from "clsx";
import { useEffect, useRef, useState, type KeyboardEvent, type TouchEvent } from "react";
import type { ClientStoriesContent } from "@/lib/content";
import BeforeAfter from "./BeforeAfter";
import BrandFromZero from "./BrandFromZero";
import styles from "./ClientStories.module.scss";

type StoriesCarouselProps = { content: ClientStoriesContent; rebuildHref: string; startHref: string };

// Two tabs over a sliding track. The track takes the height of the slide shown,
// and the hidden slide is inert so keyboard and screen readers skip it.
export default function StoriesCarousel({ content, rebuildHref, startHref }: StoriesCarouselProps) {
  const [slide, setSlide] = useState(0);
  const [height, setHeight] = useState<number | undefined>(undefined);
  const slides = useRef<(HTMLDivElement | null)[]>([]);
  const tabs = useRef<(HTMLButtonElement | null)[]>([]);
  const swipe = useRef<[number, number] | null>(null);

  useEffect(() => {
    const current = slides.current[slide];
    if (!current) return;
    const observer = new ResizeObserver(() => setHeight(current.offsetHeight));
    observer.observe(current);
    return () => observer.disconnect();
  }, [slide]);

  const count = content.tabs.length;
  const go = (next: number) => setSlide((next + count) % count);

  const onTabKey = (event: KeyboardEvent) => {
    if (event.key !== "ArrowRight" && event.key !== "ArrowLeft") return;
    event.preventDefault();
    const next = (slide + 1) % count;
    go(next);
    tabs.current[next]?.focus();
  };

  // Swipe between stories on touch screens, except on the comparison (it has its own drag).
  const onTouchStart = (event: TouchEvent) => {
    const inPicture = (event.target as Element).closest("[data-compare]");
    const touch = event.touches[0];
    swipe.current = inPicture || !touch ? null : [touch.clientX, touch.clientY];
  };
  const onTouchEnd = (event: TouchEvent) => {
    const start = swipe.current;
    const touch = event.changedTouches[0];
    if (!start || !touch) return;
    const dx = touch.clientX - start[0];
    const dy = touch.clientY - start[1];
    if (Math.abs(dx) < 60 || Math.abs(dx) < Math.abs(dy) * 1.5) return;
    const forward = document.documentElement.dir === "rtl" ? dx > 0 : dx < 0;
    go(slide + (forward ? 1 : -1));
  };

  return (
    <>
      <div className={styles.storiesTabs} role="tablist" aria-label={content.tabsLabel}>
        {content.tabs.map((tab, i) => (
          <button
            key={tab.title}
            ref={(el) => {
              tabs.current[i] = el;
            }}
            type="button"
            role="tab"
            id={`story-tab-${i}`}
            aria-controls={`story-${i}`}
            aria-selected={i === slide}
            tabIndex={i === slide ? 0 : -1}
            className={styles.storiesTab}
            onClick={() => go(i)}
            onKeyDown={onTabKey}
          >
            <b aria-hidden="true">{`0${i + 1}`}</b>
            <span>
              <strong>{tab.title}</strong>
              <small>{tab.text}</small>
            </span>
          </button>
        ))}
      </div>

      <div className={styles.storiesViewport} onTouchStart={onTouchStart} onTouchEnd={onTouchEnd}>
        <div className={styles.storiesTrack} style={{ transform: `translateX(${-slide * 100}%)`, height }}>
          {[0, 1].map((i) => (
            <div
              key={i}
              ref={(el) => {
                slides.current[i] = el;
              }}
              className={clsx(styles.storiesSlide, i !== slide && styles.storiesSlideIsHidden)}
              role="tabpanel"
              id={`story-${i}`}
              aria-labelledby={`story-tab-${i}`}
              inert={i !== slide}
            >
              {i === 0 ? (
                <BeforeAfter content={content} ctaHref={rebuildHref} />
              ) : (
                <BrandFromZero content={content} ctaHref={startHref} isActive={slide === 1} />
              )}
            </div>
          ))}
        </div>
      </div>
    </>
  );
}
