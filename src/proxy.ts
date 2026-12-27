import createMiddleware from "next-intl/middleware";
import { routing } from "./i18n/routing";

/** Redirects "/" and unprefixed pages to the visitor's language. */
export default createMiddleware(routing);

export const config = {
  // Everything except API routes, Next internals and files with an extension.
  matcher: ["/((?!api|_next|.*\\..*).*)"],
};
