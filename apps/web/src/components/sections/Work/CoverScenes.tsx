import styles from "./CoverScenes.module.scss";

// One drawing per project. At rest each scene shows its finished state; the
// card adds the "playing" class on hover and the pieces animate in from zero.
// pathLength={1} lets CSS "draw" a line with stroke-dashoffset.

/** Cafe: a cup fills, steam rises, the order ticket moves to "ready". */
function Cafe() {
  return (
    <svg viewBox="0 0 320 200" className={styles.cafe}>
      <rect className={styles.bg} width="320" height="200" />
      <circle className={styles.cafeSun} cx="96" cy="108" r="70" />
      <g className={styles.steam}>
        <path d="M76 68c-10-12 10-18 0-32" />
        <path d="M96 68c-10-12 10-18 0-32" />
        <path d="M116 68c-10-12 10-18 0-32" />
      </g>
      <path className={styles.cup} d="M56 80h80v38a40 40 0 0 1-80 0z" />
      <path className={styles.handle} d="M136 90h8a16 16 0 0 1 0 32h-12" />
      <rect className={styles.coffee} x="62" y="86" width="68" height="14" rx="7" />
      <rect className={styles.saucer} x="42" y="164" width="108" height="9" rx="4.5" />
      <g className={styles.ticket}>
        <rect className={styles.paper} x="184" y="50" width="106" height="104" rx="12" />
        <text className={styles.ticketNumber} x="198" y="88">#A27</text>
        <rect className={styles.track} x="198" y="104" width="78" height="7" rx="3.5" />
        <rect className={styles.progress} x="198" y="104" width="78" height="7" rx="3.5" />
        <circle className={styles.done} cx="212" cy="134" r="10" />
        <path className={styles.tick} pathLength={1} d="M207 134l4 4 7-8" />
        <rect className={styles.track} x="230" y="130" width="46" height="8" rx="4" />
      </g>
    </svg>
  );
}

/** Tours: the route draws itself, the stops pop up, the bus drives in. */
function Tours() {
  const stops = [
    [34, 150],
    [92, 102],
    [160, 128],
    [224, 70],
    [286, 46],
  ];
  return (
    <svg viewBox="0 0 320 200" className={styles.tours}>
      <rect className={styles.bg} width="320" height="200" />
      <path className={styles.grid} d="M0 50h320M0 100h320M0 150h320M80 0v200M160 0v200M240 0v200" />
      <circle className={styles.sun} cx="62" cy="48" r="22" />
      <path className={styles.mountain} d="M0 200l78-70 42 36 66-74 62 66 28-24 44 40v26z" />
      <path className={styles.route} pathLength={1} d="M34 150C58 150 62 102 92 102s38 26 68 26 36-58 64-58 36-24 62-24" />
      {stops.map(([x, y], index) => (
        <circle key={x} className={styles.stop} cx={x} cy={y} r="6" style={{ animationDelay: `${0.2 + index * 0.35}s` }} />
      ))}
      <g className={styles.bus}>
        <rect className={styles.busBody} x="166" y="146" width="78" height="32" rx="8" />
        <path className={styles.busWindows} d="M174 153h14v10h-14zM193 153h14v10h-14zM212 153h14v10h-14z" />
        <circle className={styles.wheel} cx="183" cy="180" r="7" />
        <circle className={styles.wheel} cx="228" cy="180" r="7" />
      </g>
    </svg>
  );
}

/** School: the building rises, the flag unfurls, the four levels climb. */
function School() {
  return (
    <svg viewBox="0 0 320 200" className={styles.school}>
      <rect className={styles.bg} width="320" height="200" />
      <circle className={styles.halo} cx="100" cy="104" r="74" />
      <g className={styles.building}>
        <path className={styles.roof} d="M40 92l60-38 60 38z" />
        <rect className={styles.wall} x="48" y="92" width="104" height="76" />
        <path className={styles.window} d="M60 106h18v20H60zM122 106h18v20h-18zM60 136h18v18H60zM122 136h18v18h-18z" />
        <path className={styles.door} d="M88 168v-34a12 12 0 0 1 24 0v34z" />
        <path className={styles.pole} d="M100 54V28" />
        <path className={styles.flag} d="M101 29h26l-7 8 7 8h-26z" />
      </g>
      {[0, 1, 2, 3].map((level) => (
        <rect
          key={level}
          className={styles.step}
          x={180 + level * 28}
          y={140 - level * 24}
          width="20"
          height={28 + level * 24}
          rx="5"
          style={{ animationDelay: `${0.5 + level * 0.25}s` }}
        />
      ))}
      <g className={styles.cap}>
        <path d="M264 30l30 12-30 12-30-12z" />
        <path d="M249 50v11c8 7 22 7 30 0V50l-15 6z" />
      </g>
      <rect className={styles.ground} x="28" y="168" width="268" height="6" rx="3" />
    </svg>
  );
}

/** Habit app: the tortoise walks in and the week fills, one day at a time. */
function Dima() {
  return (
    <svg viewBox="0 0 320 200" className={styles.dima}>
      <rect className={styles.bg} width="320" height="200" />
      <circle className={styles.halo} cx="112" cy="104" r="72" />
      <g className={styles.tortoise}>
        <path className={styles.limb} d="M62 150h20v16H62zM124 150h20v16h-20z" />
        <path className={styles.shell} d="M48 152c0-44 24-70 56-70s56 26 56 70z" />
        <path className={styles.plate} d="M104 96l20 12v24l-20 12-20-12v-24z" />
        <rect className={styles.belt} x="44" y="146" width="122" height="14" rx="7" />
        <circle className={styles.limb} cx="178" cy="112" r="24" />
        <circle className={styles.eye} cx="174" cy="108" r="3.5" />
        <circle className={styles.eye} cx="188" cy="108" r="3.5" />
        <path className={styles.smile} d="M174 120q7 7 15 0" />
      </g>
      {[0, 1, 2, 3, 4, 5, 6].map((day) => (
        <rect
          key={day}
          className={day === 3 ? styles.rest : styles.day}
          x={226 + (day % 2) * 36}
          y={38 + Math.floor(day / 2) * 34}
          width="28"
          height="26"
          rx="7"
          style={{ animationDelay: `${0.2 + day * 0.18}s` }}
        />
      ))}
    </svg>
  );
}

const SCENES: Record<string, () => React.JSX.Element> = {
  dima: Dima,
  "halfway-cafe": Cafe,
  "bus-tours-morocco": Tours,
  "ibn-battouta-school": School,
};

export default function CoverScene({ id }: { id: string }) {
  const Scene = SCENES[id] ?? Cafe;
  return <Scene />;
}
