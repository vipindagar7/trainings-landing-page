"use client";

// Magic UI "Scroll Progress", converted to JavaScript.
import { motion, useScroll } from "motion/react";
import { cn } from "@/lib/utils";

export function ScrollProgress({ className, ...props }) {
  const { scrollYProgress } = useScroll();
  return (
    <motion.div
      aria-hidden="true"
      className={cn("absolute inset-x-0 bottom-0 h-0.5 origin-left bg-primary", className)}
      style={{ scaleX: scrollYProgress }}
      {...props}
    />
  );
}
