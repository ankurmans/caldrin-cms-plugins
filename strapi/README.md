# Caldrin Content Check for Strapi

A side panel in the Strapi Content Manager that checks each entry for the basics that help it rank in search and get quoted in AI answers. It reads the entry you are editing and updates as you type. Everything runs in the browser; the plugin adds no server routes and sends nothing anywhere.

![The Content check panel beside an article in the Content Manager](https://raw.githubusercontent.com/ankurmans/caldrin-cms-plugins/main/strapi/docs/screenshot.jpg)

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
npm install strapi-plugin-caldrin-content-check
```

Enable it in `config/plugins.ts`:

```ts
export default () => ({
  "caldrin-content-check": { enabled: true },
});
```

Rebuild the admin panel (`npm run build`, or restart `npm run develop`). The **Content check** panel then shows on the right of every entry's edit view.

## Which fields it reads

The panel finds fields by name. Title: `seo.metaTitle`, `seo.title`, `metaTitle`, `seoTitle`, `title` or `name`. Description: `seo.metaDescription`, `seo.description`, `metaDescription`, `description`, `excerpt` or `summary`. Slug: `slug`. Body: a Blocks field, or a Rich text (Markdown) field named `body`, `content`, `text`, `article` or `richText`.

## Requirements

Strapi 5.

## Issues

Report bugs at https://github.com/ankurmans/caldrin-cms-plugins/issues or email support@caldrin.co.

## License

MIT
