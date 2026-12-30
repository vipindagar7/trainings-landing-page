import "server-only";
import { courses } from "@/lib/courses";
import { connectDb, CourseSetting, hasDb } from "@/lib/db";

const istNow = () => {
  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Kolkata",
    dateStyle: "short",
    timeStyle: "short",
    hourCycle: "h23",
  }).formatToParts(new Date());
  const get = (type) => parts.find((p) => p.type === type).value;
  return {
    date: `${get("year")}-${get("month")}-${get("day")}`,
    time: `${get("hour")}:${get("minute")}`,
  };
};

export function effectiveStatus(course, setting) {
  const { date, time } = istNow();
  const lastDay = course.dates.at(-1);
  const status = setting?.status ?? course.defaultStatus;

  if (date > lastDay || (date === lastDay && time >= course.end)) return "closed";
  if (status !== "open") return status;
  if (setting?.closesOn && date > setting.closesOn) return "closed";
  if (setting?.seats != null && setting.registered >= setting.seats) return "full";
  return "open";
}

/** Makes sure every course has a settings record, then returns them by slug. */
export async function getSettings() {
  await connectDb();
  let list = await CourseSetting.find().lean();
  const missing = courses.filter((c) => !list.some((s) => s.slug === c.slug));
  if (missing.length) {
    await Promise.all(
      missing.map((c) =>
        CourseSetting.updateOne(
          { slug: c.slug },
          {
            $setOnInsert: {
              slug: c.slug,
              status: c.defaultStatus,
              seats: null,
              closesOn: null,
              registered: 0,
            },
          },
          { upsert: true }
        ).catch((error) => {
          if (error.code !== 11000) throw error; // another request created it
        })
      )
    );
    list = await CourseSetting.find().lean();
  }
  return Object.fromEntries(list.map((s) => [s.slug, s]));
}

/** Course content plus its live status. Falls back to defaults if the database is down. */
export async function getCoursesWithStatus() {
  let settings = {};
  if (hasDb()) {
    try {
      settings = await getSettings();
    } catch (error) {
      console.error("Could not load course settings:", error.message);
    }
  }
  return courses.map((course) => ({
    ...course,
    status: effectiveStatus(course, settings[course.slug]),
    closesOn: settings[course.slug]?.closesOn ?? null,
  }));
}
