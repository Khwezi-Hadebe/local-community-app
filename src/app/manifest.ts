import type { MetadataRoute } from "next";
import { palette } from "@/theme/tokens";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Malini? Taxi fares",
    short_name: "Malini?",
    description: "Imali yetekisi. Minibus taxi fares, reported by passengers.",
    start_url: "/",
    display: "standalone",
    background_color: palette.ice50,
    theme_color: palette.ocean900,
    icons: [
      { src: "/icons/icon-192.png", sizes: "192x192", type: "image/png" },
      { src: "/icons/icon-512.png", sizes: "512x512", type: "image/png" },
      { src: "/icons/icon-512.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
    ],
  };
}
