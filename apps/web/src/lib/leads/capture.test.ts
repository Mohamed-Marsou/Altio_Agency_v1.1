import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { captureLead, flushLeads } from "./capture";

const URL_OK = "https://script.google.com/macros/s/test/exec";
const lead = { id: "lead-0000001", kind: "lead" as const, status: "incomplete" as const, name: "Sara", phone: "0612345678", page: "/en/contact/", language: "en" };
const waiting = () => JSON.parse(window.localStorage.getItem("altio-outbox") ?? "[]") as { id: string }[];

describe("saving leads", () => {
  beforeEach(() => {
    vi.useFakeTimers();
    vi.stubEnv("NEXT_PUBLIC_LEADS_URL", URL_OK);
    window.localStorage.clear();
  });
  afterEach(() => {
    vi.useRealTimers();
    vi.unstubAllEnvs();
    vi.unstubAllGlobals();
  });

  it("sends the answers and forgets them once the sheet says ok", async () => {
    const send = vi.fn(async () => new Response("ok"));
    vi.stubGlobal("fetch", send);
    captureLead(lead);
    await vi.runAllTimersAsync();
    expect(send).toHaveBeenCalledTimes(1);
    const [url, options] = send.mock.calls[0] as unknown as [string, RequestInit];
    expect(url).toBe(URL_OK);
    expect(JSON.parse(String(options.body))).toMatchObject({ name: "Sara", phone: "0612345678", status: "incomplete" });
    expect(waiting()).toHaveLength(0);
  });

  it("retries, keeps the lead when everything fails, and sends it on a later visit", async () => {
    const send = vi.fn(async (): Promise<Response> => {
      throw new TypeError("offline");
    });
    vi.stubGlobal("fetch", send);
    expect(() => captureLead(lead)).not.toThrow();
    await vi.runAllTimersAsync();
    expect(send).toHaveBeenCalledTimes(4);
    expect(waiting()).toHaveLength(1);

    send.mockImplementation(async () => new Response("ok"));
    flushLeads();
    await vi.runAllTimersAsync();
    expect(waiting()).toHaveLength(0);
  });

  it("keeps only the latest version of one form's answers", async () => {
    vi.stubGlobal("fetch", vi.fn(async () => new Response("error", { status: 500 })));
    captureLead(lead);
    captureLead({ ...lead, status: "sent", business: "Cafe" });
    expect(waiting()).toHaveLength(1);
    expect(waiting()[0]).toMatchObject({ status: "sent", business: "Cafe" });
    await vi.runAllTimersAsync();
  });

  it("does nothing until the sheet address is set, or for another address", () => {
    const send = vi.fn();
    vi.stubGlobal("fetch", send);
    vi.stubEnv("NEXT_PUBLIC_LEADS_URL", "https://evil.example/collect");
    captureLead(lead);
    expect(send).not.toHaveBeenCalled();
    expect(waiting()).toHaveLength(0);
  });
});
