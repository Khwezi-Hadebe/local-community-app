import { defineRouting } from "next-intl/routing";

/** Every page lives under /zu or /en. First visits follow the browser's language setting. */
export const routing = defineRouting({
  locales: ["zu", "en"],
  defaultLocale: "en",
});

export type Locale = (typeof routing.locales)[number];
