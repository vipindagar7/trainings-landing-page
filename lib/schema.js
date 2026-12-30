// The same rules run in the browser and on the server.
import { z } from "zod";
import { CLASSES, courses, coursesOverlap, getCourse } from "@/lib/courses";

export const FIRST_DATE = "2027-01-01";
export const LAST_DATE = "2027-01-31";

const mobile = z
  .string({ error: "Enter a 10-digit mobile number." })
  .transform((v) => v.replace(/[\s()-]/g, "").replace(/^(\+?91|0)(?=\d{10}$)/, ""))
  .pipe(z.string().regex(/^[6-9]\d{9}$/, "Enter a 10-digit mobile number."));

const text = (label, max = 100) =>
  z
    .string({ error: `Enter ${label}.` })
    .trim()
    .min(2, `Enter ${label}.`)
    .max(max, `Keep this under ${max} characters.`);

export const registrationSchema = z
  .object({
    student: text("the student's full name", 80),
    studentClass: z.enum(CLASSES, { error: "Choose the student's class." }),
    school: text("the school's name", 120),
    city: text("the city", 60),
    parent: text("a parent's or guardian's name", 80),
    studentPhone: mobile,
    phone: mobile, // the parent's number
    email: z
      .string()
      .trim()
      .toLowerCase()
      .max(120, "Keep this under 120 characters.")
      .pipe(z.literal("").or(z.email("Enter an email address like name@example.com.")))
      .optional()
      .transform((v) => v || null),
    dateChoice: z.enum(["scheduled", "other"], {
      error: "Tell us which dates are convenient.",
    }),
    preferredDate: z.string().optional(),
    courses: z
      .array(z.enum(courses.map((c) => c.slug)))
      .min(1, "Choose at least one course.")
      .max(courses.length)
      .transform((list) => [...new Set(list)]),
    permission: z.literal(true, {
      error: "A parent or guardian must give permission.",
    }),
  })
  .superRefine((data, ctx) => {
    if (
      data.dateChoice === "other" &&
      !(
        z.iso.date().safeParse(data.preferredDate).success &&
        data.preferredDate >= FIRST_DATE &&
        data.preferredDate <= LAST_DATE
      )
    ) {
      ctx.addIssue({
        code: "custom",
        path: ["preferredDate"],
        message: "Choose a date in January 2027.",
      });
    }

    const chosen = data.courses.map(getCourse);

    for (const course of chosen) {
      if (!course.classes.includes(data.studentClass)) {
        ctx.addIssue({
          code: "custom",
          path: ["courses"],
          message: `${course.title} is open to ${course.openTo}.`,
        });
      }
    }

    chosen.forEach((a, i) =>
      chosen.slice(i + 1).forEach((b) => {
        if (coursesOverlap(a, b)) {
          ctx.addIssue({
            code: "custom",
            path: ["courses"],
            message: `${a.title} and ${b.title} are held at the same time. Choose one.`,
          });
        }
      })
    );
  })
  .transform(({ dateChoice, ...data }) => ({
    ...data,
    preferredDate: dateChoice === "other" ? data.preferredDate : null,
  }));

export function firstErrors(zodError) {
  const errors = {};
  for (const issue of zodError.issues) {
    const field = issue.path[0] ?? "form";
    errors[field] ??= issue.message;
  }
  return errors;
}
