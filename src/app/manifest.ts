import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    id: "/", name: "عطريقك", short_name: "عطريقك", description: "زميل من منطقتك وبنفس دوامك، عشان تروحوا وترجعوا سوا.",
    lang: "ar", dir: "rtl", start_url: "/home", scope: "/", display: "standalone", orientation: "any",
    background_color: "#231942", theme_color: "#231942",
    icons: [
      { src: "/brand/app-icon-192.png", sizes: "192x192", type: "image/png" },
      { src: "/brand/app-icon-512.png", sizes: "512x512", type: "image/png" },
      { src: "/brand/app-icon-maskable-512.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
    ],
  };
}
