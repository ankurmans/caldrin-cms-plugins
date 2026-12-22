import type { StrapiApp } from "@strapi/strapi/admin";
import { ContentCheckPanel } from "./Panel";

const PLUGIN_ID = "caldrin-content-check";

type ContentManagerApis = {
  addEditViewSidePanel: (panels: (typeof ContentCheckPanel)[]) => void;
};

const plugin: StrapiApp["appPlugins"][string] = {
  register(app) {
    app.registerPlugin({ id: PLUGIN_ID, name: PLUGIN_ID });
  },

  bootstrap(app) {
    const contentManager = app.getPlugin("content-manager") as unknown as { apis: ContentManagerApis };
    contentManager.apis.addEditViewSidePanel([ContentCheckPanel]);
  },
};

export default plugin;
