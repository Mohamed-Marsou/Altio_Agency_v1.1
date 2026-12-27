import styles from "./ClientStories.module.scss";

// A drawing of a dated website, not a real one: the "before" of the comparison.
// It is a picture (aria-hidden by its parent), so its English words are part of it.
export default function OldSite() {
  return (
    <div className={styles.oldSite} dir="ltr" lang="en">
      <div className={styles.oldSiteTop}>Welcome, admin · Just another website</div>
      <div className={styles.oldSiteBanner}>★ Best Real Estate Agency ★</div>
      <div className={styles.oldSiteMenu}>HOME ABOUT PROPERTIES SERVICES BLOG CONTACT</div>
      <div className={styles.oldSiteSlider}>[ slider image is loading... ]</div>
      <div className={styles.oldSiteSide}>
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
      <div className={styles.oldSitePost}>
        <b>Hello world!</b>
        <br />
        Welcome to our website. We are the best agency. For more information please contact us by e-mail. <u>Read more »</u>
        <br />
        <br />
        <i>Posted on March 3, 2019 · Uncategorized · 0 comments</i>
      </div>
    </div>
  );
}
