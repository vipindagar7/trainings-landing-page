"use client";

import { useRef, useState } from "react";
import Link from "next/link";
import { CircleAlertIcon } from "lucide-react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { Confetti } from "@/components/magicui/confetti";
import { CourseIcon } from "@/components/site/course-icon";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { CLASSES, getCourse, isSelectable, STATUS_LABEL } from "@/lib/courses";
import { FIRST_DATE, firstErrors, LAST_DATE, registrationSchema } from "@/lib/schema";
import { cn } from "@/lib/utils";

const EMPTY = {
  student: "",
  studentClass: "",
  school: "",
  city: "",
  studentPhone: "",
  dateChoice: "",
  preferredDate: "",
  parent: "",
  phone: "",
  email: "",
  permission: false,
  leave_empty: "",
};

const FIELD_ORDER = [
  "studentClass", "courses", "dateChoice", "preferredDate", "student", "studentPhone",
  "school", "city", "parent", "phone", "email", "permission",
];

function FieldError({ id, children }) {
  if (!children) return null;
  return (
    <p id={id} className="mt-2 flex items-start gap-1.5 text-base font-medium text-destructive">
      <CircleAlertIcon className="mt-1 size-4 shrink-0" aria-hidden="true" />
      {children}
    </p>
  );
}

function TextField({ name, label, hint, form, errors, update, ...props }) {
  const error = errors[name];
  const describedBy = [hint && `${name}-hint`, error && `${name}-error`].filter(Boolean).join(" ");
  return (
    <div>
      <Label htmlFor={name}>{label}</Label>
      {hint && (
        <p id={`${name}-hint`} className="mt-0.5 text-base text-muted-foreground">
          {hint}
        </p>
      )}
      <Input
        id={name}
        name={name}
        value={form[name]}
        onChange={(e) => update(name, e.target.value)}
        aria-invalid={Boolean(error)}
        aria-describedby={describedBy || undefined}
        className="mt-2"
        {...props}
      />
      <FieldError id={`${name}-error`}>{error}</FieldError>
    </div>
  );
}

