// Saves what a visitor typed or clicked, so a lead is not lost if they never
// press send in WhatsApp. Until the backend exists the copy goes to a Google
// Sheet (scripts/leads-sheet.gs), whose address is "leadsUrl" in site.json.
//
// Rules: saving is completely separate from reaching us. Nothing here is awaited
// by the page and nothing here can throw, so WhatsApp and email open the same
// way whether the sheet answers or not. What could not be sent stays in this
// browser and is tried again, then removed once the sheet confirms it.
import site from "@/content/shared/site.json";

export type LeadRecord = {
  id: string;
  kind: "lead" | "click";
  form?: string;
  status?: "sent" | "incomplete";
  name?: string;
  phone?: string;
  business?: string;
  need?: string;
  details?: string;
  theirName?: string;
  theirPhone?: string;
  reward?: string;
  channel?: "whatsapp" | "email";
  button?: string;
  page: string;
  language: string;
};

type Entry = LeadRecord & { rev: number };

const OUTBOX = "altio-outbox";
const WAITS_MS = [0, 1500, 6000, 20000];
const KEEP_MS = 7 * 24 * 60 * 60 * 1000;
const MAX_FIELD = 1500;
const MAX_WAITING = 30;
const sending = new Set<string>();

const endpoint = (): string => {
  const url = process.env.NEXT_PUBLIC_LEADS_URL || site.leadsUrl;
  return url.startsWith("https://script.google.com/macros/s/") ? url : "";
};

export const newLeadId = (): string =>
  globalThis.crypto?.randomUUID?.() ?? `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 12)}`;

function read(): Entry[] {
  try {
    const list: unknown = JSON.parse(window.localStorage.getItem(OUTBOX) ?? "[]");
    return Array.isArray(list) ? (list as Entry[]) : [];
  } catch {
    return [];
  }
}

function write(list: Entry[]): void {
  try {
    if (list.length) window.localStorage.setItem(OUTBOX, JSON.stringify(list.slice(-MAX_WAITING)));
    else window.localStorage.removeItem(OUTBOX);
  } catch {
    // storage blocked: the attempts below still run, there is just no memory
  }
}

/** True when the sheet answered: saved ("ok") or refused for good ("rejected"). */
async function post(url: string, entry: Entry): Promise<boolean> {
  const response = await fetch(url, {
    method: "POST",
    // Plain text keeps this a "simple" request, which Apps Script accepts.
    headers: { "Content-Type": "text/plain;charset=utf-8" },
    body: JSON.stringify(entry),
    // Finishes even if the page is left for WhatsApp.
    keepalive: true,
    credentials: "omit",
    referrerPolicy: "no-referrer",
  });
  const answer = (await response.text()).trim();
  return response.ok && (answer === "ok" || answer === "rejected");
}

async function deliver(url: string, entry: Entry): Promise<void> {
  const key = `${entry.id}:${entry.rev}`;
  if (sending.has(key)) return;
  sending.add(key);
  try {
    for (const wait of WAITS_MS) {
      if (wait) await new Promise((resolve) => setTimeout(resolve, wait));
      try {
        if (await post(url, entry)) {
          write(read().filter((other) => !(other.id === entry.id && other.rev <= entry.rev)));
          return;
        }
      } catch {
        // offline or blocked: try again, or on the next visit
      }
    }
  } finally {
    sending.delete(key);
  }
}

/** Keeps a copy and sends it in the background. Returns at once, never throws. */
export function captureLead(record: LeadRecord): void {
  try {
    const url = endpoint();
    if (!url) return;
    const clean = Object.fromEntries(
      Object.entries(record).map(([key, value]) => [key, typeof value === "string" ? value.trim().slice(0, MAX_FIELD) : value]),
    ) as LeadRecord;
    const entry: Entry = { ...clean, rev: Date.now() };
    write([...read().filter((other) => other.id !== entry.id), entry]);
    void deliver(url, entry).catch(() => undefined);
  } catch {
    // saving must never get in the visitor's way
  }
}

/** Sends what is still waiting from earlier (called on each page and when back online). */
export function flushLeads(): void {
  try {
    const url = endpoint();
    if (!url) return;
    const fresh = read().filter((entry) => Date.now() - entry.rev < KEEP_MS);
    write(fresh);
    for (const entry of fresh) void deliver(url, entry).catch(() => undefined);
  } catch {
    // same rule: silent
  }
}
