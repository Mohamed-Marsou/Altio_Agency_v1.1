import styles from "./ClientStories.module.scss";

// Drawings of an outdated website, not a real one: the "before" of the comparison,
// one page per thing compared. They are pictures (hidden from screen readers by
// their parent), so their English words are part of them.
const PAGES = [
  <>
    <div key="slider" className={styles.oldSiteSlider}>
      [ slider image is loading... ]
    </div>
    <div key="side" className={styles.oldSiteSide}>
      <b>Recent Posts</b>
      <br />
      Hello world!
      <br />
      Our new office
      <br />
      <b>Archives</b>
      <br />
      March 2019
      <br />
      June 2018
      <br />
      <b>Meta</b>
      <br />
      Log in
    </div>
    <div key="post" className={styles.oldSitePost}>
      <b>Hello world!</b>
      <br />
      Welcome to our website. We are the best agency. For more information please contact us by e-mail. <u>Read more »</u>
      <br />
      <br />
      <i>Posted on March 3, 2019 · Uncategorized · 0 comments</i>
    </div>
  </>,
  <div key="search" className={styles.oldPage}>
    <h4>Looking for a property?</h4>
    Please send us an e-mail with the city, the type of property, your budget and the number of rooms. Our secretary will answer
    as soon as possible.
    <br />
    <br />
    <u>contact@agency-example.ma</u>
    <em>* Messages received at the weekend are read the following week.</em>
  </div>,
  <div key="listings" className={styles.oldPage}>
    <h4>Our properties</h4>
    <table>
      <tbody>
        {["0417 · Apt · 2R · see agency", "0398 · Villa · price on request", "0372 · Studio · no photo", "0355 · Land · call us"].map(
          (line) => (
            <tr key={line}>
              <td>REF {line}</td>
              <td>[ photo not available ]</td>
            </tr>
          ),
        )}
      </tbody>
    </table>
    <em>Page 1 of 14 · Last updated 2019</em>
  </div>,
  <div key="owners" className={styles.oldPage}>
    <h4>Services</h4>
    We offer many services: sale, rental, management, advice and others.
    <br />
    Owners wishing to sell are invited to visit our office during opening hours with all documents.
    <br />
    <br />
    <u>Download the form (form.doc)</u>
    <em>Error 404: the file was not found.</em>
  </div>,
];

export default function OldSite({ page }: { page: number }) {
  return (
    <div className={styles.oldSite} dir="ltr" lang="en">
      <div className={styles.oldSiteTop}>Welcome, admin · Just another website</div>
      <div className={styles.oldSiteBanner}>★ Best Real Estate Agency ★</div>
      <div className={styles.oldSiteMenu}>HOME ABOUT PROPERTIES SERVICES BLOG CONTACT</div>
      {PAGES[page]}
    </div>
  );
}
