"use client";

import clsx from "clsx";
import {
  ArrowUpRight,
  Check,
  Coffee,
  Flower2,
  GraduationCap,
  House,
  Laptop,
  LayoutGrid,
  Map as MapIcon,
  Pause,
  Play,
  Smartphone,
  Stethoscope,
  Tablet,
  type LucideIcon,
} from "lucide-react";
import { useEffect, useRef, useState, useSyncExternalStore, type CSSProperties, type PointerEvent } from "react";
import Button from "@/components/ui/Button/Button";
import type { DemosContent } from "@/lib/content";
import styles from "./DemoShowcase.module.scss";

type Mode = "all" | "laptop" | "tablet" | "phone";
type Device = Exclude<Mode, "all">;

// What is not text: icon, colour of the demo, and its public address when it has one.
const LOOK: Record<string, { icon: LucideIcon; color: string; on: string; live?: string }> = {
  halfway: { icon: Coffee, color: "#f2b233", on: "#1c1612", live: "https://halfway.altioagency.com" },
  theo: { icon: MapIcon, color: "#2a3bd0", on: "#ffffff", live: "https://theohartley.altioagency.com" },
  school: { icon: GraduationCap, color: "#17624a", on: "#ffffff", live: "https://ibnbattouta.altioagency.com" },
  riva: { icon: House, color: "#3f6485", on: "#ffffff" },
  dentist: { icon: Stethoscope, color: "#b9603f", on: "#ffffff" },
  wildbloom: { icon: Flower2, color: "#a8506a", on: "#ffffff" },
};
const DEVICES: Device[] = ["laptop", "tablet", "phone"];
const SHOTS: Record<Device, { file: string; width: number; height: number; name: number }> = {
  laptop: { file: "desktop", width: 1200, height: 2167, name: 0 },
  tablet: { file: "tablet", width: 700, height: 2013, name: 1 },
  phone: { file: "phone", width: 520, height: 2933, name: 2 },
};

// Positions on a drawing board that is then scaled to the column: [x, y, width, height, shown].
type Box = [number, number, number, number, 0 | 1];
type Board = { width: number; height: Record<Mode, number>; at: Record<Mode, Record<Device, Box>> };
const WIDE: Board = {
  width: 720,
  height: { all: 500, laptop: 500, tablet: 540, phone: 560 },
  at: {
    all: { laptop: [78, 46, 560, 362, 1], tablet: [470, 160, 214, 300, 1], phone: [42, 196, 138, 280, 1] },
    laptop: { laptop: [46, 36, 628, 406, 1], tablet: [520, 170, 180, 250, 0], phone: [30, 220, 120, 244, 0] },
    tablet: { laptop: [110, 90, 500, 320, 0], tablet: [180, 24, 360, 492, 1], phone: [90, 220, 130, 262, 0] },
    phone: { laptop: [110, 90, 500, 320, 0], tablet: [250, 90, 220, 300, 0], phone: [236, 22, 248, 516, 1] },
  },
};
const NARROW: Board = {
  width: 360,
  height: { all: 380, laptop: 270, tablet: 500, phone: 570 },
  at: {
    all: { laptop: [30, 34, 300, 204, 1], tablet: [212, 134, 132, 186, 1], phone: [16, 150, 96, 196, 1] },
    laptop: { laptop: [24, 24, 312, 210, 1], tablet: [240, 90, 100, 140, 0], phone: [20, 90, 70, 140, 0] },
    tablet: { laptop: [40, 60, 280, 190, 0], tablet: [34, 22, 292, 456, 1], phone: [20, 200, 90, 180, 0] },
    phone: { laptop: [40, 60, 280, 190, 0], tablet: [80, 90, 200, 280, 0], phone: [52, 18, 256, 534, 1] },
  },
};

const CATEGORY_MS = 10000;
const SCROLL_MS = 9000;

function useMedia(query: string) {
  return useSyncExternalStore(
    (notify) => {
      const list = window.matchMedia(query);
      list.addEventListener("change", notify);
      return () => list.removeEventListener("change", notify);
    },
    () => window.matchMedia(query).matches,
    () => false,
  );
}

