"use client";

import clsx from "clsx";
import { useState, type CSSProperties } from "react";
import styles from "./ServicesHero.module.scss";

// The four stacked cards. The highlight starts on the first one, follows the
// card being pointed at (or tapped), and stays there after the pointer leaves.
export default function ServicesHeroLayers({ layers }: { layers: { name: string; text: string }[] }) {
  const [active, setActive] = useState(0);

  return (
    <div className={styles.servicesHeroLayers}>
      {layers.map((layer, index) => (
        <div
          key={layer.name}
          className={clsx(styles.servicesHeroLayer, index === active && styles.servicesHeroLayerIsActive)}
          style={{ "--index": index } as CSSProperties}
          onPointerEnter={() => setActive(index)}
        >
          <span className={styles.servicesHeroLayerName}>{layer.name}</span>
          <span className={styles.servicesHeroLayerBars}>
            <i />
            <i />
            <i />
          </span>
          <span className={styles.servicesHeroLayerText}>{layer.text}</span>
        </div>
      ))}
    </div>
  );
}
