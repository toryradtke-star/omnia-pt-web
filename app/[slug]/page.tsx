import type {Metadata} from "next";
import Link from "next/link";
import {notFound} from "next/navigation";
import {PortableText} from "@portabletext/react";

import {sanityFetch} from "@/sanity/lib/fetch";
import {pageQuery, pageSlugsQuery} from "@/sanity/lib/queries";
import type {SitePage} from "@/sanity/lib/types";

/**
 * Standalone pages from Sanity (`page` documents) at /<slug>. The site's own
 * routes (/services, /news, ...) are static folders, so they always win over
 * this one. A page published after the last deploy renders on its first visit
 * and is cached under its tags, which the Sanity webhook purges on edit.
 */
type Props = {params: Promise<{slug: string}>};

const load = (slug: string) =>
  sanityFetch<SitePage | null>({query: pageQuery, params: {slug}, tags: ["page", `page:${slug}`]});

export async function generateStaticParams() {
  const slugs = await sanityFetch<string[]>({query: pageSlugsQuery, tags: ["page"]});
  return slugs.map((slug) => ({slug}));
}

export async function generateMetadata({params}: Props): Promise<Metadata> {
  const {slug} = await params;
  const page = await load(slug);
  if (!page) return {};
  return {
    title: page.metaTitle || `${page.title} — Omnia Wellness & Recovery`,
    description: page.metaDescription || page.intro,
    alternates: {canonical: `/${slug}`},
    openGraph: {type: "website", url: `/${slug}`, title: page.title, description: page.metaDescription || page.intro, siteName: "Omnia Wellness & Recovery"},
  };
}

export default async function StandalonePage({params}: Props) {
  const {slug} = await params;
  const page = await load(slug);
  if (!page) notFound();

  return (
    <>
      <header className="page-head">
        <div className="wrap">
          <div className="crumbs">
            <Link href="/">Home</Link>
            <span>/</span>
            <span>{page.title}</span>
          </div>
          <h1 className="page-head__title">{page.title}</h1>
          {page.intro && <p className="page-head__intro">{page.intro}</p>}
        </div>
      </header>

      <main>
        <section className="section" style={{paddingTop: "clamp(20px,3vw,40px)"}}>
          <div className="wrap">
            {page.body?.length ? (
              <div className="legal">
                <PortableText value={page.body} />
              </div>
            ) : null}
            {page.ctaLabel && page.ctaHref && (
              <p style={{marginTop: 32}}>
                <Link className="btn btn--lg" href={page.ctaHref}>
                  {page.ctaLabel}
                </Link>
              </p>
            )}
          </div>
        </section>
      </main>
    </>
  );
}
