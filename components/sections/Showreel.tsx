"use client";

import { useState, useRef } from "react";
import { MotionSection } from "@/components/ui/MotionSection";
import { motion, AnimatePresence } from "framer-motion";
import { Play } from "lucide-react";
import Image from "next/image";
import { MixedHeadline } from "@/components/ui/MixedHeadline";
import type { LandingShowreel } from "@/lib/content/types";

type ShowreelProps = {
  data: LandingShowreel;
};

function detectVideoKind(url: string | undefined): "vimeo" | "youtube" | "file" | null {
  if (!url) return null;
  const lower = url.toLowerCase();
  if (lower.includes("vimeo.com")) return "vimeo";
  if (lower.includes("youtube.com") || lower.includes("youtu.be")) return "youtube";
  return "file";
}

function vimeoEmbedUrl(url: string): string | null {
  const m = url.match(/vimeo\.com\/(?:video\/)?(\d+)/);
  if (!m) return null;
  return `https://player.vimeo.com/video/${m[1]}?autoplay=1&title=0&byline=0&portrait=0`;
}

function youtubeEmbedUrl(url: string): string | null {
  const m =
    url.match(/(?:youtube\.com\/watch\?v=|youtu\.be\/|youtube\.com\/embed\/)([\w-]+)/);
  if (!m) return null;
  return `https://www.youtube.com/embed/${m[1]}?autoplay=1&rel=0`;
}

