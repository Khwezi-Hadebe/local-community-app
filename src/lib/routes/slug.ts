interface RouteName {
  origin: string;
  destination: string;
  via: string | null;
}

/** "Bellville" to "Cape Town" via "N1" gives "bellville-to-cape-town-via-n1". */
export function routeSlug({ origin, destination, via }: RouteName): string {
  const text = `${origin} to ${destination}${via ? ` via ${via}` : ""}`;
  return text
    .normalize("NFD")
    .replace(/[\u0300-\u036f']/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}
