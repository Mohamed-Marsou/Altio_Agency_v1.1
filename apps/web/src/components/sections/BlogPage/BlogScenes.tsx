import clsx from "clsx";
import type { CSSProperties, ReactNode } from "react";
import styles from "./BlogScenes.module.scss";

// One drawing per article, built with CSS from the subject of the article. They
// carry numbers and symbols instead of words, so one drawing serves every language.
// At rest a drawing shows its finished picture; while the card is hovered the
// "is-playing" class (set by BlogCover) plays it from the start.
// To give a new article its drawing, add its slug here.
const s = styles;
const at = (i: number): CSSProperties => ({ "--i": i }) as CSSProperties;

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
function Checklist() {
  return (
    <>
      <span className={clsx(s.card, s.listCard)}>
        <i className={s.strong} style={{ width: "46%", height: "5cqh" }} />
        {[78, 64, 86, 58, 72, 66, 80].map((width, index) => (
          <span key={index} className={s.listRow} style={at(index)}>
            <i className={s.listBox} />
            <i className={s.listLine} style={{ width: `${width}%` }} />
          </span>
        ))}
      </span>
      <span className={clsx(s.chip, s.listChip)}>7/7</span>
    </>
  );
}

/** Google Maps: a pin drops onto a map and the reviews arrive. */
function GoogleMaps() {
  return (
    <>
      <span className={clsx(s.card, s.mapCard)}>
        <i className={s.mapRoadA} />
        <i className={s.mapRoadB} />
        <i className={s.mapBlock} />
        <span className={s.pinRipple} />
        <span className={s.pinRipple} style={{ animationDelay: "0.5s" }} />
        <span className={s.pin} />
      </span>
      <span className={clsx(s.card, s.mapResult)}>
        <i className={s.strong} style={{ width: "50%" }} />
        <span className={s.stars}>
          {[0, 1, 2, 3, 4].map((index) => (
            <b key={index} style={at(index)}>
              ★
            </b>
          ))}
        </span>
      </span>
      <span className={clsx(s.chip, s.mapChip)}>4.8</span>
    </>
  );
}

/** Clothes online: sizes, a price, and the parcel arriving with cash on delivery. */
function ClothesShop() {
  return (
    <>
      <span className={clsx(s.card, s.shopCard)}>
        <span className={s.shirtWrap}>
          <i className={s.shirt} />
        </span>
        <span className={s.sizes}>
          {["S", "M", "L", "XL"].map((size, index) => (
            <b key={size} style={at(index)}>
              {size}
            </b>
          ))}
        </span>
        <span className={s.shopBuy} />
      </span>
      <span className={clsx(s.chip, s.shopPrice)}>320 MAD</span>
      <span className={s.truck}>
        <i className={s.truckBox} />
        <i className={s.truckCab} />
        <i className={s.truckWheel} style={{ insetInlineStart: "16%" }} />
        <i className={s.truckWheel} style={{ insetInlineStart: "68%" }} />
      </span>
      <span className={clsx(s.chip, s.shopCod)}>COD</span>
    </>
  );
}

/** A spreadsheet stops being enough: clashing cells become a dashboard. */
function SheetToDashboard() {
  return (
    <>
      <span className={clsx(s.card, s.sheet)}>
        {Array.from({ length: 16 }, (_, index) => (
          <i key={index} className={clsx(s.cell, (index === 5 || index === 6) && s.cellClash)} />
        ))}
      </span>
      <span className={s.sheetArrow} />
      <span className={clsx(s.card, s.dash)}>
        <i className={s.strong} style={{ width: "50%" }} />
        <span className={s.dashBars}>
          {[34, 52, 44, 74, 100].map((height, index) => (
            <b key={index} style={{ ...at(index), height: `${height}%` }} />
          ))}
        </span>
      </span>
      <span className={clsx(s.chip, s.sheetChip)}>2×</span>
    </>
  );
}

/** Design before build: a wireframe on a desktop and a phone that fills with colour and gets approved. */
function DesignFirst() {
  return (
    <>
      <span className={clsx(s.card, s.wireDesk)}>
        <Bar />
        <span className={s.wireBody}>
          <i className={s.wireBlock} style={{ ...at(0), height: "34%" }} />
          <span className={s.wireRow}>
            <i className={s.wireBlock} style={at(1)} />
            <i className={s.wireBlock} style={at(2)} />
            <i className={s.wireBlock} style={at(3)} />
          </span>
        </span>
      </span>
      <span className={clsx(s.card, s.wirePhone)}>
        <i className={s.wireBlock} style={{ ...at(4), height: "30%" }} />
        <i className={s.wireBlock} style={{ ...at(5), height: "18%" }} />
        <i className={s.wireBlock} style={{ ...at(6), height: "18%" }} />
      </span>
      <span className={s.wireCursor} />
      <span className={clsx(s.chip, s.wireChip)}>✓</span>
    </>
  );
}

/** Template or custom: the same tiles on one side, a layout of its own on the other. */
function TemplateOrCustom() {
  return (
    <>
      <span className={clsx(s.card, s.splitCard)}>
        <span className={s.splitSame}>
          {Array.from({ length: 6 }, (_, index) => (
            <i key={index} style={at(index)} />
          ))}
        </span>
        <span className={s.splitOwn}>
          <i className={s.ownA} style={at(1)} />
          <i className={s.ownB} style={at(2)} />
          <i className={s.ownC} style={at(3)} />
          <i className={s.ownD} style={at(4)} />
        </span>
        <span className={s.splitHandle}>
          <b />
        </span>
      </span>
      <span className={clsx(s.chip, s.splitChipSame)}>=</span>
      <span className={clsx(s.chip, s.splitChipOwn)}>★</span>
    </>
  );
}

/** A short brief: five questions answered one line at a time. */
function Brief() {
  return (
    <>
      <span className={clsx(s.card, s.briefCard)}>
        <i className={s.strong} style={{ width: "44%", height: "5cqh" }} />
        {[72, 58, 80, 50, 66].map((width, index) => (
          <span key={index} className={s.briefRow} style={at(index)}>
            <b>{index + 1}</b>
            <i className={s.briefLine} style={{ width: `${width}%` }} />
          </span>
        ))}
      </span>
      <span className={s.pencil} />
      <span className={clsx(s.chip, s.briefChip)}>5/5</span>
    </>
  );
}

export const POST_SCENES: Record<string, ReactNode> = {
  "from-counter-to-screen": <CounterToScreen />,
  "local-business-website-checklist": <Checklist />,
  "show-up-on-google-maps": <GoogleMaps />,
  "selling-clothes-online-morocco": <ClothesShop />,
  "when-a-spreadsheet-stops-being-enough": <SheetToDashboard />,
  "design-before-build": <DesignFirst />,
  "template-or-custom-website": <TemplateOrCustom />,
  "write-a-website-brief": <Brief />,
};
