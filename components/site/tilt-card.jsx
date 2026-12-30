"use client";

import { useRef } from "react";
import {
  motion,
  useMotionTemplate,
  useMotionValue,
  useReducedMotion,
  useSpring,
  useTransform,
} from "motion/react";
import { cn } from "@/lib/utils";

const SPRING = { stiffness: 180, damping: 18, mass: 0.6 };

/**
 * A card that leans towards the mouse in real perspective, with light moving
 * across it. Children marked with <Raised> float above its surface.
 * On touch screens and with reduced motion it stays flat.
 */
export function TiltCard({ className, wrapperClassName, max = 9, restX = 0, restY = 0, children, ...props }) {
  const box = useRef(null);
  const reduceMotion = useReducedMotion();
  const x = useMotionValue(0.5);
  const y = useMotionValue(0.5);
  const active = useSpring(0, SPRING);

  const rotateX = useSpring(useTransform(y, [0, 1], [restX + max, restX - max]), SPRING);
  const rotateY = useSpring(useTransform(x, [0, 1], [restY - max, restY + max]), SPRING);
  const lightX = useTransform(x, (v) => `${v * 100}%`);
  const lightY = useTransform(y, (v) => `${v * 100}%`);
  const light = useMotionTemplate`radial-gradient(26rem circle at ${lightX} ${lightY}, rgb(255 255 255 / 0.55), transparent 60%)`;

  const move = (event) => {
    if (reduceMotion || event.pointerType !== "mouse") return;
    const r = box.current.getBoundingClientRect();
    x.set((event.clientX - r.left) / r.width);
    y.set((event.clientY - r.top) / r.height);
    active.set(1);
  };
  const leave = () => {
    x.set(0.5);
    y.set(0.5);
    active.set(0);
  };

  return (
    <div
      ref={box}
      onPointerMove={move}
      onPointerLeave={leave}
      className={cn("h-full [perspective:1100px]", wrapperClassName)}
      {...props}
    >
      <motion.div
        style={{ rotateX, rotateY, transformStyle: "preserve-3d" }}
        className={cn("relative h-full", className)}
      >
        {children}
        <motion.div
          aria-hidden="true"
          style={{ background: light, opacity: active }}
          className="pointer-events-none absolute inset-0 rounded-[inherit] mix-blend-soft-light"
        />
      </motion.div>
    </div>
  );
}

/** Lifts its content off the card, so it moves more than the card does. */
export function Raised({ by = 40, className, children }) {
  return (
    <div className={className} style={{ transform: `translateZ(${by}px)` }}>
      {children}
    </div>
  );
}
