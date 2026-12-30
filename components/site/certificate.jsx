"use client";

import { useRef } from "react";
import Image from "next/image";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import { GridPattern } from "@/components/magicui/grid-pattern";
import { TiltCard } from "@/components/site/tilt-card";
import { site } from "@/lib/site";

gsap.registerPlugin(useGSAP, ScrollTrigger);

/** A sample certificate. The seal is stamped once when it scrolls into view. */
export function Certificate() {
  const root = useRef(null);

  useGSAP(
    () => {
      gsap.matchMedia().add("(prefers-reduced-motion: no-preference)", () => {
        gsap.from("[data-seal]", {
          scale: 2.4,
          rotation: 28,
          opacity: 0,
          duration: 0.45,
          ease: "power4.in",
          scrollTrigger: { trigger: root.current, start: "top 55%", once: true },
        });
      });
    },
    { scope: root }
  );

  return (
    <figure ref={root}>
      <TiltCard
        restX={5}
        restY={-10}
        wrapperClassName="h-auto"
        className="rounded-md bg-white p-2 shadow-raised ring-2 ring-primary"
      >
        <GridPattern width={22} height={22} className="stroke-primary/10" />
        <div className="relative border border-primary/50 px-6 py-9 sm:px-10 sm:py-12">
          <Image
            src={site.logo.src}
            width={site.logo.width}
            height={site.logo.height}
            alt=""
            sizes="14rem"
            className="h-12 w-auto"
          />
          <p className="mt-6 text-4xl font-bold tracking-tight sm:text-5xl">Certificate</p>
          <p className="mt-6 text-muted-foreground">Awarded to</p>
          <p className="mt-1 max-w-[15ch] border-b-2 border-cocoa/25 pb-1 text-2xl font-medium text-muted-foreground">
            Your name
          </p>
          <p className="mt-5 max-w-[15ch] text-base sm:max-w-[24ch]">
            for attending the live classes and completing the final activity
          </p>
          <svg
            data-seal
            viewBox="0 0 100 100"
            className="absolute right-4 bottom-5 w-22 drop-shadow-[0_6px_5px_rgb(74_30_10/0.35)] sm:right-8 sm:bottom-8 sm:w-32"
            aria-hidden="true"
          >
            <path
              fill="#f2bd72"
              d={`M${Array.from({ length: 48 }, (_, i) => {
                const r = i % 2 ? 43 : 49;
                const a = (i / 48) * Math.PI * 2;
                return `${(50 + r * Math.cos(a)).toFixed(1)} ${(50 + r * Math.sin(a)).toFixed(1)}`;
              }).join("L")}Z`}
            />
            <circle cx="50" cy="50" r="34" fill="none" stroke="#2e1509" strokeWidth="2" />
            <path
              d="M34 51l11 11 21-24"
              fill="none"
              stroke="#2e1509"
              strokeWidth="7"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        </div>
      </TiltCard>
      <figcaption className="mt-8 text-base text-muted-foreground">
        Sample. The final design may differ.
      </figcaption>
    </figure>
  );
}
