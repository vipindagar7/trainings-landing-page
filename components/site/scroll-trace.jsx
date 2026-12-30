"use client";

import { useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import { cn } from "@/lib/utils";

gsap.registerPlugin(useGSAP, ScrollTrigger);

/**
 * An ordered list joined by one trace, like the wiring in the hero.
 * The trace fills as you scroll, and each number lights up when it is reached.
 */
export function ScrollTrace({ horizontal = false, className, children }) {
  const root = useRef(null);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add(
        {
          motion: "(prefers-reduced-motion: no-preference)",
          wide: "(min-width: 64rem)",
        },
        ({ conditions }) => {
          if (!conditions.motion) return;
          const across = horizontal && conditions.wide;
          const nodes = gsap.utils.toArray("[data-node]", root.current);

          const tl = gsap.timeline({
            scrollTrigger: {
              trigger: root.current,
              start: "top 75%",
              end: across ? "top 30%" : "bottom 65%",
              scrub: 0.4,
            },
          });
          tl.fromTo(
            "[data-fill]",
            across ? { scaleX: 0, scaleY: 1 } : { scaleX: 1, scaleY: 0 },
            { scaleX: 1, scaleY: 1, ease: "none", duration: nodes.length }
          );
          nodes.forEach((node, i) => {
            tl.from(
              node,
              { backgroundColor: "#ecd3c4", scale: 0.8, duration: 0.3, ease: "power1.out" },
              i * (nodes.length / Math.max(nodes.length - 1, 1)) * 0.92
            );
          });
        }
      );
    },
    { scope: root }
  );

  return (
    <ol ref={root} className={cn("relative", className)}>
      {children}
    </ol>
  );
}
