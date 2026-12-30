import { describe, expect, it } from "vitest";
import site from "../src/content/shared/site.json";
import { changeContacts } from "./contacts.mjs";

describe("contact list", () => {
  it("has exactly one primary phone and one primary email", () => {
    expect(site.phones.filter((p) => p.primary)).toHaveLength(1);
    expect(site.emails.filter((e) => e.primary)).toHaveLength(1);
  });

  it("adds, makes primary and removes", () => {
    let next = changeContacts(site, "add", "phone", "+212 6 11 22 33 44");
    expect(next.phones.at(-1)).toEqual({ number: "212611223344", display: "+212 6 11 22 33 44", primary: false });
    next = changeContacts(next, "primary", "phone", "212611223344");
    expect(next.phones.filter((p: { primary: boolean }) => p.primary).map((p: { number: string }) => p.number)).toEqual(["212611223344"]);
    next = changeContacts(next, "remove", "phone", site.phones[0]!.number);
    expect(next.phones).toHaveLength(1);
  });

  it("never removes the primary one and refuses bad values", () => {
    expect(() => changeContacts(site, "remove", "email", site.emails[0]!.address)).toThrow(/primary/);
    expect(() => changeContacts(site, "add", "email", "not-an-email")).toThrow(/valid/);
    expect(() => changeContacts(site, "add", "phone", "0611")).toThrow(/valid/);
  });
});
