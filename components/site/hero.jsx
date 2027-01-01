"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";
import { CalendarDaysIcon, LaptopIcon } from "lucide-react";
import { LinkButton } from "@/components/site/chrome";
import { CourseIcon } from "@/components/site/course-icon";
import { Button } from "@/components/ui/button";
import { site } from "@/lib/site";
import { cn } from "@/lib/utils";

gsap.registerPlugin(useGSAP);

const SKILLS = [
  ["cyber-security", "Cyber Security"],
  ["ai-tools", "AI Tools & Prompt Engineering"],
  ["tinkercad", "Tinkercad: 3D Design & Circuits"],
  ["web-development", "Coding & Web Development"],
];

const STATS = [
  ["4", "Live courses"],
  ["XI–XII", "Classes"],
  ["Free", "January 2027 trainings"],
  ["4–5", "Classes in a course"],
];

const prefersReducedMotion = () =>
  window.matchMedia("(prefers-reduced-motion: reduce)").matches;

export function Hero({ registerHref }) {
  const root = useRef(null);
  const canvas = useRef(null);
  const scene = useRef(null);
  const drag = useRef(null);
  const [ready, setReady] = useState(false);
  const [broken, setBroken] = useState(false);
  const { contextSafe } = useGSAP({ scope: root });

  // At the crack: the word "break" jumps, and the four skills fly out of the bar.
  const onSnap = contextSafe(() => {
    const skills = gsap.utils.toArray("[data-skill]");
    const firstTime = skills.some((el) => !el.dataset.shown);
    skills.forEach((el) => (el.dataset.shown = "true"));
    if (prefersReducedMotion()) return;

    gsap.fromTo(
      "[data-letter]",
      { y: 0, rotation: 0 },
      {
        keyframes: [
          { y: (i) => [-16, -26, -12, -30, -18][i], rotation: (i) => [-14, 9, -7, 12, -10][i], duration: 0.16, ease: "power2.out" },
          { y: 0, rotation: (i) => [-3, 2, -2, 3, -4][i], duration: 0.7, ease: "elastic.out(1, 0.4)" },
        ],
        stagger: 0.02,
      }
    );

    if (!firstTime) return;
    const bar = canvas.current.getBoundingClientRect();
    const crack = { x: bar.left + bar.width / 2, y: bar.top + bar.height / 2 };
    skills.forEach((el, i) => {
      const to = el.getBoundingClientRect();
      gsap.from(el, {
        x: crack.x - (to.left + to.width / 2),
        y: crack.y - (to.top + to.height / 2),
        scale: 0.15,
        rotation: [-60, 40, -35, 70][i],
        opacity: 0,
        duration: 1.05,
        delay: i * 0.05,
        ease: "back.out(1.15)",
        clearProps: "transform,opacity",
      });
    });
  });

  const toggle = useCallback(() => {
    const s = scene.current;
    if (!s) return;
    if (s.broken) s.join();
    else s.snap(onSnap);
    setBroken(s.broken);
  }, [onSnap]);

  const toggleRef = useRef(toggle);
  useEffect(() => {
    toggleRef.current = toggle;
  }, [toggle]);

  useEffect(() => {
    let cancelled = false;
    let timer;
    const showSkills = () =>
      root.current
        ?.querySelectorAll("[data-skill]")
        .forEach((el) => (el.dataset.shown = "true"));
    // Never leave the skills hidden, even on a slow connection.
    const safety = setTimeout(showSkills, 6000);

    import("@/components/site/chocolate-scene")
      .then(({ createChocolateScene }) =>
        createChocolateScene(canvas.current, { reducedMotion: prefersReducedMotion() })
      )
      .then((created) => {
        if (cancelled) return created.dispose();
        scene.current = created;
        setReady(true);
        timer = setTimeout(() => {
          if (!created.broken) toggleRef.current();
        }, 900);
      })
      .catch((error) => {
        // No WebGL on this device: the still picture stays in place.
        console.warn("3D bar not available:", error.message);
        showSkills();
      });

    return () => {
      cancelled = true;
      clearTimeout(timer);
      clearTimeout(safety);
      scene.current?.dispose();
      scene.current = null;
    };
  }, []);

  // The bar leans towards the mouse, turns when dragged and breaks when tapped.
  const lean = (event) => {
    if (drag.current || event.pointerType !== "mouse" || prefersReducedMotion()) return;
    const r = root.current.getBoundingClientRect();
    scene.current?.turn(
      ((event.clientY - r.top) / r.height - 0.4) * 0.22,
      ((event.clientX - r.left) / r.width - 0.5) * 0.4,
      0.9
    );
  };
  const press = (event) => {
    drag.current = { x: event.clientX, y: event.clientY, moved: false };
    event.currentTarget.setPointerCapture(event.pointerId);
  };
  const pull = (event) => {
    if (!drag.current) return;
    const dx = event.clientX - drag.current.x;
    const dy = event.clientY - drag.current.y;
    if (Math.hypot(dx, dy) > 6) drag.current.moved = true;
    if (drag.current.moved) scene.current?.turn(dy * 0.004, dx * 0.0045, 0.25);
  };
  const release = (event) => {
    if (!drag.current) return;
    const { moved } = drag.current;
    drag.current = null;
    if (moved) scene.current?.turn(0, 0, 1.1);
    else if (event.type === "pointerup") toggle();
  };

  return (
    <section ref={root} onPointerMove={lean} className="relative overflow-hidden text-center">
      <div className="wrap pt-9 sm:pt-11">
        <p className="font-medium">Schools &amp; Skills · Classes XI–XII</p>

        <h1 className="mt-4 font-semibold tracking-tight">
          <span className="block text-[clamp(1.6rem,1.1rem+2vw,2.9rem)] leading-tight">
            We’ve heard
          </span>{" "}
          <span className="block font-campaign text-[clamp(2.9rem,0.9rem+10.2vw,8.25rem)] leading-[0.92] font-extrabold tracking-[-0.03em] whitespace-nowrap text-brand">
            Have a <span className="sr-only">break.</span>
            <span aria-hidden="true">
              {"break".split("").map((letter, i) => (
                <span key={i} data-letter className="inline-block">
                  {letter}
                </span>
              ))}
            </span>
          </span>{" "}
          <span className="mt-1 block text-[clamp(1.9rem,1.2rem+2.6vw,3.5rem)] leading-tight">
            Now, grab a <span className="text-brand">skill.</span>
          </span>
        </h1>
      </div>

      <div className="relative left-1/2 -mt-[5%] -mb-[7%] aspect-[2.2] w-[142%] max-w-[min(74rem,150vh)] -translate-x-1/2 sm:w-full">
        <Image
          src="/images/bar.webp"
          alt="A chocolate bar with the words Break into skills pressed into it"
          fill
          priority
          sizes="(min-width: 40rem) 74rem, 142vw"
          className={cn("object-contain", ready && "invisible")}
        />
        <canvas
          ref={canvas}
          aria-hidden="true"
          onPointerDown={press}
          onPointerMove={pull}
          onPointerUp={release}
          onPointerCancel={release}
          className={cn(
            "absolute inset-0 h-full w-full touch-pan-y",
            ready ? "cursor-grab active:cursor-grabbing" : "opacity-0"
          )}
        />
      </div>

      <div className="wrap relative pb-16 lg:pb-20">
        <div className="flex flex-wrap items-center justify-center gap-4">
          <Button asChild size="lg">
            <Link href={registerHref}>Register Now</Link>
          </Button>
          {ready && (
            <Button variant="outline" size="lg" onClick={toggle}>
              {broken ? "Join the bar" : "Break the bar"}
            </Button>
          )}
          <LinkButton href={site.links.video} pending="Video link pending" variant="outline" size="lg">
            Watch the video
          </LinkButton>
        </div>

        <h2 className="mt-14 text-[clamp(1.9rem,1.4rem+1.6vw,2.75rem)] leading-tight font-bold tracking-tight">
          Online Trainings
        </h2>
        <p className="mt-2 text-xl font-semibold text-balance text-brand sm:text-2xl">
          Learn from home. Make something real.
        </p>
        <p className="mx-auto mt-4 max-w-[62ch] text-lg">
          Live online trainings in cyber security, AI, 3D design and web development for school
          students, taught by EIT trainers and supported by student mentors.
        </p>

        <p className="mt-14 text-xl font-semibold text-balance sm:text-2xl">
          Turn your free time into future-ready skills!
        </p>
        <ul className="mt-8 grid grid-cols-2 gap-x-4 gap-y-9 lg:grid-cols-4 lg:divide-x lg:divide-cocoa/25">
          {SKILLS.map(([slug, label]) => (
            <li key={slug} className="px-2">
              <a
                href={`#${slug}`}
                data-skill
                className="group mx-auto flex max-w-52 flex-col items-center gap-5 rounded-2xl font-medium outline-none focus-visible:ring-[3px] focus-visible:ring-ring"
              >
                <CourseIcon
                  slug={slug}
                  className="size-20 transition-transform duration-300 group-hover:-translate-y-1.5 group-hover:-rotate-6"
                />
                <span className="leading-snug group-hover:text-brand">{label}</span>
              </a>
            </li>
          ))}
        </ul>

        <p className="mx-auto mt-12 flex w-fit flex-wrap items-center justify-center gap-x-6 gap-y-2 rounded-3xl bg-blush-strong px-6 py-4 font-medium whitespace-nowrap sm:px-8 sm:text-lg">
          <span className="flex items-center gap-2.5">
            <CalendarDaysIcon className="size-6 text-brand" aria-hidden="true" /> January 2027
          </span>
          <span className="flex items-center gap-2.5">
            <LaptopIcon className="size-6 text-brand" aria-hidden="true" /> Online Training
            Programmes
          </span>
        </p>
      </div>

      <div className="bg-brand text-left text-white">
        <dl className="wrap grid grid-cols-2 gap-6 py-8 lg:grid-cols-4">
          {STATS.map(([value, label]) => (
            <div key={label} className="flex flex-col-reverse">
              <dt className="text-white/90">{label}</dt>
              <dd className="text-3xl leading-tight font-bold">{value}</dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  );
}
