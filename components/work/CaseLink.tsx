"use client";

import Link from "next/link";
import { ViewTransition, type ReactNode } from "react";

import { casePagePath } from "@/lib/content/casePages";

/** Kachel-Hülle aller Raster: führt auf die Seite des Cases. */
export function CaseLink({ slug, className, children }: { slug: string; className?: string; children: ReactNode }) {
  return (
    <Link href={casePagePath(slug)} data-cursor="VIEW" className={className}>
      {children}
    </Link>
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
