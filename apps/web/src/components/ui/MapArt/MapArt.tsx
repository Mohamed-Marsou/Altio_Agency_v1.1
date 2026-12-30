import { getHero } from "@/lib/content";
import styles from "./MapArt.module.scss";

type MapArtProps = {
  /** Smaller version for the Contact page. */
  isCompact?: boolean;
};

// Positions on the 600 x 520 drawing (public/maps/tangier-wide.webp): our mark
// sits on the beach of Tangier with the city name below. Spain and Gibraltar
// are across the water at the top.
const ALTIO = { x: 157, y: 411 };
const CITY = { x: 157, y: 448 };
const TARIFA = { x: 322, y: 150 };

// Tangier from above with our mark on it. The picture is drawn from
// OpenStreetMap data; the city names and the mark sit on top so they stay sharp
// and translated. It shows the city, not a street address. Decorative.
export default function MapArt({ isCompact = false }: MapArtProps) {
  const { city, spainCity } = getHero().search;

  return (
    <div className={isCompact ? styles.mapArtIsCompact : styles.mapArt} aria-hidden="true">
      {/* eslint-disable-next-line @next/next/no-img-element -- static export: pre-sized WebP file */}
      <img src="/maps/tangier-wide.webp" width={1200} height={1040} alt="" loading="lazy" decoding="async" />
      <svg viewBox="0 0 600 520" preserveAspectRatio="xMidYMid slice">
        <text className={styles.city} x={CITY.x} y={CITY.y}>
          {city}
        </text>
        <text className={styles.city} x={TARIFA.x} y={TARIFA.y}>
          {spainCity}
        </text>

        <g transform={`translate(${ALTIO.x} ${ALTIO.y}) scale(0.65)`}>
          <circle className={styles.halo} r="10" />
          <ellipse className={styles.shadow} rx="12" ry="4" />
          <g className={styles.pin}>
            <path d="M0 0C-5-14-24-23-24-41a24 24 0 1 1 48 0C24-23 5-14 0 0Z" />
            <circle cy="-41" r="19" />
            <image href="/logo/altio-mark.svg" x="-13" y="-55" width="26" height="26" />
          </g>
        </g>
      </svg>
      <span className={styles.credit}>© OpenStreetMap</span>
    </div>
  );
}
