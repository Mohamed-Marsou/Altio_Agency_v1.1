import clsx from "clsx";
import type { CSSProperties, ReactNode } from "react";
import CoverImage from "@/components/ui/CoverImage/CoverImage";
import type { CoverImage as CoverImageData, ProjectShot } from "@/lib/content";
import ShotSlides from "./ShotSlides";
import styles from "./ProjectArt.module.scss";

type ProjectArtProps = {
  /** estate | store | app | managed: which drawing to show. */
  kind: string;
  /** Address shown in the little browser bar. Empty = private project. */
  url: string;
  isLive: boolean;
  liveLabel: string;
  privateLabel: string;
  privatePreviewLabel: string;
  /** Hero version: bigger and gently floating. */
  isLarge?: boolean;
  /** A real picture from the media library: replaces the drawn window. */
  image?: CoverImageData;
  /** Real screenshots: they replace the drawn page and take turns inside the window. */
  shots?: ProjectShot[];
  /** Makes the whole picture a link to the live site (not used inside a card, which is already a link). */
  href?: string;
  /** Accessible name of that link, for example "Visit halfway-caffe.vercel.app/en/". */
  linkLabel?: string;
};

// The picture of a project: a browser window drawn with CSS, tinted by the
// project's own colour (data-vibe sets --pv on a parent). It is a stand-in until
// real screenshots exist; then only the <div> of the window is replaced by an
// <Image>. Decorative, so aria-hidden. Server component.
function Tiles({ names, meta }: { names: string[]; meta: string[] }) {
  return (
    <div className={styles.projectArtTiles}>
      {names.map((name, index) => (
        <span key={name} className={styles.projectArtTile}>
          <i />
          <b>{name}</b>
          {meta[index]}
        </span>
      ))}
    </div>
  );
}

const BODIES: Record<string, ReactNode> = {
  estate: (
    <>
      <span className={clsx(styles.projectArtLine, styles.projectArtLineStrong)} />
      <span className={styles.projectArtLine} style={{ width: "80%" }} />
      <Tiles
        names={["Villa Malabata", "Apartment Centre", "Riad Kasbah"]}
        meta={["4 bed · Tangier", "2 bed · Centre", "6 bed · Old town"]}
      />
      <span className={styles.projectArtPill} />
    </>
  ),
  store: (
    <>
      <span className={clsx(styles.projectArtLine, styles.projectArtLineStrong)} style={{ width: "45%" }} />
      <Tiles names={["Linen shirt", "Denim jacket", "Canvas bag"]} meta={["320 MAD", "540 MAD", "180 MAD"]} />
      <span className={styles.projectArtPill} style={{ width: "7.5rem" }} />
    </>
  ),
  app: (
    <>
      <div className={styles.projectArtTiles}>
        {[
          ["Today", "18 visits"],
          ["Waiting", "3 patients"],
          ["Unpaid", "2 invoices"],
        ].map(([name, meta]) => (
          <span key={name} className={styles.projectArtTile}>
            <b>{name}</b>
            {meta}
          </span>
        ))}
      </div>
      <span className={styles.projectArtLine} style={{ width: "90%" }} />
      <span className={styles.projectArtLine} style={{ width: "70%" }} />
      <span className={styles.projectArtPill} style={{ width: "8rem" }} />
    </>
  ),
  managed: (
    <>
      <span className={clsx(styles.projectArtLine, styles.projectArtLineStrong)} style={{ width: "50%" }} />
      <span className={styles.projectArtLine} style={{ width: "90%" }} />
      <span className={styles.projectArtLine} style={{ width: "65%" }} />
      <span className={styles.projectArtPill} />
    </>
  ),
};

export default function ProjectArt({
  kind,
  url,
  isLive,
  liveLabel,
  privateLabel,
  privatePreviewLabel,
  isLarge = false,
  image,
  shots = [],
  href,
  linkLabel,
}: ProjectArtProps) {
  if (image) {
    return (
      <div className={clsx(styles.projectArt, styles.projectArtHasImage)}>
        <span className={clsx(styles.projectArtStatus, !isLive && styles.projectArtStatusIsPrivate)}>
          <i />
          {isLive ? liveLabel : privateLabel}
        </span>
        <CoverImage image={image} priority={isLarge} sizes={isLarge ? "(min-width: 1024px) 50vw, 100vw" : "(min-width: 1024px) 33vw, 100vw"} />
      </div>
    );
  }

  const address = url || privatePreviewLabel;
  const hasShots = shots.length > 0;
  const content = (
    <>
      <span className={clsx(styles.projectArtStatus, !isLive && styles.projectArtStatusIsPrivate)}>
        <i />
        {isLive ? liveLabel : privateLabel}
      </span>

      <div className={styles.projectArtWindow}>
        <div className={styles.projectArtBar}>
          <i />
          <i />
          <i />
          {/* On hover the address is erased and typed again, letter by letter (under 2 s).
              --len is the number of letters, so the steps match the text exactly. */}
          <span>
            <b className={styles.projectArtTyped} style={{ "--len": address.length } as CSSProperties}>
              {address}
            </b>
          </span>
        </div>
        {hasShots ? <ShotSlides shots={shots} isLarge={isLarge} /> : <div className={styles.projectArtBody}>{BODIES[kind] ?? BODIES.managed}</div>}
      </div>
      {href && <span className={styles.projectArtVisit}>{linkLabel} ↗</span>}
    </>
  );

  if (href) {
    return (
      <a
        className={clsx(styles.projectArt, styles.projectArtIsLink, isLarge && styles.projectArtIsLarge)}
        href={href}
        target="_blank"
        rel="noopener noreferrer"
      >
        <span className="visually-hidden">{linkLabel}</span>
        <span aria-hidden="true" className={styles.projectArtInner}>
          {content}
        </span>
      </a>
    );
  }

  return (
    <div className={clsx(styles.projectArt, isLarge && styles.projectArtIsLarge)} aria-hidden="true">
      {content}
    </div>
  );
}
