// Phone numbers and emails of the site (src/content/shared/site.json).
//   npm run contacts                                  list them
//   npm run contacts -- add phone "+212 6 11 22 33 44"
//   npm run contacts -- add email hello@altioagency.com
//   npm run contacts -- primary phone 212611223344    buttons and forms use it
//   npm run contacts -- remove email hello@altioagency.com
// Then commit and push: the site is rebuilt with the new list.
import { readFileSync, writeFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const FILE = path.join(path.dirname(fileURLToPath(import.meta.url)), "../src/content/shared/site.json");

const KINDS = {
  phone: {
    list: "phones",
    key: "number",
    clean: (value) => value.replace(/\D/g, ""),
    valid: (number) => /^[1-9]\d{9,14}$/.test(number),
    make: (value, number) => ({ number, display: value.trim().startsWith("+") ? value.trim() : `+${number}` }),
  },
  email: {
    list: "emails",
    key: "address",
    clean: (value) => value.trim().toLowerCase(),
    valid: (address) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(address),
    make: (_value, address) => ({ address }),
  },
};

/** Returns a new site object with the change applied. Throws a readable message. */
export function changeContacts(site, action, kind, value = "") {
  const type = KINDS[kind];
  if (!type) throw new Error('Say "phone" or "email".');
  const id = type.clean(value);
  if (!type.valid(id)) throw new Error(`"${value}" is not a valid ${kind}${kind === "phone" ? " (write it with the country code)" : ""}.`);
  const list = site[type.list];
  const found = list.find((item) => item[type.key] === id);
  let next;
  if (action === "add") {
    if (found) throw new Error(`This ${kind} is already in the list.`);
    next = [...list, { ...type.make(value, id), primary: list.length === 0 }];
  } else {
    if (!found) throw new Error(`This ${kind} is not in the list.`);
    if (action === "primary") next = list.map((item) => ({ ...item, primary: item === found }));
    else if (action === "remove") {
      if (found.primary) throw new Error(`This is the primary ${kind}. Make another one primary first.`);
      next = list.filter((item) => item !== found);
    } else throw new Error('Use "add", "remove" or "primary".');
  }
  return { ...site, [type.list]: next };
}

function main([action, kind, ...rest]) {
  let site = JSON.parse(readFileSync(FILE, "utf8"));
  if (action && action !== "list") {
    site = changeContacts(site, action, kind, rest.join(" "));
    writeFileSync(FILE, `${JSON.stringify(site, null, 2)}\n`);
  }
  for (const phone of site.phones) console.log(`phone  ${phone.display}  (${phone.number})${phone.primary ? "  PRIMARY" : ""}`);
  for (const email of site.emails) console.log(`email  ${email.address}${email.primary ? "  PRIMARY" : ""}`);
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  try {
    main(process.argv.slice(2));
  } catch (error) {
    console.error(error.message);
    process.exit(1);
  }
}
