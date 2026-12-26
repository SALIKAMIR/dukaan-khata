import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Dukaan Khata",
    short_name: "Khata",
    description: "Udhaar ledger for small shops.",
    start_url: "/dashboard",
    display: "standalone",
    background_color: "#f5f4ef",
    theme_color: "#1d5c3f",
    icons: [
      {
        src: "/icon.svg",
        sizes: "any",
        type: "image/svg+xml",
        purpose: "any",
      },
    ],
  };
}
