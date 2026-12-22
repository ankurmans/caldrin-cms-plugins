# Caldrin CMS plugins

Free content checks for Sanity and Strapi editors. Each plugin adds a panel beside the document being edited and checks the title, meta description, body length, opening paragraph, headings, image alt text, links and slug. The checks run in the browser and send nothing anywhere.

| Package | CMS | Folder |
| --- | --- | --- |
| `sanity-plugin-caldrin-content-check` | Sanity Studio v7 | [sanity](sanity) |
| `strapi-plugin-caldrin-content-check` | Strapi 5 | [strapi](strapi) |

Both use the same rules, kept in [core/checks.ts](core/checks.ts). After editing that file, run `node scripts/sync-core.mjs` to copy it into each package.

Made by [Caldrin](https://caldrin.co/search). MIT licensed.
