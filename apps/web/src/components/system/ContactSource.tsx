"use client";

import { useEffect } from "react";
import { captureLead, flushLeads, newLeadId } from "@/lib/leads/capture";

// Two jobs for every contact link on the site, at click time:
// 1. add the page the visitor was on: "Ref: footer · /fr/services/";
// 2. for email links on a computer, open Gmail with the message written. A
//    computer with no mail app does nothing at all with a mailto link. Phones
//    keep the mailto link, which opens their mail app directly.
export default function ContactSource() {
  useEffect(() => {
    const handle = (event: Event) => {
      const link = (event.target as Element | null)?.closest?.<HTMLAnchorElement>('a[href^="https://wa.me/"], a[href^="mailto:"]');
      if (!link) return;
      const url = new URL(link.href);
      const isMail = url.protocol === "mailto:";
      const key = isMail ? "body" : "text";
      let message = url.searchParams.get(key);
      const path = window.location.pathname;
      if (message?.includes("Ref: ") && !message.endsWith(path)) {
        message = `${message} · ${path}`;
        link.href = link.href.replace(new RegExp(`([?&]${key}=)[^&]*`), `$1${encodeURIComponent(message)}`);
      }
      // Which button was used, for the sheet. No personal data; separate from the link.
      if (event.type === "click" && url.pathname !== "/") {
        captureLead({
          id: newLeadId(),
          kind: "click",
          channel: isMail ? "email" : "whatsapp",
          button: message?.match(/Ref: ([\w-]+)/)?.[1],
          page: path,
          language: document.documentElement.lang,
        });
      }
      if (!isMail || event.type !== "click" || window.matchMedia("(pointer: coarse)").matches) return;
      const query = new URLSearchParams({
        view: "cm",
        fs: "1",
        to: decodeURIComponent(url.pathname),
        su: url.searchParams.get("subject") ?? "",
        body: message ?? "",
      });
      event.preventDefault();
      window.open(`https://mail.google.com/mail/?${query}`, "_blank", "noopener,noreferrer");
    };
    // Capture phase, so the address is ready before the browser follows it.
    const events = ["click", "auxclick", "contextmenu"];
    events.forEach((name) => document.addEventListener(name, handle, true));
    flushLeads();
    window.addEventListener("online", flushLeads);
    return () => {
      events.forEach((name) => document.removeEventListener(name, handle, true));
      window.removeEventListener("online", flushLeads);
    };
  }, []);

  return null;
}
