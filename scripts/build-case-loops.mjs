/**
 * Schneidet die stummen Kopf-Videos der Case-Seiten (`/work/<slug>`).
 *
 *   node scripts/build-case-loops.mjs            # alle
 *   node scripts/build-case-loops.mjs merkur …   # nur diese
 *
 * Quelle:  assets/masters/ (gitignored) — Showreel, Header-Video, Leistungs-Loops
 * Ziel:    public/work-loops/<case-slug>.mp4   → `loop: true` in lib/content/casePages.ts
 *
 * ⚠️ **Welche Szene zu welchem Case gehört, ist nachgesehen, nicht geraten**
 * (28.12.2026): jede Szene wurde gegen den Film des Cases bzw. dessen Standbilder
 * verglichen. Der Showreel mischt alle Kunden — wer hier eine Szene ergänzt,
 * prüft das genauso, sonst zeigt eine Kundenseite Material eines anderen Kunden.
 *
 * Dazu entstehen Standbilder (`STANDBILDER` → public/work/<slug>-still-N.webp) für
 * die Cases, zu denen es keine Produktionsfotos gibt.
 *
 * Zeiten in Sekunden, ein bis zwei Bilder neben dem Schnitt, damit kein Bild der
 * Nachbarszene aufblitzt. `zurueck: true` hängt die Szene rückwärts an (nur für
 * Material ohne erkennbare Laufrichtung), `langsam` streckt mit Zwischenbildern.
 */
import { execFile } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { promisify } from "node:util";
import sharp from "sharp";

const run = promisify(execFile);
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const SRC = path.join(ROOT, "assets", "masters");
const OUT = path.join(ROOT, "public", "work-loops");

const HEADER = "header/Makec_Web_Header.mp4";
const REEL = "showreel/Makec_Showreel_260827.mp4";
const REEL_ALT = "showreel/showreel-bis-20260901.mp4";
const STUDIO = "leistungen-loops/Makec_Web_Loop_Studiobau.mp4";
const MOTION = "leistungen-loops/Makec_Web_Loop_MotionDesign.mp4";
const AI = "leistungen-loops/Makec_Web_Loop_AI.mp4";
const BRANDED = "leistungen-loops/Makec_Web_Loop_BrandedEntertainment.mp4";

const WIDTH = 1600;
const CRF = 30;

const MAPPING = {
  "flughafen-koeln-bonn": [
    { von: REEL, ab: 41.24, bis: 42.76, zurueck: true },
    { von: REEL_ALT, ab: 23.08, bis: 23.92 },
  ],
  "flughafen-koeln-bonn-last-minute": [
    { von: HEADER, ab: 5.36, bis: 6.16, langsam: 2 },
    { von: HEADER, ab: 6.24, bis: 7.0, langsam: 2 },
  ],
  wundholding: [
    { von: HEADER, ab: 16.72, bis: 17.64 },
    { von: HEADER, ab: 0, bis: 1.0 },
    { von: REEL_ALT, ab: 0.36, bis: 1.24 },
    { von: HEADER, ab: 20.2, bis: 21.16 },
  ],
  "barmenia-gothaer": [
    { von: HEADER, ab: 11.24, bis: 12.4 },
    { von: REEL, ab: 28.84, bis: 29.64 },
    { von: REEL, ab: 29.72, bis: 30.4 },
  ],
  "merkur-lighthouse": [
    { von: REEL, ab: 35.24, bis: 36.76 },
    { von: BRANDED, ab: 0, bis: 0.76 },
    { von: REEL, ab: 32.92, bis: 33.84 },
    { von: BRANDED, ab: 3.6, bis: 4.88 },
  ],
  "fom-studio": [
    { von: STUDIO, ab: 0, bis: 0.8 },
    { von: STUDIO, ab: 0.88, bis: 1.68 },
    { von: STUDIO, ab: 1.8, bis: 2.32 },
    { von: STUDIO, ab: 4.44, bis: 4.84 },
  ],
  telekom: [
    { von: HEADER, ab: 7.36, bis: 8.52, zurueck: true },
    { von: MOTION, ab: 4.36, bis: 4.96, zurueck: true },
  ],
  "format-tools-katalog": [
    { von: HEADER, ab: 14.12, bis: 15.52 },
    { von: MOTION, ab: 2.0, bis: 3.44 },
  ],
  merkur: [
    { von: HEADER, ab: 2.56, bis: 3.88 },
    { von: REEL_ALT, ab: 4.28, bis: 5.5 },
    { von: REEL_ALT, ab: 14.8, bis: 16.2 },
  ],
  zeitgeist: [
    { von: REEL_ALT, ab: 24.0, bis: 26.52 },
    { von: REEL_ALT, ab: 18.44, bis: 19.24 },
    { von: REEL_ALT, ab: 7.84, bis: 8.4 },
  ],
  // Triceratops an der S-Bahn-Station Ehrenfeld: die Szene aus dem Dino-Spot.
  "koelner-zoo": [{ von: AI, ab: 3.04, bis: 4.0, langsam: 3 }],
  // Weißer Yaris Cross mit Fahrrad am Heck, derselbe Wagen wie auf dem Teamfoto.
  "toyota-cross-und-quer": [
    { von: REEL, ab: 12.08, bis: 12.6, langsam: 3 },
    { von: REEL, ab: 12.68, bis: 13.2, langsam: 3 },
  ],
};

