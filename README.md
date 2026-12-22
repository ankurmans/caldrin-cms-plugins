# Caldrin CMS plugins

Free content checks for Sanity and Strapi editors, and a VS Code extension that adds the Caldrin Search MCP server. Each CMS plugin adds a panel beside the document being edited and checks the title, meta description, body length, opening paragraph, headings, image alt text, links and slug. The checks run in the browser and send nothing anywhere.

| Package | Platform | Folder |
| --- | --- | --- |
| `sanity-plugin-caldrin-content-check` | Sanity Studio v7 | [sanity](sanity) |
| `strapi-plugin-caldrin-content-check` | Strapi 5 | [strapi](strapi) |
| `caldrin.caldrin-search` (VS Code extension) | VS Code 1.101+ | [vscode](vscode) |

Both CMS plugins use the same rules, kept in [core/checks.ts](core/checks.ts). After editing that file, run `node scripts/sync-core.mjs` to copy it into each package.

Made by [Caldrin](https://caldrin.co/search). MIT licensed.
