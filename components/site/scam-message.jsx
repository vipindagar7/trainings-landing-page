"use client";

import { useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { Raised, TiltCard } from "@/components/site/tilt-card";
import { cn } from "@/lib/utils";

// The message is made up, and .example addresses can never be real websites.
const CLUES = {
  prize: {
    text: "won ₹25,00,000",
    why: "You can’t win a contest you never entered.",
  },
  code: {
    text: "Share the code",
    why: "A one-time code is a key to an account. Never share it with anyone.",
  },
  hurry: {
    text: "in 10 minutes",
    why: "Scammers hurry you so that you don’t stop to check.",
  },
  link: {
    text: "claim-prize.example",
    why: "Look at the address. It doesn’t belong to any company you know.",
  },
};
const TOTAL = Object.keys(CLUES).length;

export function ScamMessage() {
  const [found, setFound] = useState([]);
  const [active, setActive] = useState(null);
  const reduceMotion = useReducedMotion();

  const pick = (id) => {
    setActive(id);
    setFound((list) => (list.includes(id) ? list : [...list, id]));
  };

  const clue = (id) => (
    <button
      type="button"
      onClick={() => pick(id)}
      aria-pressed={found.includes(id)}
      className={cn(
        "cursor-pointer rounded-sm px-0.5 font-semibold underline decoration-2 underline-offset-4 transition-colors outline-none focus-visible:ring-[3px] focus-visible:ring-brand",
        found.includes(id)
          ? "bg-caramel decoration-transparent"
          : "decoration-brand/50 decoration-dotted hover:bg-caramel/50"
      )}
    >
      {CLUES[id].text}
    </button>
  );

  const done = found.length === TOTAL;

  return (
    <div className="mx-auto w-full max-w-md">
      <p id="scam-help" className="mb-4 text-xl font-semibold">
        Four things are wrong with this message. Tap to find them.
      </p>

      <TiltCard
        role="group"
        aria-describedby="scam-help"
        restX={4}
        restY={-9}
        max={8}
        wrapperClassName="h-auto"
        className="rounded-[2.25rem] border-[10px] border-[#160802] bg-white p-5 text-cocoa shadow-[14px_10px_0_-4px_#5a3120,30px_50px_60px_-20px_rgb(0_0_0/0.7)]"
      >
        <p className="border-b pb-3 text-base text-muted-foreground">From an unknown number</p>
        <Raised by={34}>
          <p className="mt-5 rounded-2xl rounded-tl-sm bg-blush p-4 text-lg leading-loose shadow-[0_12px_20px_-10px_rgb(74_30_10/0.45)]">
            Congratulations! Your number has {clue("prize")}. {clue("code")} you just received{" "}
            {clue("hurry")} at {clue("link")} to claim it.
          </p>
        </Raised>

        <div className="mt-5 min-h-28" aria-live="polite">
          <AnimatePresence mode="wait" initial={false}>
            <motion.p
              key={active ?? "start"}
              initial={reduceMotion ? false : { opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={reduceMotion ? undefined : { opacity: 0 }}
              transition={{ duration: 0.18 }}
              className={cn(active ? "font-medium" : "text-muted-foreground")}
            >
              {active ? CLUES[active].why : "The clues are in the message itself."}
            </motion.p>
          </AnimatePresence>
        </div>

        <div className="flex items-center gap-3 text-base font-medium">
          <span className="flex gap-1.5" aria-hidden="true">
            {Object.keys(CLUES).map((id, i) => (
              <motion.span
                key={id}
                className="h-2 w-8 rounded-full"
                animate={{ backgroundColor: i < found.length ? "#f2bd72" : "#ecd3c4" }}
              />
            ))}
          </span>
          {done ? "Scam spotted." : `${found.length} of ${TOTAL} found`}
        </div>
      </TiltCard>
    </div>
  );
}