/** Slug → [Quelle, Sekunde] je Standbild. */
const STANDBILDER = {
  "flughafen-koeln-bonn-last-minute": [[HEADER, 5.6], [HEADER, 6.6]],
  "barmenia-gothaer": [[HEADER, 12.1], [REEL, 29.3]],
  "merkur-lighthouse": [[REEL, 35.8], [BRANDED, 0.4], [BRANDED, 4.3]],
  "fom-studio": [[STUDIO, 1.3], [STUDIO, 2.1]],
  telekom: [[HEADER, 7.9], [MOTION, 4.7]],
  "format-tools-katalog": [[HEADER, 14.8], [MOTION, 3.0]],
  "koelner-zoo": [[AI, 3.4]],
  "toyota-cross-und-quer": [[REEL, 12.3], [REEL, 12.96]],
};

fs.mkdirSync(OUT, { recursive: true });

// ⚠️ Umweg über PNG: der Homebrew-ffmpeg hier hat keinen WebP-Encoder.
async function standbild(slug, [von, sekunde], i) {
  const { stdout } = await run("ffmpeg", [
    "-ss", String(sekunde), "-i", path.join(SRC, von),
    "-frames:v", "1", "-f", "image2pipe", "-vcodec", "png", "-",
  ], { encoding: "buffer", maxBuffer: 1 << 26 });
  await sharp(stdout)
    .resize({ width: WIDTH })
    .webp({ quality: 82 })
    .toFile(path.join(ROOT, "public", "work", `${slug}-still-${i + 1}.webp`));
}

async function bauen(slug, szenen) {
  const dateien = [...new Set(szenen.map((s) => s.von))];
  const teile = [];
  const filter = szenen.flatMap((s, i) => {
    const basis =
      `[${dateien.indexOf(s.von)}:v]trim=${s.ab}:${s.bis},setpts=PTS-STARTPTS,` +
      `scale=${WIDTH}:-2,setsar=1` +
      (s.langsam ? `,minterpolate=fps=${25 * s.langsam}:mi_mode=mci,setpts=${s.langsam}*PTS` : "") +
      ",fps=25";
    if (!s.zurueck) {
      teile.push(`[v${i}]`);
      return [`${basis}[v${i}]`];
    }
    teile.push(`[v${i}]`, `[r${i}]`);
    return [`${basis},split[v${i}][t${i}]`, `[t${i}]reverse[r${i}]`];
  });
  filter.push(`${teile.join("")}concat=n=${teile.length}:v=1[aus]`);

  const ziel = path.join(OUT, `${slug}.mp4`);
  await run("ffmpeg", [
    "-y",
    ...dateien.flatMap((d) => ["-i", path.join(SRC, d)]),
    "-filter_complex", filter.join(";"),
    "-map", "[aus]", "-an",
    "-c:v", "libx264", "-profile:v", "high", "-preset", "slow",
    "-crf", String(CRF), "-pix_fmt", "yuv420p", "-movflags", "+faststart",
    ziel,
  ], { maxBuffer: 1 << 26 });
  console.log(`${slug.padEnd(34)} ${(fs.statSync(ziel).size / 1048576).toFixed(2)} MB`);
}

const nur = process.argv.slice(2);
const unbekannt = nur.filter((s) => !MAPPING[s]);
if (unbekannt.length) throw new Error(`kein Eintrag für: ${unbekannt.join(", ")}`);
const slugs = nur.length ? nur : Object.keys(MAPPING);
// Je drei gleichzeitig: x264 nutzt ohnehin mehrere Kerne.
for (let i = 0; i < slugs.length; i += 3) {
  await Promise.all(slugs.slice(i, i + 3).map((s) => bauen(s, MAPPING[s])));
}
for (const slug of slugs) {
  await Promise.all((STANDBILDER[slug] ?? []).map((q, i) => standbild(slug, q, i)));
}
