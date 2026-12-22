import { describe, expect, it } from "vitest";
import { runChecks, type Block } from "./checks";

const para = (n: number): Block => ({ kind: "paragraph", text: "word ".repeat(n) });
const status = (id: string, blocks: Block[], extra = {}) =>
  runChecks({ blocks, links: [], ...extra }).find((c) => c.id === id)?.status;

describe("runChecks", () => {
  it("fails a missing title and warns on a long one", () => {
    expect(status("title", [para(10)])).toBe("fail");
    expect(status("title", [para(10)], { title: "x".repeat(70) })).toBe("warn");
    expect(status("title", [para(10)], { title: "A clear page title of fair length" })).toBe("pass");
  });

  it("flags a long opening paragraph", () => {
    expect(status("opening", [para(80)])).toBe("warn");
    expect(status("opening", [para(40), para(300)])).toBe("pass");
  });

  it("asks for H2s on long pages and catches skipped levels", () => {
    expect(status("headings", [para(400)])).toBe("warn");
    expect(
      status("headings", [{ kind: "heading", level: 2, text: "A" }, { kind: "heading", level: 4, text: "B" }, para(400)]),
    ).toBe("warn");
    expect(
      status("headings", [{ kind: "heading", level: 2, text: "A" }, { kind: "heading", level: 3, text: "B" }, para(400)]),
    ).toBe("pass");
  });

  it("counts images without alt text", () => {
    const checks = runChecks({
      blocks: [para(50), { kind: "image", alt: "" }, { kind: "image", alt: "A chart" }],
      links: [],
    });
    expect(checks.find((c) => c.id === "alt")?.detail).toMatch(/^1 of 2/);
  });

  it("warns on vague link text", () => {
    expect(status("links", [para(50)], { links: [{ href: "/a", text: "Click here." }] })).toBe("warn");
    expect(status("links", [para(50)], { links: [{ href: "/a", text: "Pricing for teams" }] })).toBe("pass");
  });

  it("only checks the slug when the document has one", () => {
    expect(status("slug", [para(50)])).toBeUndefined();
    expect(status("slug", [para(50)], { slug: "My_Page" })).toBe("warn");
  });
});
