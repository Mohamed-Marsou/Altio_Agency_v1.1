"use client";

import clsx from "clsx";
import { useEffect, useRef, useState, type ReactNode, type TouchEvent } from "react";
import styles from "./Hero.module.scss";

type Slide = { id: string; name: string; title: string; lead: string; cta: ReactNode; art: ReactNode };
type HeroCarouselProps = { slides: Slide[]; note: string; mark: string; dotsLabel: string };

const HOLD_MS = 7000;

// Slides are stacked in one grid cell, so the hero keeps the height of the
// tallest one and nothing jumps. It moves on every 7 s and waits only while the
// mouse is on the dot of the slide being shown. It never moves with "reduce motion".
export default function HeroCarousel({ slides, note, mark, dotsLabel }: HeroCarouselProps) {
  const [active, setActive] = useState(0);
  const elapsed = useRef(0);
  const hovered = useRef<number | null>(null);
  const swipe = useRef<[number, number] | null>(null);
  const dots = useRef<(HTMLButtonElement | null)[]>([]);

  const count = slides.length;
  const go = (next: number) => setActive((next + count) % count);

  useEffect(() => {
    elapsed.current = 0;
    const calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    dots.current.forEach((dot, i) => dot?.style.setProperty("--p", i === active && !calm ? "0" : "1"));
    if (calm) return;
    let last = performance.now();
    let frame = requestAnimationFrame(function tick(time) {
      const delta = Math.min(100, time - last);
      last = time;
      if (hovered.current !== active) {
        elapsed.current += delta;
        dots.current[active]?.style.setProperty("--p", String(Math.min(1, elapsed.current / HOLD_MS)));
        if (elapsed.current >= HOLD_MS) {
          setActive((active + 1) % count);
          return;
        }
      }
      frame = requestAnimationFrame(tick);
    });
    return () => cancelAnimationFrame(frame);
  }, [active, count]);

  const onTouchStart = (event: TouchEvent) => {
    const touch = event.touches[0];
    swipe.current = touch ? [touch.clientX, touch.clientY] : null;
  };
  const onTouchEnd = (event: TouchEvent) => {
    const start = swipe.current;
    const touch = event.changedTouches[0];
    if (!start || !touch) return;
    const dx = touch.clientX - start[0];
    const dy = touch.clientY - start[1];
    if (Math.abs(dx) < 60 || Math.abs(dx) < Math.abs(dy) * 1.5) return;
    const forward = document.documentElement.dir === "rtl" ? dx > 0 : dx < 0;
    go(active + (forward ? 1 : -1));
  };

  const [before, after] = note.split(mark);

  return (
    <section
      className={styles.heroSection}
      data-hero
      onTouchStart={onTouchStart}
      onTouchEnd={onTouchEnd}
    >
      <div className={styles.heroGrid}>
        <div className={styles.heroTextColumn}>
          <div className={styles.heroStack}>
            {slides.map((slide, i) => {
              // One h1 on the page: the first slide's headline.
              const Title = i === 0 ? "h1" : "h2";
              return (
                <div key={slide.id} className={clsx(styles.heroSlide, styles.heroSlideText)} data-active={i === active} inert={i !== active}>
                  <Title className={styles.heroTitle}>{slide.title}</Title>
                  <p className={styles.heroLeadText}>{slide.lead}</p>
                </div>
              );
            })}
          </div>

          <div className={styles.heroStack}>
            {slides.map((slide, i) => (
              <div key={slide.id} className={clsx(styles.heroSlide, styles.heroSlideButton)} data-active={i === active} inert={i !== active}>
                {slide.cta}
              </div>
            ))}
          </div>

          <p className={styles.heroSmallNote}>
            {before}
            <span className={styles.heroMark}>
              {mark}
              <svg viewBox="0 0 60 30" preserveAspectRatio="none" aria-hidden="true">
                <path d="M31 3C14 2 3 8 3 15s11 12 27 12 27-5 27-12S47 2 24 5" />
              </svg>
            </span>
            {after}
          </p>
        </div>

        <div className={clsx(styles.heroStack, styles.heroArtColumn)}>
          {slides.map((slide, i) => (
            <div key={slide.id} className={clsx(styles.heroSlide, styles.heroSlideArt)} data-active={i === active} inert={i !== active}>
              {slide.art}
            </div>
          ))}
        </div>
      </div>

      <div className={styles.heroDots} role="group" aria-label={dotsLabel}>
        {slides.map((slide, i) => (
          <button
            key={slide.id}
            ref={(el) => {
              dots.current[i] = el;
            }}
            type="button"
            aria-label={slide.name}
            aria-current={i === active}
            onClick={() => go(i)}
            onPointerEnter={(e) => {
              if (e.pointerType === "mouse") hovered.current = i;
            }}
            onPointerLeave={() => (hovered.current = null)}
          />
        ))}
      </div>
    </section>
  );
}
