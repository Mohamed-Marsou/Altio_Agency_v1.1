import type { Post } from "@/lib/content";
import Link from "@/components/ui/LocaleLink/LocaleLink";
import BlogCover from "./BlogCover";
import styles from "./PostArticle.module.scss";

// Turns the list of blocks in posts.json into HTML: paragraphs, h2 headings
// (with ids, for the table of contents), a big pull quote, a tick-list callout
// and a figure. Server component. Content is plain text (no HTML), so it needs
// no sanitising.
// Inside a paragraph, "**bold**" and "[text](https://address)" or "[text](/site/path/)" are
// understood. Nothing else is: the text is never turned into raw HTML.
const INLINE = /(\*\*[^*]+\*\*|\[[^\]]+\]\((?:https:\/\/|\/)[^)\s]+\))/g;

function renderInline(text: string) {
  return text.split(INLINE).map((part, index) => {
    if (part.startsWith("**") && part.endsWith("**")) return <strong key={index}>{part.slice(2, -2)}</strong>;
    const link = /^\[([^\]]+)\]\(([^)]+)\)$/.exec(part);
    if (!link) return part;
    const [, label, href] = link as unknown as [string, string, string];
    return href.startsWith("http") ? (
      <a key={index} href={href} target="_blank" rel="noopener noreferrer">
        {label}
      </a>
    ) : (
      <Link key={index} href={href}>
        {label}
      </Link>
    );
  });
}

// The block shapes in posts.json, read loosely: which fields exist depends on the type.
type Block = { type: string; text?: string; id?: string; title?: string; caption?: string; items?: unknown[] };

export default function PostArticle({ post }: { post: Post }) {
  return (
    <div className={styles.postArticle}>
      {post.body.map((raw, index) => {
        const block = raw as Block;
        switch (block.type) {
          case "h2":
            return (
              <h2 key={index} id={block.id} className={styles.postArticleHeading}>
                {block.text}
              </h2>
            );
          case "quote":
            return (
              <blockquote key={index} className={styles.postArticleQuote}>
                {block.text}
              </blockquote>
            );
          case "callout":
            return (
              <aside key={index} className={styles.postArticleCallout}>
                <p>{block.title}</p>
                <ul>
                  {(block.items as string[] | undefined)?.map((item) => (
                    <li key={item}>{item}</li>
                  ))}
                </ul>
              </aside>
            );
          case "links":
            return (
              <aside key={index} className={`${styles.postArticleCallout} ${styles.postArticleLinks}`}>
                <p>{block.title}</p>
                <ul>
                  {(block.items as { text: string; href: string }[] | undefined)?.map((item) => (
                    <li key={item.href}>
                      {item.href.startsWith("http") ? (
                        <a href={item.href} target="_blank" rel="noopener noreferrer">
                          {item.text}
                        </a>
                      ) : (
                        <Link href={item.href}>{item.text}</Link>
                      )}
                    </li>
                  ))}
                </ul>
              </aside>
            );
          case "figure":
            return (
              <figure key={index} className={styles.postArticleFigure}>
                <BlogCover kind={post.category} slug={post.slug} />
                <figcaption>{block.caption}</figcaption>
              </figure>
            );
          default:
            return <p key={index}>{renderInline(String(block.text ?? ""))}</p>;
        }
      })}
    </div>
  );
}
