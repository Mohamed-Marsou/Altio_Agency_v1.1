// Every phone number and email of the agency lives in content/shared/site.json
// (edit it with `npm run contacts`). The PRIMARY one of each kind is what every
// button and form uses; the others are only shown as extra ways to reach us.
import site from "@/content/shared/site.json";

export type Phone = { number: string; display: string; primary: boolean };
export type Email = { address: string; primary: boolean };

const phones: Phone[] = site.phones;
const emails: Email[] = site.emails;

export const primaryPhone: Phone = phones.find((p) => p.primary) ?? phones[0]!;
export const primaryEmail: Email = emails.find((e) => e.primary) ?? emails[0]!;
export const otherPhones: Phone[] = phones.filter((p) => p !== primaryPhone);
export const otherEmails: Email[] = emails.filter((e) => e !== primaryEmail);

// The last line of every message, so we know which button the visitor used.
export const withRef = (message: string, ref: string) => `${message}\n\nRef: ${ref}`;

export const whatsappLink = (message: string, ref: string, number = primaryPhone.number) =>
  `https://wa.me/${number}?text=${encodeURIComponent(withRef(message, ref))}`;

export const emailLink = (subject: string, message: string, ref: string, address = primaryEmail.address) =>
  `mailto:${address}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(withRef(message, ref))}`;
