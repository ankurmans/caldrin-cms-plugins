import type { Block, Content, Link } from "./checks";

type Values = Record<string, unknown>;
type Node = {
  type?: string;
  level?: number;
  text?: string;
  url?: string;
  children?: Node[];
  image?: { alternativeText?: string | null };
};

const get = (values: Values, path: string): unknown =>
  path.split(".").reduce<unknown>(
    (value, key) => (value && typeof value === "object" ? (value as Values)[key] : undefined),
    values,
  );

const firstString = (values: Values, paths: string[]) => {
  for (const path of paths) {
    const value = get(values, path);
    if (typeof value === "string") return value;
  }
  return undefined;
};

const isBlocks = (value: unknown): value is Node[] =>
  Array.isArray(value) &&
  value.length > 0 &&
  value.every((n) => n && typeof n === "object" && typeof (n as Node).type === "string" && Array.isArray((n as Node).children ?? []));

const nodeText = (node: Node): string =>
  node.type === "text" ? (node.text ?? "") : (node.children ?? []).map(nodeText).join("");

function collectLinks(node: Node, links: Link[]) {
  if (node.type === "link" && node.url) links.push({ href: node.url, text: nodeText(node) });
  for (const child of node.children ?? []) collectLinks(child, links);
}

function fromBlocks(nodes: Node[], blocks: Block[], links: Link[]) {
  for (const node of nodes) {
    if (node.type === "heading") blocks.push({ kind: "heading", level: node.level ?? 2, text: nodeText(node) });
    else if (node.type === "image") blocks.push({ kind: "image", alt: node.image?.alternativeText ?? "" });
    else if (node.type === "list")
      for (const item of node.children ?? []) {
        const text = nodeText(item);
        if (text.trim()) blocks.push({ kind: "paragraph", text });
      }
    else {
      const text = nodeText(node);
      if (text.trim()) blocks.push({ kind: "paragraph", text });
    }
    collectLinks(node, links);
  }
}

function fromMarkdown(markdown: string, blocks: Block[], links: Link[]) {
  for (const chunk of markdown.split(/\n\s*\n/)) {
    const text = chunk.trim();
    if (!text) continue;
    for (const match of text.matchAll(/!\[([^\]]*)\]\([^)]*\)/g)) blocks.push({ kind: "image", alt: match[1] });
    for (const match of text.matchAll(/(?<!!)\[([^\]]+)\]\(([^)\s]+)[^)]*\)/g))
      links.push({ href: match[2], text: match[1] });
    const heading = /^(#{1,6})\s+(.*)$/.exec(text);
    if (heading) {
      blocks.push({ kind: "heading", level: heading[1].length, text: heading[2] });
      continue;
    }
    const plain = text
      .replace(/!\[[^\]]*\]\([^)]*\)/g, "")
      .replace(/\[([^\]]+)\]\([^)]*\)/g, "$1")
      .replace(/[*_`>#-]/g, " ")
      .trim();
    if (plain) blocks.push({ kind: "paragraph", text: plain });
  }
}

const BODY_KEYS = ["body", "content", "text", "article", "richText"];

export function extractContent(values: Values): Content {
  const blocks: Block[] = [];
  const links: Link[] = [];

  const candidates = [...BODY_KEYS.map((k) => values[k]), ...Object.values(values)];
  const blockBody = candidates.find(isBlocks);
  if (blockBody) fromBlocks(blockBody, blocks, links);
  else {
    const markdown = [...BODY_KEYS.map((k) => values[k])].find(
      (v): v is string => typeof v === "string" && v.trim().length > 0,
    );
    if (markdown) fromMarkdown(markdown, blocks, links);
  }

  return {
    title: firstString(values, ["seo.metaTitle", "seo.title", "metaTitle", "seoTitle", "title", "name"]),
    description: firstString(values, [
      "seo.metaDescription",
      "seo.description",
      "metaDescription",
      "description",
      "excerpt",
      "summary",
    ]),
    slug: typeof values.slug === "string" ? values.slug : undefined,
    blocks,
    links,
  };
}
