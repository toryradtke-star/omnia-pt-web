import type {MetadataRoute} from "next";

import {sanityFetch} from "@/sanity/lib/fetch";
import {SITE_URL} from "@/lib/site";

// Rendered per request: a prerendered sitemap ignored the Sanity webhook and never listed new posts.
// The Sanity fetch is still tag-cached, so this stays cheap.
export const dynamic = "force-dynamic";

// /free-session is an ad landing page, so it stays out of the sitemap.
const STATIC_ROUTES = ["", "/services", "/appointment", "/contact", "/news"];

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const posts = await sanityFetch<{slug: string; publishedAt?: string}[]>({
    query: `*[_type == "blogPost" && defined(slug.current)]{"slug": slug.current, publishedAt}`,
    tags: ["blogPost"],
  });

  const pages = await sanityFetch<{slug: string; updatedAt?: string}[]>({
    query: `*[_type == "page" && defined(slug.current)]{"slug": slug.current, "updatedAt": _updatedAt}`,
    tags: ["page"],
  });

  return [
    ...STATIC_ROUTES.map((path) => ({url: `${SITE_URL}${path}`})),
    ...pages.map((page) => ({url: `${SITE_URL}/${page.slug}`, lastModified: page.updatedAt})),
    ...posts.map((post) => ({
      url: `${SITE_URL}/news/${post.slug}`,
      lastModified: post.publishedAt,
    })),
  ];
}
