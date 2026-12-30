import clsx from "clsx";
import { Bell, Check, Coffee, Globe, MapPin, Navigation, Phone, Search } from "lucide-react";
import type { CSSProperties, ReactNode } from "react";
import type { HeroContent } from "@/lib/content";
import styles from "./HeroArt.module.scss";

// The pictures of hero slides 2 to 4. Drawn with HTML, CSS and SVG (no image
// files), so they are sharp, translated and follow light / dark by themselves.
// Purely decorative, so screen readers skip them.

const order = (i: number) => ({ "--i": i }) as CSSProperties;

function Frame({ url, chip, children }: { url: string; chip: ReactNode; children: ReactNode }) {
  return (
    <div className={styles.art} aria-hidden="true">
      <div className={styles.window}>
        <div className={styles.bar}>
          <i />
          <i />
          <i />
          <span>{url}</span>
        </div>
        <div className={styles.body}>{children}</div>
      </div>
      {chip}
    </div>
  );
}

export function ManagedArt({ content }: { content: HeroContent["managed"] }) {
  return (
    <Frame
      url={content.url}
      chip={
        <div className={styles.chip}>
          <b>
            <Check size={13} strokeWidth={4} />
          </b>
          {content.chip}
        </div>
      }
    >
      <div className={styles.row}>
        <strong className={styles.heading}>{content.heading}</strong>
        <span className={styles.online}>{content.online}</span>
      </div>
      {content.tasks.map((task, i) => (
        <div key={task.title} className={styles.task} style={order(i)}>
          <em>
            <Check size={13} strokeWidth={4} />
          </em>
          <div>
            <strong>{task.title}</strong>
            <small>{task.text}</small>
          </div>
          <span>{task.state}</span>
        </div>
      ))}
      <div className={styles.report}>
        <div>
          <strong>{content.reportTitle}</strong>
          <small>{content.reportText}</small>
        </div>
        <span>{content.open}</span>
      </div>
    </Frame>
  );
}

const BARS = [38, 52, 44, 66, 58, 84, 72];

export function DashboardArt({ content }: { content: HeroContent["dashboard"] }) {
  return (
    <Frame
      url={content.url}
      chip={
        <div className={styles.chip}>
          <b>
            <Bell size={13} />
          </b>
          {content.chip}
        </div>
      }
    >
      <div className={styles.dash}>
        <div className={styles.dashNav}>
          {content.nav.map((item, i) => (
            <span key={item} className={clsx(i === 0 && styles.isOn)}>
              {item}
            </span>
          ))}
        </div>
        <div className={styles.dashMain}>
          <div className={styles.tiles}>
            {content.tiles.map((tile) => (
              <div key={tile.label}>
                <small>{tile.label}</small>
                <strong>{tile.value}</strong>
              </div>
            ))}
          </div>
          <div className={styles.graph}>
            {BARS.map((value, i) => (
              <i key={i} className={clsx(i === 5 && styles.isOn)} style={{ height: `${value}%`, "--i": i } as CSSProperties} />
            ))}
          </div>
          <div className={styles.rows}>
            {content.rows.map((row) => (
              <div key={row.name}>
                <strong>{row.name}</strong>
                <span>{row.what}</span>
                <em>{row.state}</em>
              </div>
            ))}
          </div>
        </div>
      </div>
    </Frame>
  );
}

// Tangier, drawn like a street map. The background (public/maps/tangier.webp) was
// made from OpenStreetMap data; names, route and pin are laid over it on the same
// 600 x 280 grid, so they stay in place and can be translated.
const ROUTE = "M315.6,167.5 317.0,168.4 316.3,169.8 318.2,169.2 319.7,168.5 321.3,167.8 323.5,167.3 325.2,167.2 328.5,166.9 329.9,165.8 331.0,164.7 332.4,163.5 333.9,162.6 336.4,161.7 338.9,160.8 339.4,159.4 339.6,157.7 339.8,155.7 341.4,155.3 343.1,154.9 345.0,155.0 346.8,155.1 348.8,155.2 350.7,155.1 351.8,153.7 353.3,154.3 355.2,153.9 356.7,153.5 358.2,153.1 359.9,152.7 362.1,152.1 365.1,151.3 367.7,150.8 369.8,150.2 371.6,149.8 372.9,149.1 373.8,147.7 374.2,145.8 374.8,142.3 374.8,140.8 374.5,138.7 374.1,136.7 373.9,134.6 373.9,132.9 374.1,131.0";
const HERE = { x: 316, y: 167 };
const SHOP = { x: 374, y: 131 };
const NAMES = { sea: [243, 24], bay: [437, 80], cape: [63, 80], park: [186, 107], city: [331, 202], west: [114, 173], east: [494, 149] } as const;
const SHIELDS = [
  { name: "N1", x: 265, y: 235, kind: "shieldRed" },
  { name: "N16", x: 566, y: 50, kind: "shieldRed" },
  { name: "P4601", x: 100, y: 209, kind: "shieldYellow" },
] as const;

