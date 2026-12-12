import clsx from "clsx";
import type { ReactNode } from "react";
import styles from "./BlogScenes.module.scss";

// One drawing per article, built with CSS from the subject of the article. They
// carry numbers and symbols instead of words, so one drawing serves every language.
// At rest a drawing shows its finished picture; while the card is hovered the
// "is-playing" class (set by BlogCover) plays it from the start.
// To give a new article its drawing, add its slug here.
const s = styles;

const Bar = () => (
  <span className={s.bar}>
    <i />
    <i />
    <i />
  </span>
);

/** From counter to screen: the order that used to be taken at the counter arrives through a site. */
function CounterToScreen() {
  return (
    <>
      <span className={s.counterTop} />
      <span className={s.cup}>
        <i />
      </span>
      <span className={clsx(s.card, s.cafeWindow)}>
        <Bar />
        <span className={s.cafeBody}>
          <i className={s.strong} style={{ width: "52%" }} />
          <i style={{ width: "82%" }} />
          <i style={{ width: "64%" }} />
          <span className={s.cafeButton} />
        </span>
      </span>
      <span className={clsx(s.chip, s.cafeChipOrder)}>+1</span>
      <span className={clsx(s.chip, s.cafeChipOpen)}>24/7</span>
    </>
  );
}

/** Seven things a local site needs: seven boxes ticked one by one. */
export const POST_SCENES: Record<string, ReactNode> = {
  "from-counter-to-screen": <CounterToScreen />,
};