export function RegisterForm({ courses, initialCourse }) {
  const [form, setForm] = useState(EMPTY);
  const [chosen, setChosen] = useState(initialCourse ? [initialCourse] : []);
  const [errors, setErrors] = useState({});
  const [notice, setNotice] = useState(null);
  const [sending, setSending] = useState(false);
  const [results, setResults] = useState(null);
  const formRef = useRef(null);
  const reduceMotion = useReducedMotion();

  const clearError = (name) => setErrors(({ [name]: _, ...rest }) => rest);

  const update = (name, value) => {
    setForm((f) => ({ ...f, [name]: value }));
    clearError(name);
  };

  const allowed = (course, studentClass = form.studentClass) =>
    isSelectable(course.status) && (!studentClass || course.classes.includes(studentClass));

  const chooseClass = (value) => {
    update("studentClass", value);
    // Drop courses that this class can't join.
    setChosen((list) => list.filter((slug) => getCourse(slug).classes.includes(value)));
  };

  const toggleCourse = (slug) => {
    clearError("courses");
    setChosen((list) =>
      list.includes(slug) ? list.filter((s) => s !== slug) : [...list, slug]
    );
  };

  const statusOf = (slug) => courses.find((c) => c.slug === slug).status;
  const interestOnly = chosen.length > 0 && chosen.every((s) => statusOf(s) === "upcoming");

  const showErrors = (found) => {
    setErrors(found);
    const first = FIELD_ORDER.find((name) => found[name]);
    requestAnimationFrame(() =>
      formRef.current?.querySelector(`[data-field="${first}"], [name="${first}"]`)?.focus()
    );
  };

  async function submit(event) {
    event.preventDefault();
    setNotice(null);

    const data = {
      ...form,
      studentClass: form.studentClass || undefined,
      dateChoice: form.dateChoice || undefined,
      courses: chosen,
    };
    const parsed = registrationSchema.safeParse(data);
    if (!parsed.success) return showErrors(firstErrors(parsed.error));

    setSending(true);
    try {
      const response = await fetch("/api/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });
      const reply = await response.json();
      if (response.ok) {
        setResults(reply.results);
        window.scrollTo({ top: 0 });
      } else {
        if (reply.errors) showErrors(reply.errors);
        setNotice(reply.message);
      }
    } catch {
      setNotice("Your details were not sent. Check your internet connection and try again.");
    } finally {
      setSending(false);
    }
  }

  if (results) {
    return (
      <Results
        results={results}
        student={form.student}
        onAnother={() => {
          setResults(null);
          setForm(EMPTY);
          setChosen([]);
        }}
      />
    );
  }

  const field = { form, errors, update };

  return (
    <form ref={formRef} onSubmit={submit} noValidate>
      <h1 className="heading">Register for a training</h1>
      <p className="mt-4 text-xl">
        The January 2027 online trainings are free. Fill this in with a parent or guardian.
      </p>

      <div className="mt-10 space-y-12 rounded-lg bg-card p-5 shadow-raised sm:p-10">
        <fieldset
          aria-describedby={errors.studentClass ? "studentClass-error" : undefined}
        >
          <legend className="text-2xl font-bold">Which class is the student in?</legend>
          <div className="mt-4 grid grid-cols-4 gap-2 sm:max-w-md">
            {CLASSES.map((c) => (
              <label
                key={c}
                className="relative grid h-14 cursor-pointer place-items-center rounded-md border border-input text-xl font-semibold transition-colors hover:bg-blush has-checked:border-cocoa has-checked:bg-cocoa has-checked:text-white has-focus-visible:ring-[3px] has-focus-visible:ring-ring/50"
              >
                <input
                  type="radio"
                  name="studentClass"
                  value={c}
                  checked={form.studentClass === c}
                  onChange={() => chooseClass(c)}
                  className="absolute inset-0 cursor-pointer opacity-0"
                  aria-label={`Class ${c}`}
                />
                {c}
              </label>
            ))}
          </div>
          <FieldError id="studentClass-error">{errors.studentClass}</FieldError>
        </fieldset>

        <fieldset aria-describedby={errors.courses ? "courses-error" : undefined}>
          <legend className="text-2xl font-bold">Which training programme would you like to join?</legend>
          <p className="mt-1 text-base text-muted-foreground">
            Choose one or more. For upcoming courses, we will save your interest.
          </p>
          <div className="mt-4 space-y-3">
            {courses.map((course, i) => {
              const ok = allowed(course);
              const checked = chosen.includes(course.slug);
              return (
                <label
                  key={course.slug}
                  htmlFor={`course-${course.slug}`}
                  className={cn(
                    "flex items-center gap-4 rounded-md border border-input p-4 transition-colors",
                    ok ? "cursor-pointer hover:bg-blush/60" : "bg-muted/40 text-muted-foreground",
                    checked && "border-cocoa bg-blush ring-1 ring-cocoa"
                  )}
                >
                  <Checkbox
                    id={`course-${course.slug}`}
                    data-field={i === 0 ? "courses" : undefined}
                    checked={checked}
                    disabled={!ok}
                    onCheckedChange={() => toggleCourse(course.slug)}
                  />
                  <span className="min-w-0 flex-1">
                    <span className="block text-lg leading-snug font-semibold">{course.title}</span>
                    <span className="mt-0.5 block text-base">
                      {course.dateText}, {course.timeText}
                    </span>
                    <span className="mt-0.5 block text-base">
                      {STATUS_LABEL[course.status]}.{" "}
                      <span className="whitespace-nowrap">Open to {course.openTo}.</span>
                    </span>
                  </span>
                  <CourseIcon
                    slug={course.slug}
                    className={cn("hidden size-14 sm:grid", !ok && "opacity-35")}
                  />
                </label>
              );
            })}
          </div>
          <FieldError id="courses-error">{errors.courses}</FieldError>
        </fieldset>

        <fieldset aria-describedby={errors.dateChoice ? "dateChoice-error" : undefined}>
          <legend className="text-2xl font-bold text-balance">
            Which date would be convenient for you to attend in January 2027?
          </legend>
          <div className="mt-4 grid gap-3 sm:grid-cols-2">
            {[
              ["scheduled", "The scheduled dates suit me"],
              ["other", "I would prefer another date"],
            ].map(([value, label]) => (
              <label
                key={value}
                className="flex min-h-14 cursor-pointer items-center gap-3 rounded-md border border-input px-4 py-3 font-medium transition-colors hover:bg-blush/60 has-checked:border-cocoa has-checked:bg-blush has-checked:ring-1 has-checked:ring-cocoa has-focus-visible:ring-[3px] has-focus-visible:ring-ring/50"
              >
                <input
                  type="radio"
                  name="dateChoice"
                  value={value}
                  checked={form.dateChoice === value}
                  onChange={() => {
                    update("dateChoice", value);
                    clearError("preferredDate");
                  }}
                  className="size-5 shrink-0 accent-cocoa outline-none"
                />
                {label}
              </label>
            ))}
          </div>
          <FieldError id="dateChoice-error">{errors.dateChoice}</FieldError>
          <AnimatePresence initial={false}>
            {form.dateChoice === "other" && (
              <motion.div
                initial={reduceMotion ? false : { height: 0, opacity: 0 }}
                animate={{ height: "auto", opacity: 1 }}
                exit={reduceMotion ? undefined : { height: 0, opacity: 0 }}
                transition={{ duration: 0.22 }}
                className="overflow-hidden sm:max-w-xs"
              >
                <div className="px-1 pt-5 pb-1">
                  <TextField
                    form={form}
                    errors={errors}
                    update={update}
                    name="preferredDate"
                    label="Your convenient date"
                    hint="Classes still run on the dates shown above."
                    type="date"
                    min={FIRST_DATE}
                    max={LAST_DATE}
                  />
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </fieldset>

        <fieldset>
          <legend className="text-2xl font-bold">About the student</legend>
          <div className="mt-5 grid gap-6 sm:grid-cols-2">
            <div className="sm:col-span-2">
              <TextField
                {...field}
                name="student"
                label="Student’s full name"
                hint="As it should appear on the certificate"
                autoComplete="off"
                maxLength={80}
              />
            </div>
            <div className="sm:col-span-2">
              <TextField
                {...field}
                name="studentPhone"
                label="Student’s mobile number"
                hint="Use the parent’s number if the student has none"
                type="tel"
                inputMode="tel"
                autoComplete="off"
                maxLength={16}
              />
            </div>
            <TextField {...field} name="school" label="School name" autoComplete="off" maxLength={120} />
            <TextField
              {...field}
              name="city"
              label="City"
              autoComplete="address-level2"
              maxLength={60}
            />
          </div>
        </fieldset>

        <fieldset>
          <legend className="text-2xl font-bold">Parent or guardian</legend>
          <p className="mt-1 text-base text-muted-foreground">
            We will send the joining details here.
          </p>
          <div className="mt-5 grid gap-6 sm:grid-cols-2">
            <div className="sm:col-span-2">
              <TextField
                {...field}
                name="parent"
                label="Parent’s or guardian’s name"
                autoComplete="name"
                maxLength={80}
              />
            </div>
            <TextField
              {...field}
              name="phone"
              label="Parent’s mobile number"
              type="tel"
              inputMode="tel"
              autoComplete="tel"
              maxLength={16}
            />
            <TextField
              {...field}
              name="email"
              label="Email (optional)"
              type="email"
              autoComplete="email"
              maxLength={120}
            />
          </div>

          <div className="mt-7 flex items-start gap-3.5">
            <Checkbox
              id="permission"
              data-field="permission"
              checked={form.permission}
              onCheckedChange={(v) => update("permission", v === true)}
              aria-invalid={Boolean(errors.permission)}
              aria-describedby={errors.permission ? "permission-error" : undefined}
            />
            <div>
              <Label htmlFor="permission" className="cursor-pointer text-lg">
                I am the student’s parent or guardian. I give permission for the student to join,
                and for EIT to use these details to run the training.
              </Label>
              <FieldError id="permission-error">{errors.permission}</FieldError>
            </div>
          </div>
        </fieldset>

        {/* Hidden from people. Bots fill it in and are ignored. */}
        <div className="absolute -left-[9999px]" aria-hidden="true">
          <label htmlFor="leave_empty">Leave this empty</label>
          <input
            id="leave_empty"
            name="leave_empty"
            tabIndex={-1}
            autoComplete="off"
            value={form.leave_empty}
            onChange={(e) => update("leave_empty", e.target.value)}
          />
        </div>

        <div>
          <div role="alert">
            {notice && (
              <p className="mb-5 rounded-md border-2 border-destructive p-4 font-medium text-destructive">
                {notice}
              </p>
            )}
          </div>
          <Button type="submit" size="lg" disabled={sending} className="w-full sm:w-auto">
            {sending ? "Sending…" : interestOnly ? "Register Interest" : "Register Now"}
          </Button>
        </div>
      </div>
    </form>
  );
}

const OUTCOME = {
  registered: ["Seat saved", "You are registered. Joining details will reach you before the first class."],
  interest: ["Interest saved", "We will contact you when registration opens."],
  "already-registered": ["Already registered", "This student already has a seat. Nothing more to do."],
  "already-interested": ["Interest already saved", "We will contact you when registration opens."],
  closed: ["Registration closed", "This course is no longer taking registrations."],
  full: ["Seats full", "The last seat was taken before this form was sent."],
};

function Results({ results, student, onAnother }) {
  const reduceMotion = useReducedMotion();
  const saved = results.some((r) => r.outcome === "registered" || r.outcome === "interest");
  const failed = results.length > 0 && results.every((r) => ["closed", "full"].includes(r.outcome));
  const registered = results.some((r) => r.outcome === "registered");

  const heading = failed
    ? "Not registered"
    : registered
      ? "You’re in"
      : saved
        ? "Interest saved"
        : "Already with us";

  return (
    <div>
      {registered && (
        <Confetti
          options={{
            particleCount: 110,
            spread: 80,
            origin: { y: 0.35 },
            colors: ["#f2bd72", "#b01116", "#f4c8bf", "#ffffff"],
          }}
          className="pointer-events-none fixed inset-0 z-50 h-full w-full"
        />
      )}
      <h1 className="heading" tabIndex={-1} ref={(el) => el?.focus({ preventScroll: true })} style={{ outline: "none" }}>
        {heading}, {student.trim().split(/\s+/)[0]}.
      </h1>

      <ul className="mt-10 space-y-4">
        {results.map(({ slug, outcome, refNo }, i) => {
          const course = getCourse(slug);
          const [title, detail] = OUTCOME[outcome];
          return (
            <motion.li
              key={slug}
              initial={reduceMotion ? false : { opacity: 0, x: -24 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.12 * i, type: "spring", stiffness: 240, damping: 26 }}
              className="flex items-center gap-6 rounded-lg bg-card p-6 shadow-raised sm:p-8"
            >
              <CourseIcon slug={slug} className="hidden size-20 sm:grid" />
              <div>
                <p className="text-base font-semibold text-primary">{title}</p>
                <h2 className="mt-1 text-2xl leading-tight font-bold">{course.title}</h2>
                <p className="mt-1 text-base">
                  {course.dateText}, {course.timeText}
                </p>
                <p className="mt-3">{detail}</p>
                {refNo && (
                  <p className="mt-2 text-base">
                    Reference number: <strong>{refNo}</strong>
                  </p>
                )}
              </div>
            </motion.li>
          );
        })}
      </ul>

      <div className="mt-9 flex flex-wrap gap-3">
        <Button asChild>
          <Link href="/">Back to trainings</Link>
        </Button>
        <Button variant="outline" onClick={onAnother}>
          Register another student
        </Button>
      </div>
    </div>
  );
}
