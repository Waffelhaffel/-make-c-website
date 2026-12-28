import type { LocalImage } from "./types";

/**
 * Die Cases mit **eigener Seite** unter `/work/<slug>` (seit 28.12.2026).
 *
 * Wer hier steht, hat eine Seite — jede Kachel (Startseite, /work,
 * Leistungsseiten) verlinkt dann dorthin statt das Fenster zu öffnen
 * (`components/work/CaseOpener.tsx`). Alle anderen Cases behalten das Fenster.
 *
 * ⚠️ **Texte stehen nicht hier, sondern in `cases.ts`** — die Seite zeigt sie
 * wörtlich (User-Vorgabe: „nichts verändern von den Wordings"). Hier liegt nur,
 * was die Seite zusätzlich braucht. `numbers` stammen Wort für Wort aus
 * `summary`/`services` des Cases; keine Zahl eintragen, die dort nicht steht.
 *
 * ⚠️ Ein `quote` am Case wird auf der Seite **nicht** gezeigt: keiner der 17
 * hat eines. Bekommt einer eines, `components/cases/CaseSections.tsx` ergänzen.
 */
export type CasePage = {
  /** Kopfbild, wenn es ein größeres als `image` gibt. */
  hero?: LocalImage;
  /** Stummes Kopf-Video aus `scripts/build-case-loops.mjs`. Ohne: das Bild zoomt langsam. */
  loop?: boolean;
  numbers?: { before?: string; value: string; label: string }[];
  /** Zusätzliche Bilder neben dem Text, hinter `gallery` des Cases. */
  stills?: LocalImage[];
  /** Zwei Cases mit eigener Seite, unten als große Kacheln. */
  related: [string, string];
};

const still = (slug: string, n: number, alt: string): LocalImage => ({
  src: `/work/${slug}-still-${n}.webp`,
  alt,
});

