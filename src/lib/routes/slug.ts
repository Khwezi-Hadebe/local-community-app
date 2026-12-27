interface RouteName {
  origin: string;
  destination: string;
  via: string | null;
}

/** Lower-case letters, digits and hyphens only, for use in a URL. */
export function slugify(text: string): string {
  return text
    .normalize("NFD")
    .replace(/[\u0300-\u036f']/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}

/** "Bellville" to "Cape Town" via "N1" gives "bellville-to-cape-town-via-n1". */
export function routeSlug({ origin, destination, via }: RouteName): string {
  return slugify(`${origin} to ${destination}${via ? ` via ${via}` : ""}`);
}
