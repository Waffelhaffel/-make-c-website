/**
 * Die Case-Seiten unter /work/<slug> (`lib/content/casePages.ts`).
 * Der Text wird gegen `lib/content/cases.ts` geprüft, nicht gegen eine Kopie hier.
 */
import { chromium, sleep, BASE, CHROME } from "./config.mjs";
import { CASES } from "../lib/content/cases.ts";
import { CASE_PAGES, CASE_PAGE_SLUGS } from "../lib/content/casePages.ts";

const rows = [];
const check = (n, ok, d) => { rows.push({ n, ok, d }); console.log(`${ok ? "OK  " : "FAIL"}  ${n}  ${JSON.stringify(d)}`); };
const glatt = (s) => s.replace(/\s+/g, " ").trim();
const fall = (slug) => CASES.find((c) => c.slug === slug);
const OHNE_SEITE = CASES.find((c) => !(c.slug in CASE_PAGES)).slug;

const browser = await chromium.launch({ executablePath: CHROME, headless: true });

/** Arbeitet `liste` mit vier Seiten gleichzeitig ab. */
const jeSeite = async (liste, optionen, fn) => {
  const rest = [...liste];
  await Promise.all([1, 2, 3, 4].map(async () => {
    const ctx = await browser.newContext(optionen);
    for (let x; (x = rest.shift()); ) { const p = await ctx.newPage(); await fn(x, p); await p.close(); }
    await ctx.close();
  }));
};

// 1–3) Je Seite: Text wörtlich, Verweise, Konsole, keine fremden Hosts --------
{
  const text = [], fremd = [], konsole = [], verweise = [];
  await jeSeite(CASE_PAGE_SLUGS, { viewport: { width: 1440, height: 900 } }, async (slug, p) => {
    p.on("console", (m) => { if (["error", "warning"].includes(m.type())) konsole.push(`${slug}: ${m.text().slice(0, 140)}`); });
    p.on("pageerror", (e) => konsole.push(`${slug}: ${String(e).slice(0, 140)}`));
    p.on("request", (r) => { if (/^https?:/.test(r.url()) && !r.url().startsWith(BASE)) fremd.push(`${slug}: ${r.url().slice(0, 90)}`); });
    const res = await p.goto(`${BASE}/work/${slug}`, { waitUntil: "networkidle" });
    // Bis unten durchscrollen, damit auch nachgeladene Bilder und Videos zählen.
    for (let y = 0; y < 9000; y += 800) { await p.evaluate((v) => window.scrollTo({ top: v, behavior: "instant" }), y); await sleep(60); }
    const ist = await p.evaluate(() => ({
      text: document.querySelector("main").textContent.replace(/\s+/g, " "),
      links: [...document.querySelectorAll("main a")].map((a) => a.getAttribute("href")),
    }));
    const c = fall(slug);
    const soll = [c.client, c.project, ...c.summary.split("\n\n"), ...(c.credits ?? []).flatMap((x) => [x.role, x.name ?? x.value]), ...(c.services ?? [])];
    const fehlt = soll.filter(Boolean).filter((s) => !ist.text.includes(glatt(s)));
    if (res.status() !== 200 || fehlt.length || c.quote) text.push({ slug, status: res.status(), fehlt, quote: !!c.quote });
    if (!CASE_PAGES[slug].related.every((r) => r !== slug && r in CASE_PAGES && ist.links.includes(`/work/${r}`))) verweise.push(slug);
  });
  check("1-text-woertlich", text.length === 0, { seiten: CASE_PAGE_SLUGS.length, abweichend: text });
  check("1-verweise-auf-andere-cases", verweise.length === 0, { fehlend: verweise });
  check("2-keine-fremden-hosts", fremd.length === 0, { fremd: fremd.slice(0, 4) });
  check("3-konsole", konsole.length === 0, { konsole: konsole.slice(0, 4) });
}

// 4) Kein Text läuft aus dem Bild oder in den Nachbarn (gemessen am Text selbst) -
{
  const raus = [];
  await jeSeite(CASE_PAGE_SLUGS, { viewport: { width: 1440, height: 900 }, reducedMotion: "reduce" }, async (slug, p) => {
    await p.goto(`${BASE}/work/${slug}`, { waitUntil: "load" });
    for (const width of [320, 360, 390, 430, 768, 1024, 1440]) {
      await p.setViewportSize({ width, height: 900 });
      await sleep(80);
      const messen = () => p.evaluate(() => {
        const out = [], w = document.createTreeWalker(document.querySelector("main"), NodeFilter.SHOW_TEXT);
        while (w.nextNode()) {
          const n = w.currentNode, el = n.parentElement;
          if (!n.textContent.trim() || el.closest(".sr-only") || !el.getClientRects().length) continue;
          const r = document.createRange(); r.selectNodeContents(n);
          let box = el; while (getComputedStyle(box).display === "inline") box = box.parentElement;
          const b = box.getBoundingClientRect();
          for (const q of r.getClientRects()) if (q.left < -1 || q.right > innerWidth + 1 || q.right > b.right + 2) { out.push(n.textContent.trim().slice(0, 30)); break; }
        }
        return out;
      });
      // Unter Last trifft die Messung mitten in den Umbau (Fenster schon schmal,
      // Schrift noch groß). Ein echter Überlauf steht auch beim zweiten Mal da.
      let t = await messen();
      if (t.length) { await sleep(500); t = await messen(); }
      if (t.length) raus.push({ slug, width, t: t.slice(0, 3) });
    }
  });
  check("4-kein-textueberlauf", raus.length === 0, { raus: raus.slice(0, 6), anzahl: raus.length });
}

