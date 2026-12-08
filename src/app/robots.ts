import type { MetadataRoute } from "next";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      {
        userAgent: "*",
        allow: ["/login", "/register"],
        disallow: [
          "/dashboard",
          "/products",
          "/content",
          "/calendar",
          "/research",
          "/leads",
          "/analytics",
          "/settings",
          "/reset-password",
          "/verify-email",
        ],
      },
    ],
    sitemap: "https://devopsmindersmanagemnet.vercel.app/sitemap.xml",
  };
}
