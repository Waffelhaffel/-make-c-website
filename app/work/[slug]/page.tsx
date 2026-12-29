import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { CaseHero } from "@/components/cases/CaseHero";
import {
  CaseCredits,
  CaseLead,
  CaseMoreVideos,
  CaseNumbers,
  CaseQuote,
  CaseRelated,
  CaseStory,
} from "@/components/cases/CaseSections";
import { Footer } from "@/components/layout/Footer";
import { Header } from "@/components/layout/Header";
import { JsonLd } from "@/components/seo/JsonLd";
import { ServiceCta } from "@/components/services/ServiceCta";
import { CASE_PAGES, casePagePath } from "@/lib/content/casePages";
import { CASES, CASE_SLUGS, getCasesBySlugs } from "@/lib/content/cases";
import type { CaseGalleryItem } from "@/lib/content/types";
import { getServicePage } from "@/lib/leistungen";
import { breadcrumbGraph, caseGraph, pageMetadata } from "@/lib/seo";

type Props = { params: Promise<{ slug: string }> };

export const dynamicParams = false;

export function generateStaticParams() {
  return CASE_SLUGS.map((slug) => ({ slug }));
}

/** Suchergebnis-Text: der Anfang des Case-Textes, an einer Wortgrenze gekürzt. */
function beschreibung(summary: string) {
  const text = summary.replace(/\s+/g, " ");
  return text.length <= 155 ? text : `${text.slice(0, 155).replace(/[\s,;:–-]+\S*$/, "")} …`;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const [item] = getCasesBySlugs([slug]);
  if (!item) return {};
  const path = casePagePath(slug);
  return pageMetadata({
    title: `${item.client}: ${item.project}`,
    description: beschreibung(item.summary),
    path,
    ogImage: `${path}/og`,
  });
}

export default async function CasePage({ params }: Props) {
  const { slug } = await params;
  const page = CASE_PAGES[slug] ?? {};
  const [item] = getCasesBySlugs([slug]);
  if (!item) notFound();

  const path = casePagePath(slug);
  const hero = page.hero ?? item.image;
  const [lead, ...absaetze] = item.summary.split("\n\n");
  const bilder: CaseGalleryItem[] = [
    ...(item.gallery ?? []),
    ...(page.stills ?? []).map((s) => ({ ...s, ratio: "wide" as const })),
  ];
  const verwandt = page.related
    ? getCasesBySlugs(page.related)
    : CASES.filter((c) => c !== item && c.categories.includes(item.categories[0])).slice(0, 2);
  // Kein eigener Text: der Abschluss kommt von der Leistung des Cases.
  // „Video AI" hat keine Leistungsseite, dann greift die Videoproduktion.
  const cta = (getServicePage(item.categories[0]) ?? getServicePage("video-produktion"))!.cta;

  return (
    <>
      <JsonLd
        data={caseGraph({
          name: `${item.client}: ${item.project}`,
          description: item.summary,
          path,
          image: hero.src,
        })}
      />
      <JsonLd
        data={breadcrumbGraph([
          { name: "Startseite", path: "/" },
          { name: "Referenzen", path: "/work" },
          { name: item.client, path },
        ])}
      />

      <Header />
      {/* ⚠️ `overflow-x-clip`, nicht `-hidden`: `hidden` macht <main> zum
          Scroll-Container, und das angeheftete Kopfbild würde nicht mehr haften. */}
      <main id="main-content" className="min-h-screen overflow-x-clip bg-makec-dark text-white">
        <CaseHero item={item} hero={hero} klein={page.klein} loop={page.loop ? `/work-loops/${slug}.mp4` : undefined} />
        <CaseLead item={item} text={lead} />
        <CaseNumbers numbers={page.numbers} />
        <CaseStory absaetze={absaetze} bilder={bilder} />
        <CaseQuote quote={item.quote} />
        <CaseMoreVideos item={item} />
        <CaseCredits item={item} />
        <CaseRelated cases={verwandt} />
        <ServiceCta cta={cta} />
      </main>
      <Footer />
    </>
  );
}
