// Shared by the Sanity and Strapi plugins. Edit this file, then run
// `node scripts/sync-core.mjs` to copy it into both packages.

/** @public */
export type Block =
  | { kind: "heading"; level: number; text: string }
  | { kind: "paragraph"; text: string }
  | { kind: "image"; alt: string };

/** @public */
export type Link = { href: string; text: string };

/** @public */
export type Content = {
  title?: string;
  description?: string;
  slug?: string;
  blocks: Block[];
  links: Link[];
};

/** @public */
export type Status = "pass" | "warn" | "fail";

/** @public */
export type Check = { id: string; label: string; status: Status; detail: string };

const words = (text: string) => text.split(/\s+/).filter(Boolean).length;

const VAGUE_ANCHORS = new Set([
  "click here",
  "here",
  "read more",
  "more",
  "this",
  "this link",
  "link",
  "learn more",
]);

function lengthCheck(
  id: string,
  label: string,
  value: string | undefined,
  min: number,
  max: number,
  missing: Status,
  why: string,
): Check {
  const text = value?.trim() ?? "";
  if (!text)
    return { id, label, status: missing, detail: `Not set. ${why}` };
  const n = text.length;
  if (n < min)
    return { id, label, status: "warn", detail: `${n} characters. Aim for ${min} to ${max}. ${why}` };
  if (n > max)
    return { id, label, status: "warn", detail: `${n} characters. Search results usually cut it off after about ${max}.` };
  return { id, label, status: "pass", detail: `${n} characters.` };
}

/** @public */
export function runChecks(content: Content): Check[] {
  const checks: Check[] = [];
  const paragraphs = content.blocks.filter((b) => b.kind === "paragraph");
  const headings = content.blocks.filter(
    (b): b is Extract<Block, { kind: "heading" }> => b.kind === "heading",
  );
  const images = content.blocks.filter(
    (b): b is Extract<Block, { kind: "image" }> => b.kind === "image",
  );
  const totalWords = content.blocks.reduce(
    (sum, b) => sum + (b.kind === "image" ? 0 : words(b.text)),
    0,
  );

  checks.push(
    lengthCheck("title", "Title", content.title, 30, 60, "fail",
      "Search engines and AI assistants show it as the page name."),
  );
  checks.push(
    lengthCheck("description", "Meta description", content.description, 70, 160, "warn",
      "It is the summary shown under the title in search results."),
  );

  if (totalWords === 0)
    checks.push({ id: "length", label: "Body text", status: "fail", detail: "No body text found." });
  else if (totalWords < 300)
    checks.push({ id: "length", label: "Body text", status: "warn",
      detail: `${totalWords} words. Pages under 300 words rarely answer a question fully.` });
  else
    checks.push({ id: "length", label: "Body text", status: "pass", detail: `${totalWords} words.` });

  const first = paragraphs.find((p) => p.text.trim());
  if (first) {
    const n = words(first.text);
    checks.push(
      n > 60
        ? { id: "opening", label: "Opening paragraph", status: "warn",
            detail: `${n} words. Answer the page's main question in the first 40 to 60 words, so it can be quoted on its own.` }
        : { id: "opening", label: "Opening paragraph", status: "pass", detail: `${n} words.` },
    );
  }

  if (totalWords >= 300 && !headings.some((h) => h.level === 2))
    checks.push({ id: "headings", label: "Headings", status: "warn",
      detail: "No H2 headings. Break longer pages into sections with descriptive headings." });
  else {
    let skipped: string | null = null;
    let previous = 1;
    for (const h of headings) {
      if (h.level > previous + 1) {
        skipped = `H${previous} is followed by H${h.level} ("${h.text.slice(0, 40)}")`;
        break;
      }
      previous = h.level;
    }
    if (skipped)
      checks.push({ id: "headings", label: "Headings", status: "warn",
        detail: `${skipped}. Keep heading levels in order.` });
    else if (headings.length)
      checks.push({ id: "headings", label: "Headings", status: "pass",
        detail: `${headings.length} heading${headings.length === 1 ? "" : "s"}, in order.` });
  }

  if (images.length) {
    const missing = images.filter((i) => !i.alt.trim()).length;
    checks.push(
      missing
        ? { id: "alt", label: "Image alt text", status: "warn",
            detail: `${missing} of ${images.length} image${images.length === 1 ? "" : "s"} have no alt text.` }
        : { id: "alt", label: "Image alt text", status: "pass", detail: `All ${images.length} images have alt text.` },
    );
  }

  if (totalWords > 0) {
    const vague = content.links.filter((l) =>
      VAGUE_ANCHORS.has(l.text.trim().toLowerCase().replace(/[.!:]+$/, "")),
    );
    if (!content.links.length)
      checks.push({ id: "links", label: "Links", status: "warn",
        detail: "No links. Link to related pages and to the sources behind your claims." });
    else if (vague.length)
      checks.push({ id: "links", label: "Links", status: "warn",
        detail: `${vague.length} link${vague.length === 1 ? " uses" : "s use"} vague text such as "${vague[0].text.trim()}". Say where the link goes.` });
    else
      checks.push({ id: "links", label: "Links", status: "pass",
        detail: `${content.links.length} link${content.links.length === 1 ? "" : "s"} with descriptive text.` });
  }

  if (content.slug !== undefined) {
    const slug = content.slug.trim();
    if (!slug)
      checks.push({ id: "slug", label: "URL slug", status: "warn", detail: "Not set." });
    else if (/[A-Z_\s]/.test(slug) || slug.length > 75)
      checks.push({ id: "slug", label: "URL slug", status: "warn",
        detail: "Use lowercase words joined by hyphens, under 75 characters." });
    else
      checks.push({ id: "slug", label: "URL slug", status: "pass", detail: slug });
  }

  return checks;
}

/** @public */
export const CALDRIN_URL = "https://caldrin.co/search";
