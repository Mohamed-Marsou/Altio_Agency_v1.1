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

test("an email link adds the page and opens Gmail on a computer", async ({ page, context, isMobile }) => {
  await context.route("https://mail.google.com/**", (route) => route.fulfill({ body: "gmail" }));
  await page.goto("/en/services/");
  const link = page.locator('footer a[href^="mailto:"]');
  // Phones keep the mail app: stop the browser from leaving the page there.
  await link.evaluate((a) => a.addEventListener("click", (event) => event.preventDefault()));
  const popup = isMobile ? null : context.waitForEvent("page");
  await link.click();
  expect(decodeURIComponent((await link.getAttribute("href")) ?? "")).toContain("Ref: footer-email · /en/services/");
  if (popup) {
    const gmail = new URL((await popup).url());
    expect(gmail.hostname).toBe("mail.google.com");
    expect(gmail.searchParams.get("to")).toBe(emails[0]);
    expect(gmail.searchParams.get("body")).toContain("Ref: footer-email");
  }
});
