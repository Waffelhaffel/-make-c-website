"use client";

import { useRef } from "react";
import Image from "next/image";
import Link from "next/link";
import { motion, useScroll, useTransform, type MotionStyle } from "framer-motion";

import { LazyVideo } from "@/components/ui/LazyVideo";
import { PillButton } from "@/components/ui/PillButton";
import { CaseMorph } from "@/components/work/CaseLink";
import { VideoFacade } from "@/components/work/VideoFacade";
import type { CaseStudy, LocalImage } from "@/lib/content/types";

type CaseHeroProps = {
  item: CaseStudy;
  hero: LocalImage;
  loop?: string;
  /** Kleines Bild: startet unscharf, siehe `CasePage.klein`. */
  klein?: boolean;
};

/** Anteil der angehefteten Strecke, nach dem das Bild im Rahmen angekommen ist. */
const ANGEKOMMEN = 0.83;

/**
 * Kopf der Case-Seite: das Bild füllt den Schirm und schrumpft beim Scrollen
 * genau auf den Rahmen des Videos, das dahinter wartet.
 *
 * Die gesamte Geometrie steht in `globals.css` (`.case-hero`), hier entsteht nur
 * `--p` (0 = bildfüllend, 1 = im Rahmen). Drei Dinge sind nicht beliebig:
 *  - Das Bild **liegt über** dem Video, bis es angekommen ist. Sonst träfe ein
 *    Klick auf das Kopfbild den unsichtbaren Play-Knopf und lüde YouTube, bevor
 *    der Datenschutz-Hinweis zu sehen war.
 *  - Der Text hängt nicht an der Hydration: das Einblenden ist reines CSS.
 *  - Kommt jemand mit der Tab-Taste auf den Play-Knopf, springt die Seite zum
 *    Video, statt den Fokus unter dem Bild zu verstecken.
 */
export function CaseHero({ item, hero, loop, klein }: CaseHeroProps) {
  const ref = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start 70px", "end end"] });
  const p = useTransform(scrollYProgress, [0, ANGEKOMMEN], [0, 1]);
  const bild = useTransform(p, (v) => (v >= 1 ? "hidden" : "visible"));
  const titel = useTransform(p, (v) => (v >= 0.6 ? "hidden" : "visible"));

  // Der Kunde steht so groß wie möglich, aber nie breiter als der Schirm:
  // maßgeblich ist das längste Wort („BARMENIAGOTHAER"), Bindestriche trennen.
  const wort = Math.max(...item.client.split(/[\s-]+/).map((w) => w.length));

  return (
    <motion.section
      ref={ref}
      className={`case-hero bg-makec-dark ${klein ? "case-klein" : ""} ${item.video ? "" : "case-ohne-film"}`}
      style={{ "--p": p, "--bild": bild, "--titel": titel } as MotionStyle}
    >
      <span id="film" className="case-anker" aria-hidden="true" />
      <div className="case-stage">
        <div className="case-media">
          <CaseMorph slug={item.slug}>
            <div className="absolute inset-0 overflow-hidden">
              <Image
                src={hero.src}
                alt={hero.alt || item.client}
                fill
                priority
                sizes="100vw"
                style={{ objectPosition: hero.src === item.image.src ? item.imagePosition : undefined }}
                className={`object-cover ${loop ? "" : "animate-[case-zoom_24s_ease-in-out_infinite_alternate]"}`}
              />
              {loop && (
                <LazyVideo
                  src={loop}
                  className="absolute inset-0 h-full w-full object-cover transition-opacity duration-700"
                />
              )}
              <div className="case-schleier pointer-events-none absolute inset-0 bg-gradient-to-t from-makec-dark via-makec-dark/45 to-transparent" />
              <div className="case-schleier pointer-events-none absolute inset-x-0 top-0 h-32 bg-gradient-to-b from-black/75 to-transparent" />
            </div>
          </CaseMorph>
        </div>

        <div className="case-title flex flex-col justify-between px-6 pb-8 pt-5 md:px-10 md:pb-12 md:pt-7 xl:px-[70px]">
          <nav aria-label="Brotkrumen">
            <ol className="flex flex-wrap items-center gap-2 font-gotham text-meta text-white/70">
              <li>
                <Link href="/" className="transition-colors hover:text-white">
                  Startseite
                </Link>
              </li>
              <li aria-hidden="true">/</li>
              <li>
                <Link href="/work" className="transition-colors hover:text-white">
                  Referenzen
                </Link>
              </li>
              <li aria-hidden="true">/</li>
              <li className="text-white">{item.client}</li>
            </ol>
          </nav>

          <div className="flex flex-col gap-8 lg:flex-row lg:items-end lg:justify-between lg:gap-16">
            <h1 className="text-white">
              <span
                className="case-links block"
                style={{ fontSize: `min(${(115 / wort).toFixed(2)}vw, clamp(3rem, 6.4vw, 7.5rem))` }}
              >
                <span className="block animate-[hero-in_0.8s_cubic-bezier(0.16,1,0.3,1)_0.1s_both] text-balance pr-[0.15em] font-gotham font-bold uppercase italic leading-[0.92] tracking-[-0.05em] [--von-y:0.5em]">
                  {item.client}
                </span>
              </span>{" "}
              <span className="case-rechts block">
                <span className="mt-3 block max-w-[24ch] animate-[hero-in_0.8s_cubic-bezier(0.16,1,0.3,1)_0.25s_both] text-balance pr-[0.15em] font-garamond text-[clamp(1.75rem,1.2rem+2.2vw,4rem)] font-semibold italic leading-[1.02] [--von-y:0.7em] md:mt-4">
                  {item.project}
                </span>
              </span>
            </h1>
            {item.video && (
              <div className="shrink-0 animate-[hero-in_0.8s_ease-out_0.5s_both] [--von-y:20px]">
                <PillButton href="#film" size="md">
                  Video ansehen
                </PillButton>
              </div>
            )}
          </div>
        </div>

        <div
          className="case-player"
          onFocus={() => {
            if (p.get() < 1) document.getElementById("film")?.scrollIntoView();
          }}
        >
          {/* Farbiger Schein hinter dem Video: dasselbe Bild, winzig geladen und
              weichgezeichnet — die Farbe kommt damit immer vom Motiv selbst. */}
          <Image
            src={hero.src}
            alt=""
            aria-hidden="true"
            width={64}
            height={36}
            className="case-schein"
          />
          {/* Nur auf dem Handy: dort ist der Rahmen flach, über ihm bliebe es leer.
              Dekoration, der Name steht schon in der h1. */}
          <p aria-hidden="true" className="case-schild px-1">
            <span className="block font-gotham text-meta uppercase tracking-[0.2em] text-white/70">{item.client}</span>
            <span className="mt-2 block text-balance font-garamond text-[1.875rem] font-semibold italic leading-[1.05] text-white">
              {item.project}
            </span>
          </p>
          <div className="relative">
            <VideoFacade
              videoUrl={item.video ?? null}
              posterUrl={(item.poster ?? hero).src}
              alt={`${item.client} — ${item.project}`}
            />
          </div>
        </div>
      </div>
    </motion.section>
  );
}
