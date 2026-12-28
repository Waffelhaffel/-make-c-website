import { join } from "node:path";
import sharp from "sharp";

import { CASE_PAGES, CASE_PAGE_SLUGS } from "@/lib/content/casePages";
import { getCasesBySlugs } from "@/lib/content/cases";
import { OG_FOOTER, brandOgImage, ogImage } from "@/lib/og";

// OG-Bild je Case: das Kopfbild, abgedunkelt, darauf Kunde und Projekt.
export const dynamic = "force-static";

export function generateStaticParams() {
  return CASE_PAGE_SLUGS.map((slug) => ({ slug }));
}

export async function GET(_request: Request, context: { params: Promise<{ slug: string }> }) {
  const { slug } = await context.params;
  const [item] = getCasesBySlugs([slug]);
  if (!item || !CASE_PAGES[slug]) return brandOgImage();

  // Satori liest kein WebP, deshalb der Umweg über JPEG.
  const bild = await sharp(join(process.cwd(), "public", (CASE_PAGES[slug].hero ?? item.image).src))
    .resize(1200, 630, { fit: "cover" })
    .jpeg({ quality: 80 })
    .toBuffer();

  return ogImage({
    part1: item.client,
    part2: item.project,
    footer: OG_FOOTER,
    slash: false,
    background: `data:image/jpeg;base64,${bild.toString("base64")}`,
  });
}
