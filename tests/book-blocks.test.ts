import { describe, expect, it } from "vitest";
import { ALL_CHAPTERS } from "@/content/book";
import { CHAPTER_BLOCKS, chapterHolds } from "@/content/book-blocks";

describe("chapter blocks", () => {
  it("covers every chapter of the book and nothing else", () => {
    expect(Object.keys(CHAPTER_BLOCKS).sort()).toEqual(ALL_CHAPTERS.map((c) => c.id).sort());
  });

  it("uses only the six known letters, each at most once", () => {
    for (const [id, blocks] of Object.entries(CHAPTER_BLOCKS)) {
      expect(blocks, id).toMatch(/^w?p?m?r?d?x?$/);
    }
  });

  it("matches the counts published on the chapters page", () => {
    const count = (k: string) => Object.values(CHAPTER_BLOCKS).filter((b) => b.includes(k)).length;
    expect({ m: count("m"), r: count("r"), d: count("d"), x: count("x") }).toEqual({ m: 44, r: 37, d: 25, x: 7 });
  });

  it("only promises what the page has", () => {
    expect(chapterHolds("4.1")).toBe("the exact words, the weak version beside the good one and the mistake to avoid");
    expect(chapterHolds("1.1")).toBe("the research behind it");
    expect(chapterHolds("12.3")).toBe("the mistake to avoid and a drill to do today");
    expect(chapterHolds("12.3")).not.toContain("exact words");
    expect(chapterHolds("10.6")).toBe("the whole playbook for this situation");
  });
});
