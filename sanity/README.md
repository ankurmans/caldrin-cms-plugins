# Caldrin Content Check for Sanity

A Sanity Studio panel that checks each document for the basics that help it rank in search and get quoted in AI answers. It reads the document you are editing and updates as you type. Everything runs in the browser; the plugin sends nothing anywhere.

## What it checks

- Title length (30 to 60 characters)
- Meta description length (70 to 160 characters)
- Body length (warns under 300 words)
- Opening paragraph (warns over 60 words, since answers usually come from the first paragraph)
- Headings (an H2 on longer pages, no skipped levels)
- Image alt text
- Links, and vague link text such as "click here"
- Slug format (lowercase, hyphens, under 75 characters)

## Install

```sh
npm install sanity-plugin-caldrin-content-check
```

Add it to `sanity.config.ts`:

```ts
import { defineConfig } from "sanity";
import { contentCheck } from "sanity-plugin-caldrin-content-check";

export default defineConfig({
  // ...
  plugins: [contentCheck()],
});
```

Open any document and choose **Content check** from the document's inspector buttons.

## Options

By default the panel shows on every document type and finds fields on its own: the title from `seo.metaTitle`, `seoTitle`, `metaTitle`, `title` or `name`; the description from `seo.metaDescription`, `metaDescription`, `description`, `excerpt` or `summary`; the slug from `slug`; and the body from the first Portable Text field.

To limit it to some types, or to point it at your own fields (dot paths work):

```ts
contentCheck({
  types: ["post", "page"],
  fields: { title: "seo.title", description: "seo.summary", body: "content" },
});
```

## Requirements

Sanity Studio v7.

## Issues

Report bugs at https://github.com/ankurmans/caldrin-cms-plugins/issues or email support@caldrin.co.

## License

MIT
