"use client";

import { useEffect, useRef } from "react";
import { animate, inView } from "framer-motion";

/** Zählt beim Einblenden hoch. Im HTML steht von Anfang an der Endwert. */
export function CountUp({ value }: { value: string }) {
  const ref = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const ziel = Number(value.replace(/\./g, ""));
    let lauf: ReturnType<typeof animate> | undefined;
    const stop = inView(el, () => {
      lauf = animate(0, ziel, {
        duration: 1.6,
        ease: [0.16, 1, 0.3, 1],
        onUpdate: (v) => (el.textContent = Math.round(v).toLocaleString("de-DE")),
        onComplete: () => (el.textContent = value),
      });
    });
    return () => {
      stop();
      lauf?.stop();
      el.textContent = value;
    };
  }, [value]);

  return (
    <>
      <span className="sr-only">{value}</span>
      <span ref={ref} aria-hidden="true" className="tabular-nums">
        {value}
      </span>
    </>
  );
}
