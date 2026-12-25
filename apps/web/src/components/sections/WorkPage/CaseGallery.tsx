"use client";

import clsx from "clsx";
import { ChevronDown, ChevronLeft, ChevronRight, ExternalLink, Maximize2, X, ZoomIn, ZoomOut } from "lucide-react";
import { useCallback, useEffect, useRef, useState, type CSSProperties, type MouseEvent, type PointerEvent } from "react";
import type { Project, WorkPageContent } from "@/lib/content";
import styles from "./CaseGallery.module.scss";

type CaseGalleryProps = {
  project: Project;
  text: WorkPageContent["case"]["gallery"];
};

const PREVIEW_COUNT = 3;
const ZOOMS = [1, 1.5, 2, 3] as const;
const CLOSE_MS = 250; // matches .viewerIsClosing
const fill = (template: string, values: Record<string, string | number>) =>
  template.replace(/\{\{(\w+)\}\}/g, (match, key: string) => (key in values ? String(values[key]) : match));

// "The screens" chapter of a project page:
//  - three real screenshots in little browser windows, and a button that unrolls the rest;
//  - a visit button when the project is live;
//  - every screen opens in a full-screen viewer (native <dialog>: focus stays inside, Esc closes)
//    where the page can be zoomed (buttons, keys, or a click on the spot to enlarge:
//    100% > 200% > 300% > back), dragged and scrolled, and flipped through with arrows
//    or the filmstrip. A click on the dark area around the picture closes it.
export default function CaseGallery({ project, text }: CaseGalleryProps) {
  const { shots } = project;
  const isLive = project.status === "live" && Boolean(project.url);
  const [expanded, setExpanded] = useState(false);
  const [current, setCurrent] = useState<number | null>(null);
  const [zoom, setZoom] = useState<number>(1);
  const [isClosing, setIsClosing] = useState(false);
  const closeTimer = useRef<number | undefined>(undefined);
  // The point of the picture to keep under the pointer while it grows (set by a click).
  const anchor = useRef<{ fx: number; fy: number; x: number; y: number } | null>(null);
  const imageRef = useRef<HTMLImageElement | null>(null);
  const dialogRef = useRef<HTMLDialogElement | null>(null);
  const stageRef = useRef<HTMLDivElement | null>(null);
  const drag = useRef({ active: false, moved: 0, x: 0, y: 0, left: 0, top: 0 });

  const isOpen = current !== null;
  const open = (index: number) => {
    window.clearTimeout(closeTimer.current);
    setIsClosing(false);
    anchor.current = null;
    setZoom(1);
    setCurrent(index);
  };
  const close = useCallback(() => {
    const finish = () => {
      setIsClosing(false);
      setCurrent(null);
    };
    window.clearTimeout(closeTimer.current);
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return finish();
    setIsClosing(true);
    closeTimer.current = window.setTimeout(finish, CLOSE_MS);
  }, []);
  useEffect(() => () => window.clearTimeout(closeTimer.current), []);
  const go = useCallback(
    (step: number) => {
      setZoom(1);
      setCurrent((index) => (index === null ? index : (index + step + shots.length) % shots.length));
    },
    [shots.length],
  );
  const changeZoom = useCallback((direction: 1 | -1 | 0) => {
    anchor.current = null;
    setZoom((value) => {
      if (direction === 0) return 1;
      const at = ZOOMS.indexOf(value as (typeof ZOOMS)[number]);
      return ZOOMS[Math.min(ZOOMS.length - 1, Math.max(0, at + direction))] ?? 1;
    });
  }, []);

  // Open / close the native dialog together with the state; lock the page behind it.
  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (isOpen && !dialog.open) dialog.showModal();
    if (!isOpen && dialog.open) dialog.close();
    document.documentElement.style.overflow = isOpen ? "hidden" : "";
    return () => {
      document.documentElement.style.overflow = "";
    };
  }, [isOpen]);

  // New screen: start at the top of the page. New zoom: keep the view centred sideways.
  useEffect(() => {
    const stage = stageRef.current;
    if (stage) stage.scrollTop = 0;
  }, [current]);
  useEffect(() => {
    const stage = stageRef.current;
    const image = imageRef.current;
    if (!stage) return;
    const point = anchor.current;
    if (!point || !image) {
      stage.scrollLeft = (stage.scrollWidth - stage.clientWidth) / 2;
      return;
    }
    // Follow the width animation frame by frame so the clicked spot does not move.
    const until = performance.now() + 550;
    let frame = 0;
    const follow = () => {
      const box = image.getBoundingClientRect();
      stage.scrollLeft += box.left + point.fx * box.width - point.x;
      stage.scrollTop += box.top + point.fy * box.height - point.y;
      if (performance.now() < until) frame = requestAnimationFrame(follow);
    };
    frame = requestAnimationFrame(follow);
    return () => cancelAnimationFrame(frame);
  }, [zoom, current]);

  // Keyboard: arrows flip (they follow the reading direction), + - 0 zoom.
  useEffect(() => {
    if (!isOpen) return;
    const onKey = (event: KeyboardEvent) => {
      const rtl = document.documentElement.dir === "rtl";
      if (event.key === "ArrowRight") go(rtl ? -1 : 1);
      else if (event.key === "ArrowLeft") go(rtl ? 1 : -1);
      else if (event.key === "+" || event.key === "=") changeZoom(1);
      else if (event.key === "-") changeZoom(-1);
      else if (event.key === "0") changeZoom(0);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [isOpen, go, changeZoom]);

  // Drag to move around a screen; a click without moving zooms or closes.
  const onPointerDown = (event: PointerEvent<HTMLDivElement>) => {
    const stage = stageRef.current;
    if (!stage || event.button !== 0) return;
    // A press on the scrollbar is neither a drag nor a click.
    const area = stage.getBoundingClientRect();
    if (event.clientX > area.left + stage.clientWidth || event.clientY > area.top + stage.clientHeight) return;
    drag.current = { active: true, moved: 0, x: event.clientX, y: event.clientY, left: stage.scrollLeft, top: stage.scrollTop };
    stage.setPointerCapture(event.pointerId);
  };
  const onPointerMove = (event: PointerEvent<HTMLDivElement>) => {
    const stage = stageRef.current;
    const state = drag.current;
    if (!stage || !state.active) return;
    const dx = event.clientX - state.x;
    const dy = event.clientY - state.y;
    state.moved = Math.max(state.moved, Math.abs(dx) + Math.abs(dy));
    if (state.moved <= 4) return;
    stage.scrollLeft = state.left - dx;
    stage.scrollTop = state.top - dy;
  };
  const onPointerUp = (event: PointerEvent<HTMLDivElement>) => {
    const wasClick = drag.current.active && drag.current.moved <= 4;
    drag.current.active = false;
    const box = imageRef.current?.getBoundingClientRect();
    if (!wasClick || !box) return;
    const { clientX: x, clientY: y } = event;
    if (x < box.left || x > box.right || y < box.top || y > box.bottom) return close();
    const next = zoom < 2 ? 2 : zoom < ZOOMS[ZOOMS.length - 1]! ? ZOOMS[ZOOMS.length - 1]! : 1;
    anchor.current = next === 1 ? null : { fx: (x - box.left) / box.width, fy: (y - box.top) / box.height, x, y };
    setZoom(next);
  };

  // Clicks on the empty parts of the top and bottom bars close too.
  const onBackgroundClick = (event: MouseEvent<HTMLDivElement>) => {
    const target = event.target as Element;
    if (!stageRef.current?.contains(target) && !target.closest("button")) close();
  };

  if (shots.length === 0) return null;

  const preview = shots.slice(0, PREVIEW_COUNT);
  const extra = shots.slice(PREVIEW_COUNT);
  const active = current !== null ? shots[current] : undefined;

  const tile = (shot: (typeof shots)[number], index: number, delay: number) => (
    <li key={shot.src} className={styles.galleryItem} style={{ "--delay": `${delay}s` } as CSSProperties}>
      <button
        type="button"
        className={styles.galleryShot}
        onClick={() => open(index)}
        aria-label={fill(text.openShot, { n: index + 1, caption: shot.alt })}
      >
        <span className={styles.galleryWindow} aria-hidden="true">
          <span className={styles.galleryBar}>
            <i />
            <i />
            <i />
          </span>
          <span className={styles.galleryScreen}>
            {/* eslint-disable-next-line @next/next/no-img-element -- static export: pre-sized WebP files */}
            <img src={shot.src} width={shot.width} height={shot.height} alt="" loading="lazy" decoding="async" />
            <span className={styles.galleryZoom}>
              <Maximize2 size={16} />
            </span>
          </span>
        </span>
        <span className={styles.galleryCaption}>
          <b>{String(index + 1).padStart(2, "0")}</b>
          {shot.alt}
        </span>
      </button>
    </li>
  );

  return (
    <section className={styles.gallery} data-vibe={project.vibe} aria-labelledby="case-gallery-title">
      <div className={styles.galleryContent}>
        <header className={styles.galleryHead}>
          <div className={styles.galleryIntro}>
            <p className={styles.galleryKicker}>{text.kicker}</p>
            <h2 id="case-gallery-title" className={styles.galleryTitle}>
              {text.title}
            </h2>
            <p className={styles.galleryLead}>{project.status === "soon" ? text.soonLead : text.lead}</p>
          </div>

          {isLive ? (
            <a className={styles.galleryVisit} href={`https://${project.url}`} target="_blank" rel="noopener noreferrer" aria-label={`${text.visit}: ${project.url}`}>
              <span>
                <small>{text.liveSite}</small>
                <b>{project.url}</b>
              </span>
              <i aria-hidden="true">
                <ExternalLink size={18} />
              </i>
            </a>
          ) : (
            <p className={styles.galleryPrivate}>{project.status === "soon" ? text.soonNote : text.privateNote}</p>
          )}
        </header>

        <ul className={styles.galleryGrid}>{preview.map((shot, index) => tile(shot, index, index * 0.08))}</ul>

        {extra.length > 0 && (
          <>
            <div className={clsx(styles.galleryMoreWrap, expanded && styles.galleryMoreWrapIsOpen)}>
              <div className={styles.galleryMoreInner} inert={!expanded}>
                <ul className={styles.galleryGrid}>{extra.map((shot, index) => tile(shot, PREVIEW_COUNT + index, index * 0.08))}</ul>
              </div>
            </div>
            <button type="button" className={styles.galleryMore} aria-expanded={expanded} onClick={() => setExpanded((value) => !value)}>
              {expanded ? text.showLess : fill(text.showMore, { count: shots.length })}
              <ChevronDown size={18} aria-hidden="true" />
            </button>
          </>
        )}
      </div>

      {/* The viewer ---------------------------------------------------------------------- */}
      <dialog
        ref={dialogRef}
        className={clsx(styles.viewer, isClosing && styles.viewerIsClosing)}
        aria-label={active?.alt}
        onClose={() => setCurrent(null)}
        onCancel={(event) => {
          event.preventDefault(); // Escape gets the same closing animation
          close();
        }}
        data-vibe={project.vibe}
      >
        {active && (
          <div className={styles.viewerFrame} onClick={onBackgroundClick}>
            <header className={styles.viewerBar}>
              <p className={styles.viewerTitle}>
                <b>{fill(text.counter, { n: (current ?? 0) + 1, total: shots.length })}</b>
                <span>{active.alt}</span>
              </p>
              <div className={styles.viewerTools}>
                <button type="button" onClick={() => changeZoom(-1)} disabled={zoom === ZOOMS[0]} aria-label={text.zoomOut}>
                  <ZoomOut size={18} />
                </button>
                <output className={styles.viewerZoom} aria-live="polite">
                  {Math.round(zoom * 100)}%
                </output>
                <button type="button" onClick={() => changeZoom(1)} disabled={zoom === ZOOMS[ZOOMS.length - 1]} aria-label={text.zoomIn}>
                  <ZoomIn size={18} />
                </button>
                <button type="button" onClick={() => changeZoom(0)} disabled={zoom === 1} aria-label={text.fit}>
                  <Maximize2 size={18} />
                </button>
                <button type="button" className={styles.viewerClose} onClick={close} aria-label={text.close}>
                  <X size={20} />
                </button>
              </div>
            </header>

            <div className={styles.viewerBody}>
              <button type="button" className={clsx(styles.viewerNav, styles.viewerNavPrev)} onClick={() => go(-1)} aria-label={text.prev}>
                <ChevronLeft size={24} />
              </button>

              <div
                ref={stageRef}
                className={clsx(styles.viewerStage, zoom > 1 && styles.viewerStageIsZoomed)}
                onPointerDown={onPointerDown}
                onPointerMove={onPointerMove}
                onPointerUp={onPointerUp}
                onPointerCancel={() => {
                  drag.current.active = false;
                }}
                tabIndex={0}
              >
                {/* key = a new picture fades in each time the screen changes */}
                {/* eslint-disable-next-line @next/next/no-img-element -- static export: pre-sized WebP files */}
                <img
                  key={active.full}
                  ref={imageRef}
                  data-cursor="zoom"
                  className={styles.viewerImage}
                  src={active.full}
                  width={active.width}
                  height={active.height}
                  alt={active.alt}
                  draggable={false}
                  onTransitionEnd={(event) => {
                    // the zoom animates the width; once it has settled, keep the view centred sideways
                    const stage = stageRef.current;
                    if (event.propertyName === "width" && stage && !anchor.current) stage.scrollLeft = (stage.scrollWidth - stage.clientWidth) / 2;
                  }}
                  style={{ "--zoom": zoom } as CSSProperties}
                />
              </div>

              <button type="button" className={clsx(styles.viewerNav, styles.viewerNavNext)} onClick={() => go(1)} aria-label={text.next}>
                <ChevronRight size={24} />
              </button>
            </div>

            <footer className={styles.viewerFoot}>
              <p>{text.hint}</p>
              <ul className={styles.viewerStrip}>
                {shots.map((shot, index) => (
                  <li key={shot.src}>
                    <button
                      type="button"
                      className={clsx(index === current && styles.viewerThumbIsActive)}
                      onClick={() => open(index)}
                      aria-label={fill(text.openShot, { n: index + 1, caption: shot.alt })}
                      aria-current={index === current}
                    >
                      {/* eslint-disable-next-line @next/next/no-img-element -- static export: pre-sized WebP files */}
                      <img src={shot.src} alt="" width={96} height={60} loading="lazy" decoding="async" />
                    </button>
                  </li>
                ))}
              </ul>
            </footer>
          </div>
        )}
      </dialog>
    </section>
  );
}
