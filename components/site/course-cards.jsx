import Link from "next/link";
import { CourseIcon } from "@/components/site/course-icon";
import { Raised, TiltCard } from "@/components/site/tilt-card";
import { Button } from "@/components/ui/button";
import { isSelectable, STATUS_LABEL } from "@/lib/courses";
import { cn } from "@/lib/utils";

const DAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

/** The class days as small calendar squares. */
function ClassDays({ dates }) {
  return (
    <ul className="flex flex-wrap gap-1.5" aria-hidden="true">
      {dates.map((iso) => {
        const date = new Date(`${iso}T00:00:00Z`);
        return (
          <li
            key={iso}
            className="grid w-12 place-items-center rounded-xl border-b-[3px] border-blush-strong bg-blush pt-2 pb-1.5 leading-none"
          >
            <span className="text-sm">{DAYS[date.getUTCDay()]}</span>
            <span className="mt-1 text-xl font-bold">{date.getUTCDate()}</span>
          </li>
        );
      })}
    </ul>
  );
}

function CourseButton({ course }) {
  if (!isSelectable(course.status)) {
    return (
      <Button disabled variant="outline">
        {STATUS_LABEL[course.status]}
      </Button>
    );
  }
  const open = course.status === "open";
  return (
    <Button asChild variant={open ? "default" : "outline"}>
      <Link href={`/register?course=${course.slug}`}>
        {open ? "Register Now" : "Register Interest"}
        <span className="sr-only"> for {course.title}</span>
      </Link>
    </Button>
  );
}

function CourseCard({ course, wide }) {
  return (
    <article id={course.slug} className={cn("scroll-mt-28", wide && "lg:col-span-3")}>
      <TiltCard
        max={wide ? 4 : 8}
        className={cn(
          "flex flex-col rounded-lg bg-card p-6 shadow-raised sm:p-8",
          wide && "lg:grid lg:grid-cols-[1.35fr_1fr] lg:items-center lg:gap-12 lg:p-12"
        )}
      >
        <div className="flex flex-1 flex-col items-start">
          <Raised by={55}>
            <CourseIcon slug={course.slug} className={cn(wide && "lg:size-20")} />
          </Raised>
          <Raised by={28} className="mt-8">
            <p className="flex flex-wrap items-center gap-x-3 gap-y-2 text-base">
              <span
                className={cn(
                  "rounded-full px-3.5 py-1 font-semibold",
                  course.status === "open" ? "bg-brand text-white" : "bg-blush-strong"
                )}
              >
                {STATUS_LABEL[course.status]}
              </span>
              {course.tag}
            </p>
            <h3
              className={cn(
                "mt-4 text-2xl leading-[1.2] font-bold tracking-tight",
                wide && "lg:text-5xl"
              )}
            >
              {course.title}
            </h3>
          </Raised>
          <p className={cn("mt-3 max-w-[46ch] text-muted-foreground", wide && "lg:text-xl")}>
            {course.summary}
          </p>
        </div>

        <div className={cn("w-full pt-7", wide && "lg:pt-0")}>
          <Raised by={18}>
            <ClassDays dates={course.dates} />
          </Raised>
          <dl className="mt-5 grid grid-cols-[auto_1fr] gap-x-5 gap-y-1 text-base">
            <dt className="text-muted-foreground">Open to</dt>
            <dd className="font-medium">{course.openTo}</dd>
            <dt className="text-muted-foreground">Dates</dt>
            <dd className="font-medium">{course.dateText}</dd>
            <dt className="text-muted-foreground">Time</dt>
            <dd className="font-medium">Shared after you register</dd>
          </dl>
          <Raised by={36} className="mt-7">
            <CourseButton course={course} />
          </Raised>
        </div>
      </TiltCard>
    </article>
  );
}

export function CourseCards({ courses }) {
  const [first, ...rest] = courses;
  return (
    <section id="courses" className="band bg-blush">
      <div className="wrap">
        <h2 className="heading">Choose where to begin</h2>
        <p className="mt-4 max-w-[52ch] text-xl">
          Four courses, four different skills. Start with the one that makes you curious.
        </p>
        <div className="mt-12 grid gap-6 lg:grid-cols-3">
          <CourseCard course={first} wide />
          {rest.map((course) => (
            <CourseCard key={course.slug} course={course} />
          ))}
        </div>
      </div>
    </section>
  );
}
