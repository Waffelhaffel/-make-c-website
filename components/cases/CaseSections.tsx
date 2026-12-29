import type { CSSProperties } from "react";
import Image from "next/image";
import Link from "next/link";

import { CountUp } from "@/components/cases/CountUp";
import { ScrollVar } from "@/components/cases/ScrollVar";
import { Magnetic } from "@/components/ui/Magnetic";
import { MixedHeadline } from "@/components/ui/MixedHeadline";
import { MotionSection } from "@/components/ui/MotionSection";
import { PillButton } from "@/components/ui/PillButton";
import { Swoosh } from "@/components/ui/Swoosh";
import { CaseLink, CaseMorph } from "@/components/work/CaseLink";
import { VideoFacade } from "@/components/work/VideoFacade";
import { CASE_PAGES, type CasePage } from "@/lib/content/casePages";
import type { CaseGalleryItem, CaseStudy } from "@/lib/content/types";
import { WORK_CATEGORIES } from "@/lib/content/workCategories";
import { getServicePage, servicePagePath } from "@/lib/leistungen";

const RAHMEN = "mx-auto max-w-[1480px] px-6 md:px-10";

const RATIO: Record<CaseGalleryItem["ratio"], string> = {
  wide: "aspect-video",
  tall: "aspect-[4/5]",
  standard: "aspect-[4/3]",
};

/** Position im Verlauf (0–1) für `.case-lit`, siehe `globals.css`. */
const stelle = (i: number, von: number) => ({ "--i": i / von }) as CSSProperties;

