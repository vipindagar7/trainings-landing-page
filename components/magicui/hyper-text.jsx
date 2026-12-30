"use client";

// Magic UI "Hyper Text", converted to JavaScript.
// Changed: keeps the page font and letter case, and respects reduced motion.
import { useEffect, useRef, useState } from "react";
import { motion, useReducedMotion } from "motion/react";
import { cn } from "@/lib/utils";

const CHARACTERS = "ABCDEFGHJKLMNPQRSTUVWXYZ0123456789#%&@".split("");
const pick = () => CHARACTERS[Math.floor(Math.random() * CHARACTERS.length)];

export function HyperText({ children, className, duration = 900, delay = 0, ...props }) {
  const [scrambled, setScrambled] = useState(null);
  const [running, setRunning] = useState(false);
  const ref = useRef(null);
  const reduceMotion = useReducedMotion();

  useEffect(() => {
    if (reduceMotion) return;
    let timer;
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.at(-1)?.isIntersecting) {
          timer = setTimeout(() => setRunning(true), delay);
          observer.disconnect();
        }
      },
      { rootMargin: "-25% 0px -25% 0px" }
    );
    if (ref.current) observer.observe(ref.current);
    return () => {
      clearTimeout(timer);
      observer.disconnect();
    };
  }, [delay, reduceMotion]);

  useEffect(() => {
    if (!running) return;
    const letters = Array.from(children);
    const startedAt = performance.now();
    let frame;
    const step = (now) => {
      const progress = Math.min((now - startedAt) / duration, 1);
      if (progress < 1) {
        const revealed = progress * letters.length;
        setScrambled(letters.map((l, i) => (l === " " || i <= revealed ? l : pick())));
        frame = requestAnimationFrame(step);
      } else {
        setScrambled(null);
        setRunning(false);
      }
    };
    frame = requestAnimationFrame(step);
    return () => cancelAnimationFrame(frame);
  }, [running, children, duration]);

  return (
    <motion.span
      ref={ref}
      className={cn("inline-block", className)}
      onMouseEnter={() => !reduceMotion && setRunning(true)}
      {...props}
    >
      <span className="sr-only">{children}</span>
      <span aria-hidden="true">{scrambled ? scrambled.join("") : children}</span>
    </motion.span>
  );
}
