"use client";

import Link from "next/link";
import { ViewTransition, type ReactNode } from "react";

import { casePagePath, hasCasePage } from "@/lib/content/casePages";
import type { CaseStudy } from "@/lib/content/types";

type CaseOpenerProps = {
  item: CaseStudy;
  /** Öffnet das Fenster — nur für Cases ohne eigene Seite. */
  onOpen: (item: CaseStudy) => void;
  className?: string;
  children: ReactNode;
};

/** Kachel-Hülle aller drei Raster: Link zur Case-Seite oder Knopf fürs Fenster. */
export function CaseOpener({ item, onOpen, className, children }: CaseOpenerProps) {
  return hasCasePage(item.slug) ? (
    <Link href={casePagePath(item.slug)} data-cursor="VIEW" className={className}>
      {children}
    </Link>
  ) : (
    <button type="button" onClick={() => onOpen(item)} data-cursor="VIEW" className={className}>
      {children}
    </button>
  );
}

/**
 * Lässt das Kachelbild beim Klick zum Kopfbild der Case-Seite werden (native
 * View Transition). Browser ohne Unterstützung wechseln einfach die Seite.
 * ⚠️ Je Seite darf ein Slug nur **einmal** so umhüllt sein, sonst fällt der
 * Übergang aus.
 */
export function CaseMorph({ slug, children }: { slug: string; children: ReactNode }) {
  return (
    <ViewTransition name={`case-${slug}`} share="case-morph" default="none">
      {children}
    </ViewTransition>
  );
}
