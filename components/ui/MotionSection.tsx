"use client";

import { motion, HTMLMotionProps } from "framer-motion";
import { ReactNode } from "react";

interface MotionSectionProps extends HTMLMotionProps<"section"> {
  children: ReactNode;
  delay?: number;
  className?: string;
}

export function MotionSection({
  children,
  delay = 0,
  className = "",
  ...props
}: MotionSectionProps) {
  return (
    <motion.section
      initial={{ opacity: 0 }}
      whileInView={{ opacity: 1 }}
      // ⚠️ Keinen Anteil (`amount: 0.25`) eintragen: der gilt für die Höhe der
      // **Sektion**. Ist sie höher als vier Fenster, wird er nie erreicht und die
      // Sektion bleibt für immer unsichtbar — so standen die Leistungen auf der
      // Startseite bis 27.12.2026 auf Laptops unter 817 px Fensterhöhe leer.
      viewport={{ once: true, amount: "some" }}
      transition={{ duration: 0.5, delay, ease: "easeOut" }}
      className={className}
      {...props}
    >
      {children}
    </motion.section>
  );
}

