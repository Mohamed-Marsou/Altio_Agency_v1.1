import { expect, test } from "@playwright/test";
import { open } from "../helpers";

test("dark mode can be switched on and is remembered after a reload", async ({ page }) => {
  await open(page, "/en/");
  await page.evaluate(() => localStorage.removeItem("altio-theme"));
  await page.reload();
  await open(page, "/en/");
  const before = await page.locator("html").getAttribute("data-theme");

  await page.getByRole("button", { name: /Toggle dark mode/ }).first().click();
  const after = await page.locator("html").getAttribute("data-theme");
  expect(after).not.toBe(before);

  await page.reload();
  await expect(page.locator("html")).toHaveAttribute("data-theme", after!);
});

test("the mobile menu opens, closes with Escape and shows the language list", async ({ page, isMobile }) => {
  test.skip(!isMobile, "phone only");
  await open(page, "/en/");
  await page.getByRole("button", { name: "Open menu" }).click();
  await expect(page.getByRole("dialog", { name: "Menu" })).toBeVisible();
  await expect(page.getByRole("button", { name: "العربية" })).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(page.getByRole("dialog", { name: "Menu" })).toBeHidden();
});

test("the mobile menu covers the whole screen and has a close button, even after scrolling", async ({ page, isMobile }) => {
  test.skip(!isMobile, "phone only");
  await open(page, "/en/");
  await page.evaluate(() => window.scrollTo({ top: 900, behavior: "instant" }));
  await page.getByRole("button", { name: "Open menu" }).click();

  const menu = page.getByRole("dialog", { name: "Menu" });
  const viewport = page.viewportSize()!;
  await expect.poll(() => menu.boundingBox()).toEqual({ x: 0, y: 0, ...viewport });

  const close = page.getByRole("button", { name: "Close menu" });
  await expect(close).toBeInViewport();
  await close.click();
  await expect(menu).toBeHidden();
});

test("the blog lists the article and its page opens", async ({ page }) => {
  await open(page, "/en/blog/");
  // The featured article at the top has a heading and a "Read the article" link.
  await expect(page.getByRole("heading", { name: /From counter to screen/ })).toBeVisible();
  await page.getByRole("link", { name: /Read the article/ }).click();
  await expect(page).toHaveURL(/from-counter-to-screen\/$/);
  await expect(page.getByRole("heading", { level: 1 })).toContainText("From counter to screen");
});
