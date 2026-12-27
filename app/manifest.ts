import type { MetadataRoute } from "next"
export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Gastronomist International",
    short_name: "Gastronomist",
    id: "/",
    start_url: "/portal",
    scope: "/",
    display: "standalone",
    background_color: "#101619",
    theme_color: "#101619",
    icons: [192, 512].map((n) => ({
      src: "/portal/icon-" + n + ".png",
      sizes: n + "x" + n,
      type: "image/png",
      purpose: "any",
    })),
  }
}
