"use client";

import { AnimatePresence, motion, useScroll, useTransform, useSpring } from "framer-motion";
import { useEffect, useRef, useState } from "react";
import { Swoosh } from "@/components/ui/Swoosh";
import type { LandingHero } from "@/lib/content/types";

type HeroProps = {
  data: LandingHero;
};

// Intro der H1: die Buchstaben fliegen gestaffelt ein. Als Konstanten, weil
// dieselben Werte auch festlegen, wann Zeile 2 mit dem Wortwechsel anfängt.
const INTRO_DELAY = 0.2;
const INTRO_STAGGER = 0.05;
const INTRO_DURATION = 0.8;
/** Dieselbe Kurve wie `HOUSE_EASE`, als CSS. */
const INTRO_EASE_CSS = "cubic-bezier(0.22,1,0.36,1)";
const HOUSE_EASE = [0.22, 1, 0.36, 1] as const;

/**
 * Takt des Wortwechsels in Zeile 2 („Video &" ↔ „Gen AI", seit 13.11.2026).
 * Stellschraube: alle 3 s ein neues Wort, davon stehen ~1,7 s still — der Rest
 * ist Raus- und Reinrollen.
 */
const CYCLE_MS = 3000;

/**
 * Ein Leerzeichen allein in einem Flex-Item kollabiert auf Breite 0 — „Video &"
 * stünde sonst als „VIDEO&". Deshalb als geschütztes Leerzeichen. (Bis 13.11.2026
 * stand hier `" " → " "`, also Leerzeichen gegen Leerzeichen; es fiel nicht auf,
 * weil keine Zeile eins enthielt.)
 */
const letters = (text: string) => [...text].map((c) => (c === " " ? "\u00A0" : c));

// Der Wechsel im Stil des Intros: Buchstabe für Buchstabe nach oben raus, das
// neue Wort von unten rein. Die Zeile ist die Maske (`overflow-hidden`).
// Mit „Bewegung reduzieren" streicht `MotionConfig` (SiteEffects) die
// y-Bewegung — übrig bleibt ein Überblenden, kein harter Sprung.
const cycleWord = {
  visible: { transition: { staggerChildren: 0.04 } },
  exit: { transition: { staggerChildren: 0.025 } },
};
const cycleLetter = {
  hidden: { y: "100%", opacity: 0 },
  visible: { y: "0%", opacity: 1, transition: { duration: 0.6, ease: HOUSE_EASE } },
  exit: { y: "-100%", opacity: 0, transition: { duration: 0.35, ease: [0.55, 0, 1, 0.45] as const } },
};

/** Handys im Hochformat bekommen eine eigene, schmale Fassung des Videos. */
const HANDY = "(max-width: 599px) and (orientation: portrait)";

/** Luft um jeden Buchstaben: Safari schneidet kursive Überhänge sonst am Kasten ab,
 *  solange er sich bewegt. Padding und Margin heben sich auf, die Position bleibt. */
const LETTER = "inline-block -mx-[0.12em] px-[0.12em]";

