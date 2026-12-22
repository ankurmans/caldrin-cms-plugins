// Copies core/checks.ts into each plugin so each package builds on its own.
import { copyFileSync } from "node:fs";
for (const dir of ["sanity/src", "strapi/admin/src"]) copyFileSync("core/checks.ts", `${dir}/checks.ts`);