export function Showreel({ data }: ShowreelProps) {
  const [isPlaying, setIsPlaying] = useState(false);
  const videoRef = useRef<HTMLVideoElement>(null);
  /**
   * Merker, damit der Autostart **genau einmal je Öffnen** greift. `canplay`
   * feuert auch nach einem Sprung in der Zeitleiste; ohne den Merker würde ein
   * pausierter Player nach jedem Spulen von selbst weiterlaufen.
   */
  const autostartGenutzt = useRef(false);

  const videoUrl = data.videoUrl;
  const kind = detectVideoKind(videoUrl);
  const isEmbed = kind === "vimeo" || kind === "youtube";
  const embedSrc =
    kind === "vimeo" && videoUrl
      ? vimeoEmbedUrl(videoUrl)
      : kind === "youtube" && videoUrl
        ? youtubeEmbedUrl(videoUrl)
        : null;

  const handlePlay = () => {
    autostartGenutzt.current = false;
    setIsPlaying(true);
    // ⚠️ Hier steht bewusst **kein** `videoRef.current.play()` mehr. Bis
    // 01.09.2026 stand es hier und lief immer ins Leere: das `<video>` existiert
    // zu diesem Zeitpunkt noch nicht. `AnimatePresence mode="wait"` hängt es
    // erst ein, wenn das Standbild fertig ausgeblendet ist — gemessen war 200 ms
    // nach dem Klick kein `<video>` im DOM, der Ref also `null`. Folge: der
    // Besucher klickte auf Play und bekam einen **pausierten** Player, den er
    // ein zweites Mal starten musste. Der Start hängt deshalb jetzt am Element
    // selbst (`autoPlay` + `onCanPlay` unten), nicht an diesem Handler.
  };

  const handleClose = () => {
    setIsPlaying(false);
    autostartGenutzt.current = false;
    if (!isEmbed) {
      videoRef.current?.pause();
      if (videoRef.current) videoRef.current.currentTime = 0;
    }
  };

  /**
   * Startet die lokale Datei, sobald sie abspielbar ist.
   *
   * Der Klick auf den Play-Kreis ist die Nutzerinteraktion, die unstummes
   * Abspielen erlaubt — die Autoplay-Sperren der Browser greifen hier also
   * nicht. Sollte ein Browser es doch abweisen, ist das kein Fehlerfall: die
   * Steuerleiste steht sichtbar daneben, der Besucher kann selbst starten.
   * Deshalb ein geschlucktes `catch` und keine Fehlerbehandlung.
   *
   * ⚠️ Kein `prefers-reduced-motion`-Gate wie in `LazyVideo`: dort geht es um
   * Videos, die **von sich aus** loslaufen. Hier hat der Besucher ausdrücklich
   * auf Play gedrückt — das zu unterdrücken wäre keine Rücksicht, sondern ein
   * kaputter Button.
   */
  const starteAutomatisch = () => {
    if (autostartGenutzt.current) return;
    const video = videoRef.current;
    if (!video) return;
    autostartGenutzt.current = true;
    video.play().catch(() => {});
  };

  const handleContextMenu = (e: React.MouseEvent) => {
    e.preventDefault();
    return false;
  };

  return (
    <MotionSection className="relative pt-16 md:pt-20 pb-16 md:pb-24 px-6 md:px-12 bg-makec-blue overflow-hidden">
      <div className="relative max-w-[1480px] mx-auto z-10">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.3 }}
          transition={{ duration: 0.6, ease: "easeOut" }}
        >
          <div className="text-center">
            {/* Headline überlappt wie im Figma die Oberkante des Players */}
            <MixedHeadline
              variant="display"
              part1={data.headlinePart1}
              part2={data.headlinePart2}
              slash
              className="relative z-10 -mb-[0.55em] pointer-events-none"
            />
          </div>

          <div className="relative w-full aspect-video bg-black overflow-hidden shadow-2xl shadow-black/40">
            <AnimatePresence mode="wait">
              {!isPlaying ? (
                <motion.button
                  type="button"
                  key="thumbnail"
                  aria-label="Showreel abspielen"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  className="relative block w-full h-full cursor-pointer group text-left focus-visible:outline focus-visible:outline-2 focus-visible:outline-white focus-visible:-outline-offset-4"
                  onClick={handlePlay}
                >
                  <Image
                    src={data.thumbnail.src}
                    alt={data.thumbnail.alt}
                    fill
                    className="object-cover"
                    priority
                    sizes="(max-width: 1024px) 100vw, 1024px"
                  />
                  <div className="absolute inset-0 bg-black/20 group-hover:bg-black/10 transition-colors duration-300" />

                  <div className="absolute inset-0 flex flex-col items-center justify-center z-10">
                    {/* ⚠️ Der Kreis muss mit dem Player mitwachsen, nicht fix
                        stehen. Bis 13.08.2026 waren es unter md feste 96 px —
                        in einem Player, der bei 390 px Viewport nur 192 px hoch
                        ist, also die halbe Bildhöhe (Desktop: 20 %). Der clamp
                        trifft bei 768 px genau die 8,3vw der md-Regel (63,7 px),
                        der Übergang an der Kante ist deshalb stufenlos.
                        Der ganze Player ist der Knopf, der Kreis darf also kleiner
                        sein als ein Daumen. Am 28.12.2026 um rund ein Fünftel
                        verkleinert (User-Wunsch). */}
                    <motion.div
                      whileHover={{ scale: 1.1 }}
                      whileTap={{ scale: 0.95 }}
                      className="w-[clamp(2.5rem,11vw,4rem)] h-[clamp(2.5rem,11vw,4rem)] md:w-[8.3vw] md:h-[8.3vw] md:max-w-[160px] md:max-h-[160px] rounded-full bg-white flex items-center justify-center shadow-lg"
                    >
                      {/* ~35 % des Kreises, wie auf Desktop (2,8 von 8,3vw) */}
                      <Play className="text-makec-dark ml-0.5 md:ml-1 w-[clamp(0.875rem,3.85vw,1.4rem)] h-[clamp(0.875rem,3.85vw,1.4rem)] md:w-[2.8vw] md:h-[2.8vw] md:max-w-[3.25rem] md:max-h-[3.25rem]" fill="currentColor" />
                    </motion.div>

                    {/* mt-3 statt mt-5 auf Mobil: Kreis + Abstand + Zeile füllten
                        vorher 73 % der Playerhöhe, jetzt knapp die Hälfte. */}
                    <span className="mt-3 md:mt-5 uppercase text-white text-base md:text-lg">
                      <span className="font-garamond font-semibold italic">Play</span>
                      <span className="font-garamond font-semibold italic">/</span>
                      <span className="font-gotham font-bold italic text-[0.875em]">Pause</span>
                    </span>
                  </div>
                </motion.button>
              ) : (
                <motion.div
                  key="video"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  className="relative w-full h-full"
                  onContextMenu={handleContextMenu}
                >
                  {isEmbed && embedSrc ? (
                    <iframe
                      src={embedSrc}
                      className="w-full h-full"
                      allow="autoplay; fullscreen; picture-in-picture"
                      allowFullScreen
                      title="Showreel"
                    />
                  ) : (
                    <video
                      ref={videoRef}
                      src={videoUrl}
                      className="w-full h-full object-contain bg-black"
                      controls
                      // Der Regelfall. `onCanPlay` ist der Nachstarter für
                      // Browser, die das Attribut trotz vorangegangenem Klick
                      // ignorieren — dasselbe Muster wie in `Hero.tsx`.
                      autoPlay
                      onCanPlay={starteAutomatisch}
                      controlsList="nodownload noremoteplayback"
                      disablePictureInPicture
                      playsInline
                      onEnded={handleClose}
                      onContextMenu={handleContextMenu}
                    />
                  )}

                  <motion.button
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    onClick={handleClose}
                    className="absolute top-4 right-4 z-20 px-4 py-2 bg-black/70 hover:bg-black/90 backdrop-blur-sm rounded-full text-white text-xs uppercase tracking-widest transition-colors"
                    aria-label="Video schließen"
                  >
                    Schließen
                  </motion.button>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </motion.div>
      </div>
    </MotionSection>
  );
}
