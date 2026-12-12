"use client";

import clsx from "clsx";
import { useEffect, useRef, useState, type ReactNode } from "react";
import CoverImage from "@/components/ui/CoverImage/CoverImage";
import type { CoverImage as CoverImageData } from "@/lib/content";
import { POST_SCENES } from "./BlogScenes";
import styles from "./BlogCover.module.scss";

/** After this long on a hovered card, the drawing gives way to the photo. */
const PHOTO_AFTER_MS = 4000;

type BlogCoverProps = {
  /** web | seo | shop | apps | tips: the topic sets the colour, and the drawing when the article has none of its own. */
  kind: string;
  /** The article: it picks the drawing made for it (see BlogScenes.tsx). */
  slug?: string;
  /** A wider, shorter version for article headers. */
  isWide?: boolean;
  /** A real picture from the media library. On a card it is the second cover: it appears 4 s into a hover. */
  image?: CoverImageData;
  /** Shows the finished cover as it is, with no hover play and no switch (article header). */
  still?: boolean;
};

// The cover picture of an article: a little scene drawn with CSS, tinted by the
// topic colour (data-vibe on a parent sets --pv). Stand-in until real artwork
// exists. Decorative, so aria-hidden. Server component.
const SCENES: Record<string, ReactNode> = {
  web: (
    <>
      <span className={styles.blogCoverCard}>
        <i className={styles.blogCoverLineStrong} />
        <i />
        <i style={{ width: "70%" }} />
        <span className={styles.blogCoverTags}>
          <b>Home</b>
          <b>About</b>
          <b>Contact</b>
        </span>
      </span>
      <span className={styles.blogCoverChip}>Loads in 1.2 s</span>
    </>
  ),
  seo: (
    <>
      <span className={styles.blogCoverCard}>
        <i className={styles.blogCoverLineStrong} />
        <span className={styles.blogCoverBars}>
          <b style={{ height: "30%" }} />
          <b style={{ height: "45%" }} />
          <b style={{ height: "62%" }} />
          <b style={{ height: "80%" }} />
          <b style={{ height: "100%" }} />
        </span>
      </span>
      <span className={styles.blogCoverMagnifier} />
      <span className={styles.blogCoverChip}>Page 1</span>
    </>
  ),
  shop: (
    <>
      <span className={styles.blogCoverCard}>
        <i className={styles.blogCoverLineStrong} />
        <span className={styles.blogCoverTags}>
          <b>320 MAD</b>
          <b>In stock</b>
        </span>
        <i />
        <i style={{ width: "60%" }} />
      </span>
      <span className={styles.blogCoverChip}>New order</span>
    </>
  ),
  apps: (
    <>
      <span className={styles.blogCoverCard}>
        <i className={styles.blogCoverLineStrong} />
        <span className={styles.blogCoverTags}>
          <b>128</b>
          <b>342</b>
          <b>5</b>
        </span>
        <i />
        <i style={{ width: "75%" }} />
      </span>
      <span className={styles.blogCoverChip}>Admin panel</span>
    </>
  ),
  tips: (
    <>
      <span className={styles.blogCoverCard}>
        <i className={styles.blogCoverLineStrong} />
        <i />
        <i style={{ width: "80%" }} />
        <i style={{ width: "55%" }} />
      </span>
      <span className={styles.blogCoverChip}>5 min read</span>
    </>
  ),
};

// At rest: the article's drawing. While the card is hovered or focused the drawing
// plays; 4 s later the photo (if the article has one) fades in over it. Leaving the
// card goes back to the drawing. Touch screens have no hover, so there the card plays
// while it is on screen. The photo is only downloaded once the card has been played.
export default function BlogCover({ kind, slug, isWide = false, image, still = false }: BlogCoverProps) {
  const ref = useRef<HTMLDivElement>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [wasPlayed, setWasPlayed] = useState(false);
  const [showPhoto, setShowPhoto] = useState(false);
  const fixed = still || isWide;

  useEffect(() => {
    if (fixed) return;
    const host = ref.current?.closest("article, figure, li") ?? ref.current?.parentElement;
    if (!host) return;
    const start = () => {
      setWasPlayed(true);
      setIsPlaying(true);
    };
    const stop = () => {
      setIsPlaying(false);
      setShowPhoto(false);
    };

    if (window.matchMedia("(hover: none)").matches) {
      const observer = new IntersectionObserver(([entry]) => (entry?.isIntersecting ? start() : stop()), { threshold: 0.6 });
      observer.observe(host);
      return () => observer.disconnect();
    }

    host.addEventListener("pointerenter", start);
    host.addEventListener("pointerleave", stop);
    host.addEventListener("focusin", start);
    host.addEventListener("focusout", stop);
    return () => {
      host.removeEventListener("pointerenter", start);
      host.removeEventListener("pointerleave", stop);
      host.removeEventListener("focusin", start);
      host.removeEventListener("focusout", stop);
    };
  }, [fixed]);

  useEffect(() => {
    if (!isPlaying || !image) return;
    const timer = window.setTimeout(() => setShowPhoto(true), PHOTO_AFTER_MS);
    return () => window.clearTimeout(timer);
  }, [isPlaying, image]);

  // The article header: the photo if there is one, otherwise the finished drawing.
  if (fixed && image) {
    return (
      <div className={clsx(styles.blogCover, styles.blogCoverHasImage, isWide && styles.blogCoverIsWide)}>
        <CoverImage image={image} priority={isWide} sizes={isWide ? "100vw" : "(min-width: 1024px) 33vw, 100vw"} />
      </div>
    );
  }

  const scene = (slug && POST_SCENES[slug]) ?? null;
  return (
    <div ref={ref} className={clsx(styles.blogCover, isWide && styles.blogCoverIsWide, isPlaying && "is-playing")}>
      <div className={styles.blogCoverDrawing} aria-hidden="true">
        {scene ? (
          <div className={styles.blogCoverStage}>{scene}</div>
        ) : (
          <>
            <span className={styles.blogCoverCircle} />
            {SCENES[kind] ?? SCENES.tips}
          </>
        )}
      </div>
      {image && wasPlayed && (
        <div className={clsx(styles.blogCoverPhoto, showPhoto && styles.blogCoverPhotoOn)}>
          <CoverImage image={image} sizes="(min-width: 1024px) 33vw, 100vw" />
        </div>
      )}
    </div>
  );
}
