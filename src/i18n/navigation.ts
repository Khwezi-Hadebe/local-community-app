import { createNavigation } from "next-intl/navigation";
import { routing } from "./routing";

/** Drop-in versions of Next's navigation helpers that keep the current language in the URL. */
export const { Link, usePathname, useRouter } = createNavigation(routing);