export function Hero({ data }: HeroProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const { scrollY } = useScroll();

  // Das Hero-Video soll in **jedem** Browser laufen, sobald jemand die Seite
  // öffnet (User-Entscheidung 22.08.2026) — es gibt hier bewusst keine
  // `prefers-reduced-motion`-Abschaltung wie in `LazyVideo`.
  //
  // `autoPlay muted playsInline` trägt das fast überall, und die Autoplay-Sperre
  // der Browser greift hier ohnehin nicht: die drei Videodateien haben **gar
  // keine Tonspur** (`-an` in `scripts/build-header-video.mjs`), und stumme
  // Wiedergabe ist immer erlaubt. Zwei Fälle blocken trotzdem — iOS im
  // Stromsparmodus und Firefox mit strenger Medien-Einstellung. Für die läuft
  // der Nachstart unten: die erste Eingabe des Besuchers startet das Video.
  //
  // ⚠️ Das hängt bewusst **nichts** vom JavaScript ab, was oberhalb des Falzes
  // sichtbar wäre: das `<video>` samt `autoPlay` steht vollständig im
  // ausgelieferten HTML, der Effekt hier ist reine Absicherung obendrauf.
  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;
    // React setzt `muted` als Property, nicht als Attribut — vor dem Abspielen
    // deshalb noch einmal hart setzen, sonst kann die Sperre doch greifen.
    video.muted = true;

    const events = ["pointerdown", "touchstart", "keydown", "scroll"] as const;
    const cleanup = () => {
      video.removeEventListener("canplay", start);
      for (const event of events) window.removeEventListener(event, start);
    };
    function start() {
      // Ein abgewiesenes play() wirft — dann bleibt es beim nächsten Ereignis.
      video!.play().then(cleanup, () => {});
    }

    video.addEventListener("canplay", start);
    for (const event of events) window.addEventListener(event, start, { passive: true });
    start();
    return cleanup;
  }, []);

  // Der Browser wählt die Quelle nur einmal. Wer das Handy dreht, bekäme sonst den
  // schmalen Streifen auf die ganze Breite gezogen; `load()` lässt neu wählen.
  useEffect(() => {
    const handy = window.matchMedia(HANDY);
    const neuWaehlen = () => videoRef.current?.load();
    handy.addEventListener("change", neuWaehlen);
    return () => handy.removeEventListener("change", neuWaehlen);
  }, []);

  const skewValue = useTransform(scrollY, [0, 1000], [0, -15]);
  const smoothSkew = useSpring(skewValue, { damping: 20, stiffness: 100 });

  // Zeile 2 kann zwischen mehreren Wörtern wechseln. Das erste steht beim
  // Laden und fliegt mit dem Intro ein; erst danach übernimmt der Wechsler.
  const rotation = [data.headlineLine2, ...(data.headlineLine2Cycle ?? [])];
  // `null`: die Intro-Buchstaben stehen noch. Danach der Index in `rotation`.
  // Nur im Effekt gesetzt — das Server-HTML bleibt damit unverändert.
  const [slot, setSlot] = useState<number | null>(null);

  useEffect(() => {
    if (rotation.length < 2) return;
    // Übernehmen, sobald der letzte Buchstabe von Zeile 2 gelandet ist. Der
    // Wechsler zeigt dann dasselbe Wort im selben Aufbau — die Übergabe ist
    // pixelgleich und damit unsichtbar.
    const line2Letters = data.headlineLine1.length + data.headlineLine2.length;
    const handoverMs =
      (INTRO_DELAY + (line2Letters - 1) * INTRO_STAGGER + INTRO_DURATION) * 1000;
    let interval = 0;
    const handover = window.setTimeout(() => {
      setSlot(0);
      interval = window.setInterval(
        () => setSlot((s) => ((s ?? 0) + 1) % rotation.length),
        CYCLE_MS
      );
    }, handoverMs);
    return () => {
      window.clearTimeout(handover);
      window.clearInterval(interval);
    };
  }, [rotation.length, data.headlineLine1, data.headlineLine2]);

  // Das Intro läuft seit 27.12.2026 als CSS-Animation (`hero-in` in globals.css),
  // nicht mehr über framer-motion: `initial={{ opacity: 0 }}` hing an der
  // Hydration, und auf langsamen Handys stand der ganze Text erst nach rund 5 s
  // da. Zeiten und Kurven sind dieselben, der Start ist jetzt das erste Bild.
  // Der Versatz zählt über alle Zeilen durch.
  const letterDelay = (lineIndex: number, charIndex: number) =>
    INTRO_DELAY +
    (lines.slice(0, lineIndex).reduce((n, l) => n + l.text.length, 0) + charIndex) *
      INTRO_STAGGER;

  const lines = [
    { text: data.headlineLine1 },
    { text: data.headlineLine2, rotates: rotation.length > 1 },
    { text: data.headlineLine3 },
  ].filter((line) => line.text);

  return (
    <section ref={containerRef} className="relative">
      <div className="relative min-h-screen flex flex-col pt-[70px] pb-8 px-6 md:px-10 xl:px-[70px] justify-between overflow-hidden">
        <div className="absolute inset-0 z-0 overflow-hidden">
          {/* Fünf Fassungen desselben Videos, geladen wird genau eine: der Browser
              nimmt die erste Quelle, die passt und die er abspielen kann. Zuerst die
              zwei fürs Handy im Hochformat (608×1080, 1 statt gut 2 MB).
              ponytail: Chrome, Edge und Firefox vor Version 120 (Ende 2023) kennen
              `media` hier nicht und zeigen den schmalen Streifen auch am Desktop. AV1 (Chrome, Edge,
              Firefox) ist bei weniger Bytes besser als H.264, HEVC deckt Safari
              ab, H.264 bleibt der Fallback für alles andere.
              ⚠️ Die codecs=-Angaben müssen zu den Dateien passen — stimmt eine
              nicht, überspringt der Browser die Quelle stillschweigend. Gebaut
              und ausgegeben werden sie von scripts/build-header-video.mjs. */}
          <video
            ref={videoRef}
            className="h-full w-full object-cover"
            poster="/header-video-poster.webp"
            autoPlay
            muted
            loop
            playsInline
            preload="auto"
          >
            <source media={HANDY} src="/header-video-handy-av1.mp4" type='video/mp4; codecs="av01.0.04M.08"' />
            <source media={HANDY} src="/header-video-handy-hevc.mp4" type='video/mp4; codecs="hvc1.1.6.L93.B0"' />
            <source src="/header-video-av1.mp4" type='video/mp4; codecs="av01.0.08M.08"' />
            <source src="/header-video-hevc.mp4" type='video/mp4; codecs="hvc1.1.6.L120.B0"' />
            <source src="/header-video.mp4" type='video/mp4; codecs="avc1.640028"' />
          </video>
          <div className="pointer-events-none absolute inset-0 bg-black/30" />
        </div>

        <div className="relative flex-1 flex flex-col justify-center items-start w-full z-10">
          {/* Neigt sich beim Scrollen. Auf dem Handy aus (User-Wunsch 28.12.2026): der
              Winkel hängt an der Position, angehalten steht der Text dort einfach schief. */}
          <motion.div className="w-full max-md:!transform-none" style={{ skewY: smoothSkew }}>
            <h1 className="font-gotham text-[16vw] sm:text-[13vw] lg:text-[10.5vw] leading-[0.95] font-bold italic tracking-[-0.03em] uppercase text-white flex flex-col">
              {/* Screenreader und Suchmaschinen bekommen den ganzen Satz — sichtbar
                  sind Einzelbuchstaben und ein Wort, das wechselt. */}
              <span className="sr-only">
                {[data.headlineLine1, rotation.join(" "), data.headlineLine3]
                  .filter(Boolean)
                  .join(" ")}
              </span>
              {lines.map((line, lineIndex) => (
                /* Rand links nur für die Maske: sonst schneidet sie dem kursiven „A" den Fuß ab. */
                <span key={lineIndex} aria-hidden="true" className="-ml-[0.06em] block overflow-hidden pl-[0.06em]">
                  {line.rotates && slot !== null ? (
                    // Ohne `initial`-Animation beim ersten Mal: das erste Wort
                    // steht schon (Übergabe vom Intro). `mode="wait"`: erst raus,
                    // dann rein — so bleibt die Zeile einzeilig.
                    <AnimatePresence mode="wait" initial={false}>
                      <motion.span
                        key={slot}
                        variants={cycleWord}
                        initial="hidden"
                        animate="visible"
                        exit="exit"
                        className="flex pr-[0.1em]"
                      >
                        {letters(rotation[slot]).map((char, charIndex) => (
                          <motion.span key={charIndex} variants={cycleLetter} className={LETTER}>
                            {char}
                          </motion.span>
                        ))}
                      </motion.span>
                    </AnimatePresence>
                  ) : (
                    /* pr verhindert, dass der Italic-Überhang des letzten Buchstabens abgeschnitten wird */
                    <span className="flex pr-[0.1em]">
                      {letters(line.text).map((char, charIndex) => (
                        <span
                          key={charIndex}
                          className={`${LETTER} [--von-y:100px]`}
                          style={{
                            animation: `hero-in ${INTRO_DURATION}s ${INTRO_EASE_CSS} ${letterDelay(lineIndex, charIndex).toFixed(2)}s both`,
                          }}
                        >
                          {char}
                        </span>
                      ))}
                    </span>
                  )}
                </span>
              ))}
            </h1>
            {data.subheadline && (
              <p className="animate-[hero-in_0.8s_ease-out_1s_both] [--von-x:-20px] font-garamond font-semibold italic text-[clamp(1.5rem,3vw,3rem)] text-white mt-6">
                {data.subheadline}
              </p>
            )}
          </motion.div>
        </div>

        <div className="animate-[hero-in_0.8s_ease-out_1.2s_both] [--von-y:20px] relative flex justify-between font-gotham text-meta text-white w-full z-10">
          <div className="text-left">{data.cornerLeft}</div>
          <div className="text-right">{data.cornerRight}</div>
        </div>
      </div>

      {/* Swoosh sitzt wie im Figma auf der Unterkante des Videos (halb drüber, halb drunter) */}
      <Swoosh className="relative z-10 mx-auto -mb-5 -translate-y-1/2 w-[clamp(12rem,25vw,30.5rem)] text-white" />
    </section>
  );
}
