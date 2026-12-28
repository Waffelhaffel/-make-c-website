"use client";

import { useRef, type ReactNode } from "react";
import { motion, useScroll, type MotionStyle, type UseScrollOptions } from "framer-motion";

type ScrollVarProps = {
  children: ReactNode;
  offset: UseScrollOptions["offset"];
  className?: string;
};

/**
 * Schreibt den Scroll-Fortschritt des Elements (0 → 1) als CSS-Variable `--t`.
 * Was damit passiert, steht als `.case-lit` / `.case-drift` in `globals.css` —
 * dort hängt es auch an `prefers-reduced-motion`.
 */
export function ScrollVar({ children, offset, className }: ScrollVarProps) {
  const ref = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset });
  return (
    <motion.div ref={ref} className={className} style={{ "--t": scrollYProgress } as MotionStyle}>
      {children}
    </motion.div>
  );
}
