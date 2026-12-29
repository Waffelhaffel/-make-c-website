import type { LocalImage } from "./types";

/**
 * Was die Seite eines Cases (`/work/<slug>`) über `cases.ts` hinaus braucht.
 *
 * Seit 29.12.2026 hat **jeder** Case eine Seite (vorher 17, der Rest ging in
 * einem Fenster auf). Ein Eintrag hier ist freiwillig: ein Case ohne läuft mit
 * seinem Kachelbild als Kopf und zwei Cases derselben Leistung als Verweis.
 *
 * ⚠️ **Texte stehen nicht hier, sondern in `cases.ts`** — die Seite zeigt sie
 * wörtlich (User-Vorgabe: „nichts verändern von den Wordings"). `numbers`
 * stammen Wort für Wort aus `summary`/`services` des Cases; keine Zahl
 * eintragen, die dort nicht steht.
 */
export type CasePage = {
  /** Kopfbild, wenn es ein größeres als `image` gibt. */
  hero?: LocalImage;
  /** Stummes Kopf-Video aus `scripts/build-case-loops.mjs`. Ohne: das Bild zoomt langsam. */
  loop?: boolean;
  /**
   * Das einzige Bild ist unter 1000 px breit. Bildfüllend wäre es matschig,
   * deshalb startet es unscharf und wird beim Scrollen in einem kleineren
   * Rahmen scharf (`.case-klein` in `globals.css`). Weg damit, sobald ein
   * größeres Foto da ist.
   */
  klein?: boolean;
  numbers?: { before?: string; value: string; label: string }[];
  /** Zusätzliche Bilder neben dem Text, hinter `gallery` des Cases. */
  stills?: LocalImage[];
  /** Zwei Cases, unten als große Kacheln. */
  related?: [string, string];
};

const still = (slug: string, n: number, alt: string): LocalImage => ({
  src: `/work/${slug}-still-${n}.webp`,
  alt,
});

export const CASE_PAGES: Partial<Record<string, CasePage>> = {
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
    related: ["db-schenker", "koeln-marathon"],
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

  // ── Bis 29.12.2026 nur im Fenster ─────────────────────────────────────────
  "koelnmesse-anuga-pressekonferenz": {
    related: ["barmenia-gothaer", "anuga-live-stream"],
  },
  "the-perfect-jean": {
    // Das Kachelbild ist hochkant; das Standbild trägt auf dem Desktop und zeigt
    // auf dem Handy genau das Hochformat in der Mitte.
    hero: { src: "/work/the-perfect-jean-poster.webp", alt: "„The perfect Jean“ — KI-generierter Werbeclip im Hochformat" },
    related: ["koelner-zoo", "buga-2023-ki-chatbot"],
  },
  "koelner-zoo": {
    loop: true,
    stills: [still("koelner-zoo", 1, "Triceratops läuft unter der S-Bahn-Station Köln-Ehrenfeld hindurch")],
    related: ["the-perfect-jean", "barmenia-gothaer"],
  },
  "db-schenker": {
    klein: true,
    related: ["fom-studio", "zurich-strategiegarten-2023"],
  },
  "zurich-strategiegarten-2023": {
    numbers: [
      { before: "über", value: "2.000", label: "Mitarbeiterinnen und Mitarbeiter" },
      { before: "über", value: "80", label: "Content-Pieces" },
    ],
    related: ["zurich-sicherheit-im-strassenverkehr", "koeln-marathon"],
  },
  "mvv-energie-ag-buga-ar-app": {
    related: ["buga-2023-ki-chatbot", "koelner-zoo"],
  },
  "buga-2023-ki-chatbot": {
    klein: true,
    related: ["mvv-energie-ag-buga-ar-app", "koelnmesse-anuga-pressekonferenz"],
  },
  "workshop-selber-drehen-und-schneiden": {
    klein: true,
    related: ["high-tech-gruenderfonds", "koelnmesse-anuga-pressekonferenz"],
  },
  aldi: {
    related: ["obi-gartenmagazin", "simon-mobile"],
  },
  "obi-gartenmagazin": {
    related: ["bdsi-twitter-videos", "format-tools-katalog"],
  },
  "simon-mobile": {
    klein: true,
    related: ["gothaer-versicherung", "aldi"],
  },
  "bdsi-twitter-videos": {
    related: ["obi-gartenmagazin", "format-tools-katalog"],
  },
  "high-tech-gruenderfonds": {
    related: ["workshop-selber-drehen-und-schneiden", "zeitgeist"],
  },
  "greentech-festival": {
    related: ["anuga-live-stream", "dmexco-2023"],
  },
  "gothaer-versicherung": {
    related: ["barmenia-gothaer", "simon-mobile"],
  },
  "toyota-cross-und-quer": {
    loop: true,
    stills: [
      still("toyota-cross-und-quer", 1, "Weißer Toyota auf einer Waldstraße, von oben gefilmt"),
      still("toyota-cross-und-quer", 2, "Weißer Toyota mit Fahrrad am Heck auf der Landstraße"),
    ],
    related: ["masco-group", "aldi"],
  },
  "anuga-live-stream": {
    numbers: [
      { value: "10", label: "Tage" },
      { before: "mehr als", value: "100", label: "Speaker" },
      { value: "6", label: "Bühnen" },
      { before: "ca.", value: "74", label: "Stunden Programm" },
    ],
    related: ["koelnmesse-anuga-pressekonferenz", "greentech-festival"],
  },
};

export const casePagePath = (slug: string) => `/work/${slug}`;
