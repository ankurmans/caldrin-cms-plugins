import type { Block, Content, Link } from "./checks";

/** @public */
export type FieldConfig = {
  /** Dot path to the title, e.g. "seo.metaTitle". Detected when left out. */
  title?: string;
  description?: string;
  slug?: string;
  /** The Portable Text field holding the body. Detected when left out. */
  body?: string;
};

type Doc = Record<string, unknown>;
type Span = { _type?: string; text?: string; marks?: string[] };
type MarkDef = { _key?: string; _type?: string; href?: string };
type PtBlock = {
  _type?: string;
  style?: string;
  listItem?: string;
  children?: Span[];
  markDefs?: MarkDef[];
  alt?: string;
  asset?: { _ref?: string };
};

const get = (doc: Doc, path: string): unknown =>
  path.split(".").reduce<unknown>(
    (value, key) => (value && typeof value === "object" ? (value as Doc)[key] : undefined),
    doc,
  );

const firstString = (doc: Doc, paths: string[]) => {
  for (const path of paths) {
    const value = get(doc, path);
    if (typeof value === "string") return value;
  }
  return undefined;
};

const isPortableText = (value: unknown): value is PtBlock[] =>
  Array.isArray(value) && value.some((item) => (item as PtBlock)?._type === "block");

function findBody(doc: Doc, path?: string): PtBlock[] {
  if (path) {
    const value = get(doc, path);
    return isPortableText(value) ? value : [];
  }
  for (const key of ["body", "content", "text", "article"])
    if (isPortableText(doc[key])) return doc[key] as PtBlock[];
  for (const value of Object.values(doc)) if (isPortableText(value)) return value;
  return [];
}

/** @public */
export function extractContent(doc: Doc, fields: FieldConfig = {}): Content {
  const blocks: Block[] = [];
  const links: Link[] = [];

  for (const block of findBody(doc, fields.body)) {
    if (block._type === "block") {
      const spans = block.children ?? [];
      const text = spans.map((s) => s.text ?? "").join("");
      const heading = /^h([1-6])$/.exec(block.style ?? "");
      if (heading) blocks.push({ kind: "heading", level: Number(heading[1]), text });
      else if (text.trim()) blocks.push({ kind: "paragraph", text });

      const hrefs = new Map(
        (block.markDefs ?? [])
          .filter((m) => m._key && typeof m.href === "string")
          .map((m) => [m._key as string, m.href as string]),
      );
      for (const span of spans)
        for (const mark of span.marks ?? []) {
          const href = hrefs.get(mark);
          if (href) links.push({ href, text: span.text ?? "" });
        }
    } else if (block._type === "image" || block.asset?._ref?.startsWith("image-")) {
      blocks.push({ kind: "image", alt: typeof block.alt === "string" ? block.alt : "" });
    }
  }

  const slugValue = get(doc, fields.slug ?? "slug");
  const slug =
    typeof slugValue === "string"
      ? slugValue
      : slugValue && typeof slugValue === "object"
        ? String((slugValue as Doc).current ?? "")
        : undefined;

  return {
    title: fields.title
      ? firstString(doc, [fields.title])
      : firstString(doc, ["seo.metaTitle", "seo.title", "seoTitle", "metaTitle", "title", "name"]),
    description: fields.description
      ? firstString(doc, [fields.description])
      : firstString(doc, [
          "seo.metaDescription",
          "seo.description",
          "metaDescription",
          "description",
          "excerpt",
          "summary",
        ]),
    slug,
    blocks,
    links,
  };
}