/** Eckdaten und der erste Absatz, der beim Scrollen Wort für Wort aufleuchtet. */
export function CaseLead({ item, text }: { item: CaseStudy; text: string }) {
  const woerter = text.split(" ");
  const eckdaten: [string, React.ReactNode][] = [
    ["Kunde", item.client],
    ["Jahr", item.year],
    [
      item.categories.length > 1 ? "Leistungen" : "Leistung",
      item.categories.map((slug) => {
        const label = WORK_CATEGORIES.find((c) => c.slug === slug)?.label ?? slug;
        return (
          <span key={slug} className="block">
            {getServicePage(slug) ? (
              <Link
                href={servicePagePath(slug)}
                className="underline decoration-white/30 underline-offset-4 transition-colors hover:decoration-white"
              >
                {label}
              </Link>
            ) : (
              label
            )}
          </span>
        );
      }),
    ],
  ];

  return (
    <section className="bg-makec-dark py-16 md:py-32">
      <div className={`${RAHMEN} grid gap-12 lg:grid-cols-12 lg:gap-10`}>
        <ScrollVar offset={["start 0.85", "end 0.55"]} className="lg:order-2 lg:col-span-8 lg:col-start-5">
          {/* Getrennt werden nur sehr lange Wörter („Schwerbehindertenvertretung"),
              einzeln gesetzt: Safari kennt `hyphenate-limit-chars` nicht. */}
          <p
            className={`case-lit font-gotham font-bold leading-[1.22] tracking-[-0.03em] text-white ${
              text.length > 330
                ? "text-[clamp(1.375rem,1.1rem+1.1vw,2.125rem)]"
                : "text-[clamp(1.5rem,1.1rem+1.75vw,2.75rem)]"
            }`}
          >
            {woerter.map((wort, i) => (
              <span key={i} style={stelle(i, woerter.length)} className={wort.length > 19 ? "hyphens-auto" : undefined}>
                {wort}
                {i < woerter.length - 1 ? " " : ""}
              </span>
            ))}
          </p>
        </ScrollVar>

        <div className="lg:order-1 lg:col-span-3 lg:row-start-1">
          <dl className="grid grid-cols-[1fr_auto] gap-x-6 gap-y-6 lg:grid-cols-1">
            {eckdaten.map(([label, wert]) => (
              <div key={label} className="border-t border-white/20 pt-4 last:col-span-2 lg:last:col-span-1">
                <dt className="font-gotham text-meta uppercase tracking-[0.2em] text-white/55">{label}</dt>
                <dd className="mt-2 font-gotham text-body-lg text-white">{wert}</dd>
              </div>
            ))}
          </dl>
          {item.services && (
            <ul className="mt-8 flex flex-wrap gap-2">
              {item.services.map((s) => (
                <li
                  key={s}
                  className="rounded-full border border-white/15 px-3 py-1 font-gotham text-meta text-white/70"
                >
                  {s}
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </section>
  );
}

/** Große Zahlen auf Blau. Nur Zahlen, die im Case-Text stehen. */
export function CaseNumbers({ numbers }: Pick<CasePage, "numbers">) {
  if (!numbers) return null;
  // Eine Zeile „mehr als" über einer Zahl schiebt sie sonst aus der Flucht.
  const vorzeile = numbers.some((n) => n.before);
  // Alle Zahlen gleich groß; die längste („41.500") muss in ihre Spalte passen.
  const laenge = Math.max(...numbers.map((n) => n.value.length));
  const vier = numbers.length === 4;
  const spalten = { 2: "md:grid-cols-2", 3: "md:grid-cols-3", 4: "md:grid-cols-2 lg:grid-cols-4" }[numbers.length];
  return (
    <div className="relative bg-makec-dark">
      <Swoosh className="absolute left-1/2 top-0 z-10 w-[clamp(12rem,25vw,30.5rem)] -translate-x-1/2 -translate-y-1/2 text-white" />
      <MotionSection className="bg-makec-blue py-20 md:py-32">
        <dl
          style={{ "--n": laenge } as CSSProperties}
          className={`${RAHMEN} grid grid-cols-1 gap-y-6 md:gap-x-6 md:gap-y-14 ${spalten}`}
        >
          {numbers.map((n) => (
            // Handy: Zeile mit Linie, Zahl links, Beschriftung rechts. Ab md eine Spalte je Zahl.
            <div
              key={n.label}
              className="flex items-end justify-between gap-4 border-t border-white/30 pt-6 md:flex-col md:items-start md:justify-start md:gap-0 md:border-0 md:pt-0"
            >
              <dt className="order-2 min-w-0 hyphens-auto text-right font-garamond text-[clamp(1.375rem,1.1rem+1vw,2.25rem)] font-semibold italic leading-[1.05] text-white md:mt-3 md:text-left">
                {n.label}
              </dt>
              <dd className="order-1 font-gotham font-bold text-white">
                {vorzeile && (
                  <span className="block text-meta font-normal text-white/75 md:min-h-[1.5em]">{n.before}</span>
                )}{" "}
                <span
                  className={`block pr-[0.1em] text-[min(74vw/var(--n),4.5rem)] italic leading-[0.95] tracking-[-0.06em] ${
                    vier
                      ? "md:text-[min(66vw/var(--n),5.5rem)] lg:text-[min(35vw/var(--n),7rem)]"
                      : "md:text-[min(44vw/var(--n),8rem)]"
                  }`}
                >
                  <CountUp value={n.value} />
                </span>
              </dd>
            </div>
          ))}
        </dl>
      </MotionSection>
      <Swoosh className="relative z-10 mx-auto -mb-5 -translate-y-1/2 w-[clamp(12rem,25vw,30.5rem)] text-white" />
    </div>
  );
}

function Bild({ bild, sizes, ratio }: { bild: CaseGalleryItem; sizes: string; ratio?: string }) {
  return (
    <ScrollVar
      offset={["start end", "end start"]}
      className={`relative overflow-hidden bg-white/5 ${ratio ?? RATIO[bild.ratio]}`}
    >
      <Image src={bild.src} alt={bild.alt} fill sizes={sizes} className="case-drift object-cover" />
    </ScrollVar>
  );
}

/** Die übrigen Absätze, abwechselnd links und rechts neben den Bildern. */
export function CaseStory({ absaetze, bilder }: { absaetze: string[]; bilder: CaseGalleryItem[] }) {
  if (absaetze.length + bilder.length === 0) return null;
  const rest = bilder.slice(absaetze.length);

  return (
    <section className="bg-makec-dark py-16 md:py-32">
      <div className={`${RAHMEN} flex flex-col gap-16 md:gap-32`}>
        {absaetze.map((text, i) => {
          const bild = bilder[i];
          const rechts = i % 2 === 1;
          return (
            <div key={i} className="grid items-center gap-8 md:grid-cols-12 md:gap-10">
              {bild && (
                <div
                  // Breite Bilder laufen bis an die Schirmkante, hohe bleiben im Raster.
                  className={
                    bild.ratio === "tall"
                      ? rechts
                        ? "md:col-span-5 md:col-start-8 md:row-start-1"
                        : "md:col-span-5"
                      : rechts
                        ? "-mx-6 md:col-span-7 md:col-start-6 md:row-start-1 md:ml-0 md:mr-[min(-2.5rem,calc((1400px-100vw)/2))]"
                        : "-mx-6 md:col-span-7 md:mr-0 md:ml-[min(-2.5rem,calc((1400px-100vw)/2))]"
                  }
                >
                  <Bild bild={bild} sizes="(min-width: 768px) 62vw, 100vw" />
                </div>
              )}
              <p
                // Ohne Bild trägt der Absatz die Zeile allein und steht deshalb größer.
                className={`hyphens-auto font-gotham [hyphenate-limit-chars:18] ${
                  bild
                    ? `text-body-lg text-white/85 ${
                        rechts ? "md:col-span-5 md:col-start-1 md:row-start-1 lg:pr-6" : "md:col-span-5 md:col-start-8"
                      }`
                    : `text-[clamp(1.25rem,1rem+1vw,1.875rem)] font-light leading-[1.45] text-white md:col-span-9 ${
                        rechts ? "md:col-start-4" : ""
                      }`
                }`}
              >
                {text}
              </p>
            </div>
          );
        })}
        {rest.length > 0 && (
          <div className={`grid gap-4 ${rest.length > 1 ? "md:grid-cols-2" : ""}`}>
            {rest.map((bild) => (
              <Bild
                key={bild.src}
                bild={bild}
                ratio={rest.length > 1 ? undefined : "aspect-video md:aspect-[21/9]"}
                sizes={rest.length > 1 ? "(min-width: 768px) 50vw, 100vw" : "(min-width: 1480px) 1400px, 100vw"}
              />
            ))}
          </div>
        )}
      </div>
    </section>
  );
}

/** Kundenzitat, zentriert im Kasten wie auf der Startseite. ⚠️ Fremdrede: Wortlaut nicht ändern. */
export function CaseQuote({ quote }: Pick<CaseStudy, "quote">) {
  if (!quote) return null;
  return (
    <MotionSection className="bg-makec-dark py-16 md:py-32">
      <div className={RAHMEN}>
        <figure className="mx-auto max-w-[1080px] border border-white/10 bg-white/[0.035] px-6 py-12 text-center sm:px-12 md:py-20">
          <span aria-hidden="true" className="block font-garamond text-[4.5rem] leading-none text-white/20">
            &ldquo;
          </span>
          <blockquote className="mx-auto mt-4 max-w-[40ch] text-balance font-gotham text-[clamp(1.25rem,1rem+1vw,1.875rem)] font-light leading-[1.45] text-white">
            {quote.text}
          </blockquote>
          <figcaption className="mt-8 font-gotham text-meta">
            <span className="block font-semibold text-white">{quote.author}</span>
            {quote.role && <span className="mt-1 block text-white/60">{quote.role}</span>}
          </figcaption>
        </figure>
      </div>
    </MotionSection>
  );
}

export function CaseMoreVideos({ item }: { item: CaseStudy }) {
  const videos = item.secondaryVideos ?? [];
  if (videos.length === 0) return null;
  return (
    <MotionSection className="bg-makec-dark py-16 md:py-32">
      <div className={RAHMEN}>
        <MixedHeadline
          part1={videos.length === 1 ? "Weiteres" : "Weitere"}
          part2={videos.length === 1 ? "Video" : "Videos"}
          className="mb-12 md:mb-16"
        />
        <div className="mx-auto flex max-w-[1180px] flex-col gap-12">
          {videos.map((v, i) => (
            <VideoFacade
              key={v.url}
              videoUrl={v.url}
              posterUrl={v.poster?.src ?? null}
              alt={v.poster?.alt || `${item.project} — Video ${i + 2}`}
            />
          ))}
        </div>
      </div>
    </MotionSection>
  );
}

/** Credits wie im Abspann: Funktion rechtsbündig, Name linksbündig, Achse in der Mitte. */
export function CaseCredits({ item }: { item: CaseStudy }) {
  const credits = item.credits ?? [];
  if (credits.length === 0) return null;
  return (
    <section className="bg-makec-dark py-16 md:py-32">
      <div className={RAHMEN}>
        <h2 className="mb-10 text-center font-gotham text-meta uppercase tracking-[0.4em] text-white/55 md:mb-14">
          Credits
        </h2>
        <ScrollVar offset={["start 0.95", "end 0.6"]}>
          <dl className="case-lit flex flex-col gap-5 md:gap-6">
            {credits.map((c, i) => (
              <div
                key={`${c.role}-${c.name}`}
                style={stelle(i, credits.length)}
                className="grid grid-cols-[2fr_3fr] items-baseline gap-5 md:grid-cols-2 md:gap-10"
              >
                <dt className="hyphens-auto text-right font-gotham text-meta uppercase tracking-[0.12em] text-white/60">
                  {c.role}
                </dt>
                <dd className="font-gotham text-[clamp(1.125rem,1rem+0.9vw,1.875rem)] font-bold leading-[1.15] tracking-[-0.03em] text-white">
                  {c.name}
                </dd>
              </div>
            ))}
          </dl>
        </ScrollVar>
      </div>
    </section>
  );
}

/** Zwei weitere Cases, randlos wie „Selected Work". */
export function CaseRelated({ cases }: { cases: CaseStudy[] }) {
  return (
    <section className="bg-makec-dark pt-16 md:pt-32">
      <div className={RAHMEN}>
        <MixedHeadline part1="Weitere" part2="Projekte" className="mb-12 md:mb-16" />
      </div>
      <div className="grid md:grid-cols-2">
        {cases.map((c) => {
          const bild = CASE_PAGES[c.slug]?.hero ?? c.image;
          return (
            <CaseLink
              key={c.slug}
              slug={c.slug}
              className="group relative block aspect-[4/3] overflow-hidden sm:aspect-video"
            >
              <CaseMorph slug={c.slug}>
                <Image
                  src={bild.src}
                  alt={bild.alt || c.client}
                  fill
                  sizes="(min-width: 768px) 50vw, 100vw"
                  className="object-cover transition-transform duration-700 group-hover:scale-[1.03]"
                />
              </CaseMorph>
              <div className="absolute inset-0 bg-gradient-to-b from-transparent via-black/30 to-black/90" />
              <div className="absolute inset-x-0 bottom-0 p-6 md:p-10">
                <p className="font-gotham text-meta uppercase tracking-[0.2em] text-white/80">{c.client}</p>
                <h3 className="mt-2 max-w-[24ch] text-balance font-garamond text-[clamp(1.625rem,1.2rem+1.5vw,2.75rem)] font-semibold italic leading-[1.05] text-white">
                  {c.project}
                </h3>
              </div>
            </CaseLink>
          );
        })}
      </div>
      <div className="flex justify-center px-6 py-16 md:py-24">
        <Magnetic strength={0.3}>
          <PillButton href="/work" size="md" variant="box">
            Alle Referenzen anzeigen
          </PillButton>
        </Magnetic>
      </div>
    </section>
  );
}
