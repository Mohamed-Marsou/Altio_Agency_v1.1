import { expect, test } from "@playwright/test";
import site from "../../src/content/shared/site.json";

const phones = site.phones.map((p) => p.number);
const emails = site.emails.map((e) => e.address);

test("every contact link on every page has a real number and a written message", async ({ page, request }) => {
  test.setTimeout(240_000);
  const sitemap = await (await request.get("/sitemap.xml")).text();
  const paths = [...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => new URL(m[1]!).pathname);
  expect(paths.length).toBeGreaterThan(40);
  const bad: string[] = [];
  for (const path of [...paths, "/en/no-such-page/"]) {
    const html = await (await request.get(path)).text();
    await page.setContent(html.replace(/<script[\s\S]*?<\/script>/g, ""), { waitUntil: "domcontentloaded" });
    const links = await page.locator("a").evaluateAll((all) => all.map((a) => a.getAttribute("href") ?? ""));
    for (const href of links) {
      const fail = () => bad.push(`${path}: "${href.slice(0, 90)}"`);
      if (!href || href === "#") fail();
      else if (href.startsWith("https://wa.me/")) {
        const url = new URL(href);
        // wa.me/?text= without a number is "share this article with a friend".
        if (url.pathname !== "/" && (!phones.includes(url.pathname.slice(1)) || !url.searchParams.get("text")?.includes("Ref: "))) fail();
      } else if (href.startsWith("mailto:")) {
        const url = new URL(href);
        if (!emails.includes(url.pathname) || !url.searchParams.get("body")?.includes("Ref: ")) fail();
      } else if (href.startsWith("tel:")) fail();
    }
  }
  expect(bad).toEqual([]);
});

test("a click adds the page to the reference", async ({ page }) => {
  await page.goto("/en/services/");
  const link = page.locator('footer a[href^="mailto:"]');
  await link.evaluate((a) => a.addEventListener("click", (event) => event.preventDefault()));
  await link.click();
  expect(decodeURIComponent((await link.getAttribute("href")) ?? "")).toContain("Ref: footer-email · /en/services/");
});
