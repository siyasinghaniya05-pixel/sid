import type { MetadataRoute } from "next";
import { siteConfig } from "@/config/site";

export default function sitemap(): MetadataRoute.Sitemap {
  const baseUrl = siteConfig.url.replace(/\/$/, "");
  const routes = [
    "",
    "/about",
    "/services",
    "/projects",
    "/workshops",
    "/internships",
    "/contact",
  ];

  return routes.map((route) => ({
    url: `${baseUrl}${route}`,
    changeFrequency: route === "/projects" ? "weekly" : "monthly",
    priority: route === "" ? 1.0 : 0.8,
  }));
}
