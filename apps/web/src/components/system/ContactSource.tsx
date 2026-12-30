"use client";

import { useEffect } from "react";

// Every contact link already says which button it is ("Ref: footer"). At click
// time this adds the page the visitor was on: "Ref: footer · /fr/services/".
export default function ContactSource() {
  useEffect(() => {
    const addPage = (event: Event) => {
      const link = (event.target as Element | null)?.closest?.<HTMLAnchorElement>('a[href^="https://wa.me/"], a[href^="mailto:"]');
      if (!link) return;
      const url = new URL(link.href);
      const key = url.protocol === "mailto:" ? "body" : "text";
      const message = url.searchParams.get(key);
      const path = window.location.pathname;
      if (!message?.includes("Ref: ") || message.endsWith(path)) return;
      const next = encodeURIComponent(`${message} · ${path}`);
      link.href = link.href.replace(new RegExp(`([?&]${key}=)[^&]*`), `$1${next}`);
    };
    // Capture phase, so the address is ready before the browser follows it.
    const events = ["click", "auxclick", "contextmenu"];
    events.forEach((name) => document.addEventListener(name, addPage, true));
    return () => events.forEach((name) => document.removeEventListener(name, addPage, true));
  }, []);

  return null;
}
