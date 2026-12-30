"use client";

import { useEffect, useRef, type ReactNode } from "react";

type PacksSwipeProps = {
  className: string;
  children: ReactNode;
};

// The swipe row of the packs on phones and tablets. It opens with the featured
// card (data-featured) in the middle, and keeps it there when the screen turns
// or resizes, until the visitor moves the row. On wide screens the row does not
// scroll, so nothing happens.
export default function PacksSwipe({ className, children }: PacksSwipeProps) {
  const listRef = useRef<HTMLUListElement | null>(null);

  useEffect(() => {
    const list = listRef.current;
    const card = list?.querySelector<HTMLElement>("[data-featured]");
    if (!list || !card) return;

    let touched = false;
    const center = () => {
      if (touched) return;
      const a = card.getBoundingClientRect();
      const b = list.getBoundingClientRect();
      const off = a.left + a.width / 2 - (b.left + b.width / 2);
      if (Math.abs(off) > 2) list.scrollBy({ left: off, behavior: "instant" });
    };
    const moved = () => {
      touched = true;
    };
    // Scrolling the page with the wheel over the cards does not count.
    const wheeled = (event: WheelEvent) => {
      if (event.shiftKey || Math.abs(event.deltaX) > Math.abs(event.deltaY)) moved();
    };

    // The browser re-snaps the row by itself when the width changes, sometimes to
    // another card: "scroll" puts it back while the visitor has not moved it.
    list.addEventListener("scroll", center, { passive: true });
    list.addEventListener("pointerdown", moved, { passive: true });
    list.addEventListener("keydown", moved, { passive: true });
    list.addEventListener("wheel", wheeled, { passive: true });

    // Each also runs once as soon as it starts watching.
    const resized = new ResizeObserver(center);
    resized.observe(list);
    resized.observe(card);
    const seen = new IntersectionObserver(center, { threshold: [0, 0.5] });
    seen.observe(list);

    return () => {
      resized.disconnect();
      seen.disconnect();
      list.removeEventListener("scroll", center);
      list.removeEventListener("pointerdown", moved);
      list.removeEventListener("keydown", moved);
      list.removeEventListener("wheel", wheeled);
    };
  }, []);

  return (
    <ul ref={listRef} className={className}>
      {children}
    </ul>
  );
}
