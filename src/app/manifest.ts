import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Projex — Agency Operating System",
    short_name: "Projex",
    description:
      "Multi-tenant agency operating system for client workspaces, visual funnels, CRM pipelines, automations, and Stripe billing.",
    start_url: "/agency",
    scope: "/",
    display: "standalone",
    display_override: ["window-controls-overlay", "standalone"],
    orientation: "any",
    background_color: "#09090B",
    theme_color: "#09090B",
    categories: ["business", "productivity"],
    icons: [
      {
        src: "/icons/icon-192.png",
        sizes: "192x192",
        type: "image/png",
        purpose: "any",
      },
      {
        src: "/icons/icon-512.png",
        sizes: "512x512",
        type: "image/png",
        purpose: "any",
      },
      {
        src: "/icons/icon-maskable-512.png",
        sizes: "512x512",
        type: "image/png",
        purpose: "maskable",
      },
      {
        src: "/icon.svg",
        sizes: "any",
        type: "image/svg+xml",
        purpose: "any",
      },
    ],
    shortcuts: [
      {
        name: "Agency Workspace",
        short_name: "Workspace",
        description: "Open your Projex agency command center",
        url: "/agency",
        icons: [{ src: "/icons/icon-192.png", sizes: "192x192" }],
      },
      {
        name: "Home",
        short_name: "Home",
        description: "Visit the Projex overview",
        url: "/site",
        icons: [{ src: "/icons/icon-192.png", sizes: "192x192" }],
      },
    ],
    screenshots: [
      {
        src: "/assets/showcase-dashboard.png",
        sizes: "2880x1800",
        type: "image/png",
        form_factor: "wide",
        label: "Projex Agency Command Center",
      },
      {
        src: "/assets/showcase-builder.png",
        sizes: "2880x1800",
        type: "image/png",
        form_factor: "wide",
        label: "Projex Visual Funnel Studio",
      },
    ],
  };
}
