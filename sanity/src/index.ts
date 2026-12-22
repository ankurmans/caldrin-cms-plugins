import { ActivityIcon } from "@sanity/icons/Activity";
import { defineDocumentInspector, definePlugin } from "sanity";
import type { FieldConfig } from "./extract";
import { createInspector } from "./Inspector";

/** @public */
export type ContentCheckConfig = {
  /** Document types that get the panel. Leave out to add it to every type with a Portable Text body. */
  types?: string[];
  /** Field paths, when your schema uses names the plugin doesn't detect. */
  fields?: FieldConfig;
};

/** @public */
export const contentCheck = definePlugin<ContentCheckConfig | void>((config) => {
  const inspector = defineDocumentInspector({
    name: "caldrin-content-check",
    useMenuItem: () => ({ icon: ActivityIcon, title: "Content check", showAsAction: true }),
    component: createInspector(config?.fields ?? {}),
  });

  return {
    name: "sanity-plugin-caldrin-content-check",
    document: {
      inspectors: (prev, context) =>
        !config?.types || config.types.includes(context.documentType) ? [...prev, inspector] : prev,
    },
  };
});

export { runChecks } from "./checks";
export type { Check, Content } from "./checks";
export { extractContent } from "./extract";
export type { FieldConfig } from "./extract";