export const CASE_PAGES: Record<string, CasePage> = {
  // ── Die sechs Cases der Startseite ────────────────────────────────────────
  "flughafen-koeln-bonn": {
    hero: { src: "/selected-work/flughafen-koeln-bonn.webp", alt: "Flughafen Köln Bonn — Imagefilm" },
    loop: true,
    numbers: [
      { before: "mehr als", value: "10", label: "Drehtage" },
      { value: "2", label: "Filme" },
      { value: "3", label: "Zielgruppen" },
    ],
    related: ["flughafen-koeln-bonn-last-minute", "wundholding"],
  },
  wundholding: {
    hero: { src: "/selected-work/wundholding.webp", alt: "Thermengruppe Josef Wund — Breathing Planet" },
    loop: true,
    related: ["flughafen-koeln-bonn", "format-tools-katalog"],
  },
  "barmenia-gothaer": {
    hero: { src: "/selected-work/barmenia-gothaer.webp", alt: "BarmeniaGothaer — KI-Avatar Stella" },
    loop: true,
    numbers: [
      { value: "25", label: "Szenen" },
      { value: "5", label: "Charakter-Entwürfe" },
      { value: "6", label: "Locations" },
      { value: "5", label: "Outfit-Alternativen" },
    ],
    stills: [
      still("barmenia-gothaer", 1, "KI-Avatar Stella im virtuellen Studio"),
      still("barmenia-gothaer", 2, "KI-Avatar Stella in Nahaufnahme"),
    ],
    related: ["telekom", "format-tools-katalog"],
  },
  "merkur-lighthouse": {
    hero: { src: "/selected-work/merkur-lighthouse.webp", alt: "MERKUR Lighthouse — Dokumentation" },
    loop: true,
    // Bewusst ohne Dauer: Case-Text („mehr als zwölf Monate") und Leistungsseite
    // („über 15 Monate") widersprechen sich, siehe CLAUDE.md, Offene Punkte.
    numbers: [
      { value: "8", label: "Doku-Folgen" },
      { value: "2", label: "neue Spiele" },
      { before: "über", value: "15.000", label: "Mitarbeiter" },
    ],
    stills: [
      still("merkur-lighthouse", 1, "Leuchtturm zwischen fliegenden Chips"),
      still("merkur-lighthouse", 2, "Zwei Personen von hinten vor Leuchtreklamen bei Nacht"),
      still("merkur-lighthouse", 3, "Mann mit einer großen Glasflasche vor roten Lichtern"),
    ],
    related: ["merkur", "cwh-bih-sbv-wahl"],
  },
  "fom-studio": {
    hero: { src: "/selected-work/fom-studio.webp", alt: "FOM — Studio" },
    loop: true,
    stills: [
      still("fom-studio", 1, "Scheinwerfer an der Studiodecke"),
      still("fom-studio", 2, "Ferngesteuerte Kamera im Studio"),
    ],
    related: ["koeln-marathon", "zurich-sicherheit-im-strassenverkehr"],
  },
  telekom: {
    hero: { src: "/selected-work/telekom.webp", alt: "Telekom — DIGITAL X" },
    loop: true,
    stills: [
      still("telekom", 1, "Auge in Magenta mit eingesetztem X"),
      still("telekom", 2, "Blaues X aus Lichtspuren"),
    ],
    related: ["dmexco-2023", "barmenia-gothaer"],
  },

  // ── Weitere elf ───────────────────────────────────────────────────────────
  "atlantik-bruecke-70-jahre": {
    // Dasselbe Bild ohne Kinobalken und ohne das Logo links, das sonst angeschnitten wäre.
    hero: { src: "/work/atlantik-bruecke-70-jahre-hero.webp", alt: "Atlantik-Brücke — Jubiläumsfilm 70 Jahre" },
    related: ["masco-group", "merkur-lighthouse"],
  },
  "cwh-bih-sbv-wahl": {
    related: ["flughafen-koeln-bonn-last-minute", "zurich-sicherheit-im-strassenverkehr"],
  },
  "dmexco-2023": {
    numbers: [
      { value: "17", label: "Bühnen parallel" },
      { before: "mehr als", value: "1.100", label: "Speaker" },
      { before: "über", value: "65", label: "makerinnen und maker" },
      { value: "2", label: "Messetage" },
    ],
    related: ["koeln-marathon", "telekom"],
  },
  "flughafen-koeln-bonn-last-minute": {
    loop: true,
    numbers: [
      { value: "6", label: "Drehtage" },
      { before: "bis zu", value: "14", label: "Personen im Team" },
      { value: "3", label: "Preview-Clips" },
    ],
    stills: [
      still("flughafen-koeln-bonn-last-minute", 1, "Frau im Mantel läuft nachts durch das Terminal"),
      still("flughafen-koeln-bonn-last-minute", 2, "Frau im Profil vor den Lichtern des Flughafens"),
    ],
    related: ["flughafen-koeln-bonn", "cwh-bih-sbv-wahl"],
  },
  "format-tools-katalog": {
    loop: true,
    stills: [
      still("format-tools-katalog", 1, "3D-Animation eines Hammers"),
      still("format-tools-katalog", 2, "3D-Animation eines roten FORMAT-Werkzeugs"),
    ],
    related: ["wundholding", "barmenia-gothaer"],
  },
  "koeln-marathon": {
    numbers: [
      { value: "41.500", label: "Läuferinnen und Läufer" },
      { before: "mehr als", value: "8", label: "Stunden am Stück" },
      { value: "4", label: "Motorrad-Kameras" },
      { before: "knapp", value: "30", label: "Kolleginnen und Kollegen" },
    ],
    related: ["dmexco-2023", "fom-studio"],
  },
  kpmg: {
    related: ["masco-group", "telekom"],
  },
  "masco-group": {
    related: ["kpmg", "atlantik-bruecke-70-jahre"],
  },
  merkur: {
    loop: true,
    numbers: [
      { value: "1", label: "Imagefilm" },
      { value: "7", label: "Produktvideos" },
      { value: "2", label: "Darsteller" },
    ],
    related: ["merkur-lighthouse", "zeitgeist"],
  },
  zeitgeist: {
    loop: true,
    related: ["merkur", "kpmg"],
  },
  "zurich-sicherheit-im-strassenverkehr": {
    related: ["cwh-bih-sbv-wahl", "format-tools-katalog"],
  },
};

export const CASE_PAGE_SLUGS = Object.keys(CASE_PAGES);
export const hasCasePage = (slug: string) => slug in CASE_PAGES;
export const casePagePath = (slug: string) => `/work/${slug}`;
