// The four course icons from the poster, drawn as lines on a raised key.
import { cn } from "@/lib/utils";

const ICONS = {
  "cyber-security": (
    <>
      <path d="M24 11c3.6 2.5 7 3.4 11 3.600v9.400c0 6.7-4.6 11-11 14-6.4-3-11-7.3-11-14v-9.400c4-.2 7.4-1.1 11-3.600z" />
      <circle cx="24" cy="22.5" r="2.6" />
      <path d="M24 25.100V30" />
      <path d="M13 20H8.500M13 27H8.500M35 20h4.500M35 27h4.500M18 13V7.500M30 13V7.500M17 34.500v5M31 34.500v5" />
      <circle cx="6.5" cy="20" r="2" />
      <circle cx="6.5" cy="27" r="2" />
      <circle cx="41.5" cy="20" r="2" />
      <circle cx="41.5" cy="27" r="2" />
      <circle cx="18" cy="5.5" r="2" />
      <circle cx="30" cy="5.5" r="2" />
      <circle cx="17" cy="41.5" r="2" />
      <circle cx="31" cy="41.5" r="2" />
    </>
  ),
  "ai-tools": (
    <>
      <rect x="6" y="7" width="36" height="34" rx="3" />
      <path d="M6 15h36M11 11h.02M15.5 11h.02M20 11h.02" />
      <path d="M13 22l4.5 4-4.5 4M21.5 31H29" />
    </>
  ),
  tinkercad: (
    <>
      <path d="M24 6l15.5 9v18L24 42 8.5 33V15z" />
      <path d="M8.5 15L24 24l15.5-9M24 24v18" />
    </>
  ),
  "web-development": <path d="M15 14L5 24l10 10M33 14l10 10-10 10M28 9l-8 30" />,
};

export function CourseIcon({ slug, className }) {
  return (
    <span
      className={cn(
        "key grid size-16 shrink-0 place-items-center rounded-2xl bg-linear-to-b from-[#cf2229] to-brand text-white",
        className
      )}
    >
      <svg
        viewBox="0 0 48 48"
        className="size-[58%]"
        fill="none"
        stroke="currentColor"
        strokeWidth="2.6"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
      >
        {ICONS[slug]}
      </svg>
    </span>
  );
}
