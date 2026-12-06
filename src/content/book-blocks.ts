/*
 * What each chapter's page holds besides its main text and its closing "The truth" line,
 * counted chapter by chapter from the first-edition manuscript. Chapter cards and the Part 1
 * follow-up email read this, so a card only promises what that page really has.
 *
 *   w  lines to say or send, word for word (a "Say this" block, an example chat, or lines in the text)
 *   p  the weak version beside the good one (two chats side by side, or a table)
 *   m  a "Mistake" block
 *   r  a "The science" block
 *   d  a "Field drill" block
 *   x  a "Red line" block
 *
 * Totals: w 51, p 12, m 44, r 37, d 25, x 7 of 83 chapters.
 */
export const CHAPTER_BLOCKS: Record<string, string> = {
  "1.1": "r", "1.2": "wm", "1.3": "wrd", "1.4": "md", "1.5": "w", "1.6": "wm", "1.7": "rd", "1.8": "r",
  "2.1": "d", "2.2": "r", "2.3": "md", "2.4": "m", "2.5": "mr", "2.6": "wmrd",
  "3.1": "wx", "3.2": "wpr", "3.3": "wrd", "3.4": "wm", "3.5": "wm", "3.6": "mr", "3.7": "wmd", "3.8": "m",
  "4.1": "wpm", "4.2": "mrd", "4.3": "wm", "4.4": "wp", "4.5": "wm", "4.6": "wpmd", "4.7": "wpm", "4.8": "w",
  "5.1": "r", "5.2": "wm", "5.3": "wpmd", "5.4": "wpx", "5.5": "wmr", "5.6": "wmx",
  "6.1": "r", "6.2": "wmr", "6.3": "wp", "6.4": "wx", "6.5": "wmr", "6.6": "wp", "6.7": "md",
  "7.1": "rd", "7.2": "wx", "7.3": "md", "7.4": "wm", "7.5": "wm", "7.6": "rd",
  "8.1": "wmr", "8.2": "wm", "8.3": "wmrd", "8.4": "wmr", "8.5": "wr", "8.6": "", "8.7": "wm",
  "9.1": "wprd", "9.2": "wp", "9.3": "wmr", "9.4": "wm", "9.5": "wmd", "9.6": "mr", "9.7": "wx",
  "10.1": "wrd", "10.2": "wmr", "10.3": "wpr", "10.4": "wdx", "10.5": "mr", "10.6": "",
  "11.1": "r", "11.2": "w", "11.3": "m", "11.4": "wr", "11.5": "", "11.6": "m",
  "12.1": "rd", "12.2": "mr", "12.3": "md", "12.4": "wrd", "12.5": "mr", "12.6": "", "12.7": "rd", "12.8": "wrd",
};

const PHRASES: [string, string][] = [
  ["w", "the exact words"],
  ["p", "the weak version beside the good one"],
  ["m", "the mistake to avoid"],
  ["r", "the research behind it"],
  ["d", "a drill to do today"],
  ["x", "the line you don’t cross"],
];

/** "the exact words, the mistake to avoid and the research behind it": what the rest of a chapter's page holds. */
export function chapterHolds(id: string): string {
  const blocks = CHAPTER_BLOCKS[id] ?? "";
  const parts = PHRASES.filter(([k]) => blocks.includes(k)).map(([, phrase]) => phrase);
  if (!parts.length) return "the whole playbook for this situation";
  if (parts.length === 1) return parts[0];
  return parts.slice(0, -1).join(", ") + " and " + parts[parts.length - 1];
}
