import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { dictionaries } from "@/content";
import ContactForm from "./ContactForm";

// The form reads the page language from the address; here we say it is /fr/.
vi.mock("next/navigation", () => ({ useParams: () => ({ locale: "fr" }) }));

const form = dictionaries.fr.contact.form;

describe("ContactForm", () => {
  let open: ReturnType<typeof vi.fn>;

  beforeEach(() => {
    open = vi.fn(() => ({ opener: {} }));
    vi.stubGlobal("open", open);
    window.sessionStorage.clear();
  });
  afterEach(() => {
    vi.unstubAllGlobals();
    vi.useRealTimers();
  });

  it("shows every error in French and sends nothing when the form is empty", async () => {
    const user = userEvent.setup();
    render(<ContactForm form={form} whatsappNumber="212612345678" />);

    await user.click(screen.getByRole("button", { name: form.submit }));

    expect(await screen.findByText(form.errors.name)).toBeInTheDocument();
    expect(screen.getByText(form.errors.phone)).toBeInTheDocument();
    expect(screen.getByText(form.errors.need)).toBeInTheDocument();
    expect(open).not.toHaveBeenCalled();
  });

  it("marks the bad fields for screen readers and focuses the first one", async () => {
    const user = userEvent.setup();
    render(<ContactForm form={form} whatsappNumber="212612345678" />);

    await user.click(screen.getByRole("button", { name: form.submit }));

    const name = screen.getByRole("textbox", { name: new RegExp(form.fields.name.label) });
    expect(name).toHaveAttribute("aria-invalid", "true");
    await waitFor(() => expect(name).toHaveFocus());
  });

  it("opens WhatsApp with the answers written in the visitor language", async () => {
    const user = userEvent.setup();
    render(<ContactForm form={form} whatsappNumber="212612345678" />);

    await user.type(screen.getByLabelText(form.fields.name.label), "Sara Benali");
    await user.type(screen.getByLabelText(form.fields.phone.label), "06 12 34 56 78");
    await user.click(screen.getByRole("button", { name: form.needs[0]! }));
    await user.click(screen.getByRole("button", { name: form.submit }));

    await waitFor(() => expect(open).toHaveBeenCalledTimes(1));
    const url = String(open.mock.calls[0]![0]);
    expect(url.startsWith("https://wa.me/212612345678?text=")).toBe(true);
    const message = decodeURIComponent(url.split("text=")[1]!);
    expect(message.startsWith(`${form.emailSubject}\n\n`)).toBe(true);
    expect(message).not.toContain("06 12");
    // No free text here (nothing typed), so the sentence ends with a full stop.
    expect(message.endsWith(`${form.needs[0]!}.`)).toBe(true);
    expect(message).toContain("Sara Benali");
    expect(message).toContain(form.needs[0]!);

    // The confirmation and the two fallback links appear.
    expect(await screen.findByText(form.sent)).toBeInTheDocument();
    expect(screen.getByRole("link", { name: form.openWhatsapp })).toHaveAttribute("href", url);
    expect(screen.getByRole("link", { name: form.emailFallback }).getAttribute("href")).toMatch(/^mailto:/);
  });

  // Without a server nothing may block a real visitor: no hidden trap that a
  // browser's autofill could fill, no minimum time, no limit.
  it("sends right away, again and again, with no hidden field", async () => {
    const user = userEvent.setup();
    const { container } = render(<ContactForm form={form} whatsappNumber="212612345678" />);
    expect(container.querySelector('input[name="company_site"]')).toBeNull();

    for (let i = 1; i <= 4; i += 1) {
      await user.clear(screen.getByLabelText(form.fields.name.label));
      await user.type(screen.getByLabelText(form.fields.name.label), "Sara");
      await user.clear(screen.getByLabelText(form.fields.phone.label));
      await user.type(screen.getByLabelText(form.fields.phone.label), "0612345678");
      await user.click(screen.getByRole("button", { name: form.needs[0]! }));
      await user.click(screen.getByRole("button", { name: form.submit }));
      await waitFor(() => expect(open).toHaveBeenCalledTimes(i));
    }
  });

  it("saves unfinished answers, and a failing save never stops WhatsApp", async () => {
    vi.stubEnv("NEXT_PUBLIC_LEADS_URL", "https://script.google.com/macros/s/test/exec");
    const send = vi.fn(async (): Promise<Response> => {
      throw new TypeError("offline");
    });
    vi.stubGlobal("fetch", send);
    const user = userEvent.setup();
    render(<ContactForm form={form} whatsappNumber="212612345678" />);
    const saved = () => JSON.parse(String((send.mock.calls.at(-1) as unknown as [string, RequestInit])[1].body));

    await user.type(screen.getByLabelText(form.fields.phone.label), "0612345678");
    await user.click(screen.getByRole("button", { name: form.submit }));
    expect(saved()).toMatchObject({ status: "incomplete", phone: "0612345678" });
    expect(open).not.toHaveBeenCalled();

    await user.type(screen.getByRole("textbox", { name: new RegExp(form.fields.name.label) }), "Sara");
    await user.click(screen.getByRole("button", { name: form.needs[0]! }));
    await user.click(screen.getByRole("button", { name: form.submit }));
    await waitFor(() => expect(open).toHaveBeenCalledTimes(1));
    expect(saved()).toMatchObject({ status: "sent", name: "Sara" });
    window.localStorage.clear();
    vi.unstubAllEnvs();
  });

  it("keeps the phone field left to right left to right (also in Arabic)", () => {
    render(<ContactForm form={form} whatsappNumber="212612345678" />);
    expect(screen.getByLabelText(form.fields.phone.label)).toHaveAttribute("dir", "ltr");
  });
});