function TownMap({ content }: { content: HeroContent["search"] }) {
  return (
    <div className={styles.map}>
      {/* eslint-disable-next-line @next/next/no-img-element -- static export: pre-sized WebP file */}
      <img src="/maps/tangier.webp" width={1200} height={560} alt="" />
      <svg viewBox="0 0 600 280" preserveAspectRatio="xMidYMid slice">
        {SHIELDS.map((shield) => (
          <g key={shield.name} className={styles[shield.kind]} transform={`translate(${shield.x} ${shield.y})`}>
            <rect x="-15" y="-8" width="30" height="16" rx="3" />
            <text y="3.5">{shield.name}</text>
          </g>
        ))}
        {(Object.keys(NAMES) as (keyof typeof NAMES)[]).map((key) => (
          <text key={key} className={styles[`name_${key}`]} x={NAMES[key][0]} y={NAMES[key][1]}>
            {content[key]}
          </text>
        ))}

        <path className={styles.routeCase} d={ROUTE} />
        <path className={styles.route} d={ROUTE} />
        <circle className={styles.hereHalo} cx={HERE.x} cy={HERE.y} r="14" />
        <circle className={styles.here} cx={HERE.x} cy={HERE.y} r="6" />

        <g transform={`translate(${SHOP.x} ${SHOP.y}) scale(0.8)`}>
          <ellipse className={styles.pinShadow} cy="2" rx="11" ry="4" />
          <g className={styles.pin}>
            <path d="M0 0C-4-12-19-20-19-34a19 19 0 1 1 38 0C19-20 4-12 0 0Z" />
            <circle cy="-34" r="11" />
            <path className={styles.cup} d="M-6-38h10v5a5 5 0 0 1-10 0ZM4-37h2a2.6 2.6 0 0 1 0 5H4" />
          </g>
        </g>
      </svg>
      <span className={styles.credit}>© OpenStreetMap</span>
    </div>
  );
}

export function SearchArt({ content }: { content: HeroContent["search"] }) {
  return (
    <Frame
      url={content.url}
      chip={
        <div className={clsx(styles.chip, styles.notice)}>
          <b>
            <Navigation size={14} />
          </b>
          <span>
            {content.chip}
            <small>{content.chipText}</small>
          </span>
        </div>
      }
    >
      <div className={styles.search}>
        <Search size={15} />
        <span>{content.query}</span>
      </div>
      <div className={styles.tabs}>
        <span>{content.tabAll}</span>
        <span className={styles.isOn}>{content.tabMaps}</span>
        <span>{content.tabImages}</span>
      </div>
      <div className={styles.mapBox}>
        <TownMap content={content} />
        <span className={styles.walk}>{content.walk}</span>
        <span className={styles.zoom}>
          <i>+</i>
          <i>−</i>
        </span>
      </div>
      <div className={styles.place}>
        <span className={styles.photo}>
          <Coffee size={20} />
        </span>
        <div>
          <strong>
            {content.you}
            <MapPin size={13} />
          </strong>
          <small>
            <em>{content.open}</em> · {content.walk}
          </small>
          <div className={styles.actions}>
            <span>
              <Phone size={12} />
              {content.call}
            </span>
            <span>
              <Navigation size={12} />
              {content.directions}
            </span>
            <span>
              <Globe size={12} />
              {content.website}
            </span>
          </div>
        </div>
      </div>
    </Frame>
  );
}