// 5) Kopf: „Video ansehen" landet auf dem Film, Bild und Rahmen decken sich ----
for (const [name, viewport] of [["desktop", { width: 1440, height: 900 }], ["handy", { width: 390, height: 844 }]]) {
  const ctx = await browser.newContext({ viewport });
  const p = await ctx.newPage();
  const player = [];
  await p.route(/youtube|vimeo|ytimg|google/, (r) => { player.push(new URL(r.request().url()).host); return r.abort(); });
  await p.goto(`${BASE}/work/merkur`, { waitUntil: "networkidle" });
  // Oben trifft ein Klick in die Mitte das Kopfbild, nie den Play-Knopf dahinter.
  await p.mouse.click(viewport.width / 2, 70 + (viewport.height - 70) / 2 - 30);
  await sleep(400);
  const vorKlick = player.length;
  await p.locator("main a[href='#film']").click();
  await sleep(2000);
  const r = await p.evaluate(() => {
    const m = document.querySelector(".case-media").getBoundingClientRect(), v = document.querySelector(".case-player button").getBoundingClientRect();
    return { bildVerdeckt: getComputedStyle(document.querySelector(".case-media")).visibility, abstand: Math.max(...["left", "top", "width", "height"].map((k) => Math.abs(m[k] - v[k]))), imBild: v.top >= 70 && v.bottom <= innerHeight };
  });
  await p.locator(".case-player button").first().click();
  await sleep(800);
  check(`5-kopf-${name}`, vorKlick === 0 && r.bildVerdeckt === "hidden" && r.abstand < 2 && r.imBild && player.includes("www.youtube-nocookie.com"), { vorKlick, ...r, nachKlick: [...new Set(player)] });
  await ctx.close();
}

// 6) „Bewegung reduzieren": Bild und Film stehen untereinander, nichts läuft ---
{
  const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 }, reducedMotion: "reduce" });
  const p = await ctx.newPage();
  await p.goto(`${BASE}/work/merkur`, { waitUntil: "networkidle" });
  const r = await p.evaluate(() => {
    const m = document.querySelector(".case-media").getBoundingClientRect(), v = document.querySelector(".case-player").getBoundingClientRect();
    return { untereinander: v.top >= m.bottom - 1, video: document.querySelector(".case-media video")?.currentSrc || null, blass: [...document.querySelectorAll(".case-lit > *")].filter((e) => getComputedStyle(e).opacity !== "1").length };
  });
  check("6-bewegung-reduzieren", r.untereinander && !r.video && r.blass === 0, r);
  await ctx.close();
}

// 7–9) Alte Adressen, ?case= und Cases ohne eigene Seite ------------------------
{
  const ziel = async (pfad) => { const r = await fetch(BASE + pfad, { redirect: "manual" }); return `${r.status} ${(r.headers.get("location") ?? "").replace(BASE, "")}`; };
  const falsch = [];
  for (const [von, nach] of [
    ...CASE_PAGE_SLUGS.map((s) => [`/portfolio/${s}`, `/work/${s}`]),
    ["/portfolio/zieglers-zeitgeist", "/work/zeitgeist"],
    ["/portfolio/thermengruppe-josef-wund", "/work/wundholding"],
    ["/portfolio/bih", "/work/cwh-bih-sbv-wahl"],
    [`/portfolio/${OHNE_SEITE}`, `/work?case=${OHNE_SEITE}`],
  ]) { const z = await ziel(von); if (z !== `308 ${nach}`) falsch.push({ von, z }); }
  check("7-alte-portfolio-adressen", falsch.length === 0, { falsch });

  const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
  const p = await ctx.newPage();
  await p.goto(`${BASE}/work?case=merkur`, { waitUntil: "networkidle" });
  await p.waitForURL("**/work/merkur", { timeout: 4000 }).catch(() => {});
  const mitSeite = new URL(p.url()).pathname;
  await p.goto(`${BASE}/work?case=${OHNE_SEITE}`, { waitUntil: "networkidle" });
  await sleep(900);
  const fenster = await p.evaluate(() => !!document.querySelector('[role="dialog"][aria-modal="true"]'));
  check("8-case-parameter", mitSeite === "/work/merkur" && fenster, { mitSeite, ohneSeite: OHNE_SEITE, fenster });

  await p.goto(`${BASE}/work`, { waitUntil: "networkidle" });
  const kacheln = await p.evaluate(() => ({ links: document.querySelectorAll('main .grid a[href^="/work/"]').length, knoepfe: document.querySelectorAll("main .grid button").length }));
  const ohne = (await fetch(`${BASE}/work/${OHNE_SEITE}`)).status;
  check("9-uebrige-behalten-das-fenster", kacheln.links === CASE_PAGE_SLUGS.length && kacheln.knoepfe === CASES.length - CASE_PAGE_SLUGS.length && ohne === 404, { ...kacheln, ohneSeite: ohne });
  await ctx.close();
}

await browser.close();
const failed = rows.filter((r) => !r.ok);
console.log(`\n=== ${rows.length - failed.length}/${rows.length} bestanden ===`);
if (failed.length) console.log("FEHLGESCHLAGEN:\n" + failed.map((f) => ` - ${f.n}: ${JSON.stringify(f.d)}`).join("\n"));
process.exit(failed.length ? 1 : 0);
