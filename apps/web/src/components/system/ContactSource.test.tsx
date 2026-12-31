import { fireEvent, render } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import ContactSource from "./ContactSource";

const WHATSAPP = "https://wa.me/212600000001?text=Hello%0A%0ARef%3A%20footer";
const EMAIL = "mailto:team@example.com?subject=Hi&body=Hello%0A%0ARef%3A%20footer-email";

const draw = () =>
  render(
    <>
      <ContactSource />
      <a href={WHATSAPP}>whatsapp</a>
      <a href={EMAIL}>email</a>
    </>,
  );
// The browser would leave the page: stop it after our own handlers have run.
const click = (link: Element) => {
  link.addEventListener("click", (event) => event.preventDefault(), { once: true });
  fireEvent.click(link);
};
const computer = (coarse: boolean) => vi.stubGlobal("matchMedia", () => ({ matches: coarse }));

describe("contact links", () => {
  afterEach(() => vi.unstubAllGlobals());

  it("adds the page to the reference", () => {
    computer(false);
    const { getByText } = draw();
    click(getByText("whatsapp"));
    expect(decodeURIComponent(getByText("whatsapp").getAttribute("href")!)).toContain(`Ref: footer · ${window.location.pathname}`);
  });

  it("opens Gmail for an email link on a computer", () => {
    computer(false);
    const open = vi.fn();
    vi.stubGlobal("open", open);
    const { getByText } = draw();
    fireEvent.click(getByText("email"));
    const gmail = new URL(String(open.mock.calls[0]![0]));
    expect(gmail.hostname).toBe("mail.google.com");
    expect(gmail.searchParams.get("to")).toBe("team@example.com");
    expect(gmail.searchParams.get("body")).toContain("Ref: footer-email");
  });

  it("leaves the mail app to open on a phone", () => {
    computer(true);
    const open = vi.fn();
    vi.stubGlobal("open", open);
    const { getByText } = draw();
    click(getByText("email"));
    expect(open).not.toHaveBeenCalled();
  });
});
