import { expect, it } from "vitest";
import { extractContent } from "./extract";

it("reads SEO fields, Portable Text headings, links and images", () => {
  const content = extractContent({
    title: "Page title",
    seo: { metaTitle: "SEO title", metaDescription: "SEO description" },
    slug: { current: "my-page" },
    body: [
      { _type: "block", style: "h2", children: [{ text: "Section" }] },
      {
        _type: "block",
        style: "normal",
        markDefs: [{ _key: "l1", _type: "link", href: "https://example.com" }],
        children: [{ text: "Read " }, { text: "the guide", marks: ["l1"] }],
      },
      { _type: "image", asset: { _ref: "image-abc" } },
    ],
  });
  expect(content.title).toBe("SEO title");
  expect(content.description).toBe("SEO description");
  expect(content.slug).toBe("my-page");
  expect(content.blocks).toEqual([
    { kind: "heading", level: 2, text: "Section" },
    { kind: "paragraph", text: "Read the guide" },
    { kind: "image", alt: "" },
  ]);
  expect(content.links).toEqual([{ href: "https://example.com", text: "the guide" }]);
});
