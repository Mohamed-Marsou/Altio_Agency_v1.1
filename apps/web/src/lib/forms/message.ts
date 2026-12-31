// The text a form writes for WhatsApp: a short title, then one plain sentence.
// The sentences are in the content files, with {name}-style gaps.

export const fillGaps = (text: string, values: Record<string, string | undefined>) =>
  text.replace(/\{(\w+)\}/g, (_, key: string) => values[key] ?? "");

/** Ends with ":" and the visitor's own words when there are any, else with "." */
export function leadMessage(title: string, parts: (string | false | undefined)[], details?: string): string {
  const sentence = parts.filter(Boolean).join("");
  return `${title}\n\n${sentence}${details ? `:\n${details}` : "."}`;
}