export default function DemoStage({ content, links }: { content: DemosContent; links: string[] }) {
  const narrow = useMedia("(max-width: 767.98px)");
  const calm = useMedia("(prefers-reduced-motion: reduce)");
  // The picture being left stays underneath until the new one has wiped over it.
  const [{ index, previous }, setShown] = useState<{ index: number; previous: number | null }>({ index: 0, previous: null });
  const [chosenMode, setMode] = useState<Mode | null>(null);
  const [paused, setPaused] = useState(false);
  const [auto, setAuto] = useState(true);
  const [width, setWidth] = useState(0);

  const root = useRef<HTMLDivElement | null>(null);
  const column = useRef<HTMLDivElement | null>(null);
  const list = useRef<HTMLDivElement | null>(null);
  const screens = useRef<Record<Device, HTMLDivElement | null>>({ laptop: null, tablet: null, phone: null });
  const bars = useRef<(HTMLElement | null)[]>([]);
  const play = useRef({ progress: 0, direction: 1, hold: 800, category: 0, hover: false, drag: false, seen: false });

  const playing = !paused && !calm;
  const mode: Mode = chosenMode ?? (narrow ? "phone" : "all");
  const board = narrow ? NARROW : WIDE;
  const scale = width / board.width;
  const total = content.items.length;
  const item = content.items[index]!;
  const look = LOOK[item.id]!;

  const show = (next: number) => {
    const target = (next + total) % total;
    if (target === index) return;
    play.current.progress = 0;
    play.current.direction = 1;
    play.current.hold = 800;
    play.current.category = 0;
    setShown({ index: target, previous: index });
    bars.current.forEach((bar) => bar?.style.removeProperty("transform"));
    // Keep the chosen category in view in the phone's sideways list, without moving the page.
    const strip = list.current;
    const chip = strip?.children[target];
    if (strip && chip) {
      const a = chip.getBoundingClientRect();
      const b = strip.getBoundingClientRect();
      strip.scrollBy({ left: a.left + a.width / 2 - (b.left + b.width / 2), behavior: calm ? "auto" : "smooth" });
    }
  };
  const showRef = useRef(show);
  useEffect(() => {
    showRef.current = show;
  });

  useEffect(() => {
    const element = column.current;
    if (!element) return;
    const observer = new ResizeObserver(() => setWidth(element.clientWidth));
    observer.observe(element);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    const element = root.current;
    if (!element) return;
    const observer = new IntersectionObserver(([entry]) => (play.current.seen = Boolean(entry?.isIntersecting)), { threshold: 0.15 });
    observer.observe(element);
    return () => observer.disconnect();
  }, []);

  // One loop moves everything: the same page position on the three screens, then the next category.
  useEffect(() => {
    let last = performance.now();
    let frame = requestAnimationFrame(function tick(time) {
      const state = play.current;
      const delta = Math.min(100, time - last);
      last = time;
      if (state.seen && playing && !state.drag && !state.hover) {
        if (state.hold > 0) state.hold -= delta;
        else {
          state.progress += (state.direction * delta) / SCROLL_MS;
          if (state.progress >= 1 || state.progress <= 0) {
            state.progress = Math.min(1, Math.max(0, state.progress));
            state.direction *= -1;
            state.hold = 900;
          }
        }
        if (auto) {
          state.category += delta;
          const bar = bars.current[index];
          if (bar) bar.style.transform = `scaleX(${Math.min(1, state.category / CATEGORY_MS)})`;
          if (state.category >= CATEGORY_MS) showRef.current(index + 1);
        }
      }
      if (state.seen) {
        for (const screen of Object.values(screens.current)) {
          if (!screen) continue;
          for (const image of screen.querySelectorAll("img")) {
            const room = Math.max(0, image.offsetHeight - screen.clientHeight);
            image.style.transform = `translateY(${-state.progress * room}px)`;
          }
        }
      }
      frame = requestAnimationFrame(tick);
    });
    return () => cancelAnimationFrame(frame);
  }, [playing, auto, index]);

  // Dragging is for the mouse only, so that a finger still scrolls the page.
  const onDrag = (event: PointerEvent<HTMLDivElement>) => {
    if (event.pointerType !== "mouse") return;
    const screen = event.currentTarget;
    const image = screen.querySelector("img:last-of-type") as HTMLImageElement | null;
    if (!image) return;
    const state = play.current;
    const startY = event.clientY;
    const startProgress = state.progress;
    const span = Math.max(1, image.getBoundingClientRect().height - screen.getBoundingClientRect().height);
    state.drag = true;
    setAuto(false);
    screen.setPointerCapture(event.pointerId);
    const move = (e: globalThis.PointerEvent) => {
      state.progress = Math.min(1, Math.max(0, startProgress - (e.clientY - startY) / span));
    };
    const up = () => {
      state.drag = false;
      screen.removeEventListener("pointermove", move);
      screen.removeEventListener("pointerup", up);
      screen.removeEventListener("pointercancel", up);
    };
    screen.addEventListener("pointermove", move);
    screen.addEventListener("pointerup", up);
    screen.addEventListener("pointercancel", up);
  };

  const choose = (next: number) => {
    setAuto(false);
    show(next);
  };

  const modes: [Mode, LucideIcon, string][] = [
    ["all", LayoutGrid, content.all],
    ["laptop", Laptop, content.computer],
    ["tablet", Tablet, content.tablet],
    ["phone", Smartphone, content.phone],
  ];

  return (
    <div ref={root} className={styles.demosGrid} style={{ "--c": look.color } as CSSProperties}>
      <div ref={list} className={styles.demosList} role="tablist" aria-label={content.listLabel}>
        {content.items.map((entry, i) => {
          const { icon: Icon, color, on } = LOOK[entry.id]!;
          return (
            <button
              key={entry.id}
              type="button"
              role="tab"
              aria-selected={i === index}
              aria-controls="demo-panel"
              tabIndex={i === index ? 0 : -1}
              className={styles.demosCategory}
              style={{ "--c": color, "--on": on } as CSSProperties}
              onClick={() => choose(i)}
              onKeyDown={(event) => {
                const step = { ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 }[event.key];
                if (!step) return;
                event.preventDefault();
                choose(index + step);
                (list.current?.children[(index + step + total) % total] as HTMLElement | undefined)?.focus({ preventScroll: true });
              }}
            >
              <span aria-hidden="true">
                <Icon size={20} />
              </span>
              <span>
                <strong>{entry.kind}</strong>
                <small>{entry.name}</small>
              </span>
              <i
                ref={(el) => {
                  bars.current[i] = el;
                }}
                aria-hidden="true"
              />
            </button>
          );
        })}
      </div>

      <div ref={column} className={styles.demosStageColumn}>
        <div className={styles.demosToolbar}>
          <div className={styles.demosModes} role="group" aria-label={content.screenLabel}>
            {modes.map(([key, Icon, label]) => (
              <button key={key} type="button" aria-pressed={mode === key} onClick={() => setMode(key)}>
                <Icon size={16} aria-hidden="true" />
                {label}
              </button>
            ))}
          </div>
          {!calm && (
            <button
              type="button"
              className={styles.demosPlay}
              aria-label={playing ? content.pause : content.play}
              onClick={() => {
                setPaused(playing);
                if (!playing) setAuto(true);
              }}
            >
              {playing ? <Pause size={18} aria-hidden="true" /> : <Play size={18} aria-hidden="true" />}
            </button>
          )}
        </div>

        <div
          className={styles.demosStage}
          style={{ height: width ? board.height[mode] * scale : undefined }}
          onPointerEnter={(event) => {
            if (event.pointerType === "mouse") play.current.hover = true;
          }}
          onPointerLeave={() => (play.current.hover = false)}
          dir="ltr"
        >
          {width > 0 && (
            <div className={styles.demosBoard} style={{ width: board.width, transform: `scale(${scale})` }}>
              {DEVICES.map((device) => {
                const [x, y, w, h, shown] = board.at[mode][device];
                const shot = SHOTS[device];
                const layers = previous === null ? [index] : [previous, index];
                return (
                  <div
                    key={device}
                    className={clsx(styles.demosDevice, styles[device], !shown && styles.demosDeviceIsOff)}
                    style={{ left: x, top: y, width: w, height: h }}
                  >
                    <div
                      ref={(el) => {
                        screens.current[device] = el;
                      }}
                      className={styles.demosScreen}
                      onPointerDown={onDrag}
                    >
                      {layers.map((layer, position) => {
                        const demo = content.items[layer]!;
                        const isNew = previous !== null && position === layers.length - 1;
                        return (
                          // eslint-disable-next-line @next/next/no-img-element -- static export: pre-sized WebP files
                          <img
                            key={demo.id}
                            src={`/demos/${demo.id}-${shot.file}.webp`}
                            width={shot.width}
                            height={shot.height}
                            alt={shown && layer === index ? content.alt.replace("{{name}}", demo.name).replace("{{device}}", content.deviceNames[shot.name]!) : ""}
                            loading="lazy"
                            decoding="async"
                            draggable={false}
                            className={clsx(isNew && styles.demosScreenIsNew)}
                          />
                        );
                      })}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>

      <div key={item.id} id="demo-panel" role="tabpanel" className={styles.demosInfo}>
        <div>
          <span className={styles.demosBadge}>
            <i aria-hidden="true" />
            {content.badge}
          </span>
          <h3>{item.title}</h3>
          <p>{item.text}</p>
        </div>
        <div>
          <div className={styles.demosNeed}>
            <small>{content.problemLabel}</small>
            <span>{item.need}</span>
          </div>
          <ul className={styles.demosPoints}>
            {item.points.map((point) => (
              <li key={point}>
                <Check size={16} aria-hidden="true" />
                <span>{point}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>

      <div className={styles.demosCta}>
        <Button href={links[index]!} fullWidth>
          {content.wantCta}
        </Button>
      </div>

      <div className={styles.demosLive}>
        {look.live ? (
          <a className={styles.demosUrl} href={look.live} target="_blank" rel="noopener noreferrer">
            <span className={styles.demosPulse} aria-hidden="true" />
            <bdi key={item.id} dir="ltr">
              {look.live.replace("https://", "")}
            </bdi>
            <span className={styles.demosOpen}>{content.liveCta}</span>
            <ArrowUpRight size={18} aria-hidden="true" />
          </a>
        ) : (
          <span className={styles.demosSoon}>{content.liveSoon}</span>
        )}
        <p className={styles.demosHint}>{content.hint}</p>
      </div>
    </div>
  );
}
