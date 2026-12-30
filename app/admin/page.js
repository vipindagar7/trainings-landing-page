import Link from "next/link";
import { login, logout, syncPending, updateCourse } from "@/app/admin/actions";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { effectiveStatus, getSettings } from "@/lib/course-status";
import { courses, getCourse, STATUS_LABEL } from "@/lib/courses";
import { Registration } from "@/lib/db";
import { adminConfigured, isAdmin } from "@/lib/security";
import { dateLabel, formatIst, hasSheets } from "@/lib/sheets";

export const dynamic = "force-dynamic";
export const metadata = {
  title: "Admin | EIT Online Trainings",
  robots: { index: false, follow: false },
};

const PAGE_SIZE = 50;

const MESSAGES = {
  wrong: "That password is not correct.",
  wait: "Too many attempts. Try again in 15 minutes.",
  invalid: "Check the seats and the last date, then save again.",
  saved: "Course saved. The website shows the change now.",
  synced: "Google Sheet is up to date.",
  "sync-failed":
    "Could not reach the Google Sheet. Check the sheet ID, the service account and that the sheet is shared with it.",
};

const selectClass =
  "h-11 w-full rounded-md border border-input bg-background px-3 text-base outline-none focus-visible:ring-[3px] focus-visible:ring-ring/40";

function Message({ id }) {
  if (!MESSAGES[id]) return null;
  return (
    <p role="status" className="rounded-md bg-blush px-4 py-3 font-medium">
      {MESSAGES[id]}
    </p>
  );
}

function Login({ message }) {
  return (
    <main className="grid min-h-dvh place-items-center bg-blush p-5">
      <form action={login} className="w-full max-w-sm space-y-5 rounded-lg border bg-card p-7">
        <h1 className="text-3xl font-bold tracking-tight">Trainings admin</h1>
        <Message id={message} />
        {adminConfigured() ? (
          <>
            <div>
              <Label htmlFor="password">Password</Label>
              <Input
                id="password"
                name="password"
                type="password"
                autoComplete="current-password"
                required
                className="mt-2"
              />
            </div>
            <Button type="submit" className="w-full">Log in</Button>
          </>
        ) : (
          <p>
            Set ADMIN_PASSWORD and an ADMIN_SESSION_SECRET of at least 32 characters in .env, then
            restart the app.
          </p>
        )}
      </form>
    </main>
  );
}

const escapeRegex = (text) => text.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
const first = (value) => (Array.isArray(value) ? value[0] : value) ?? "";

export default async function AdminPage({ searchParams }) {
  const params = await searchParams;
  const message = first(params.message);
  if (!(await isAdmin())) return <Login message={message} />;

  let settings;
  try {
    settings = await getSettings();
  } catch (error) {
    console.error("Admin could not reach MongoDB:", error.message);
    return (
      <main className="wrap py-16">
        <h1 className="text-3xl font-bold">MongoDB is not reachable</h1>
        <p className="mt-3">Check MONGODB_URI in .env and that MongoDB is running, then reload.</p>
      </main>
    );
  }

  const course = getCourse(first(params.course));
  const search = first(params.q).trim().slice(0, 60);
  const page = Math.max(1, Number.parseInt(first(params.page), 10) || 1);

  const filter = { ...(course && { course: course.slug }) };
  if (search) {
    const match = new RegExp(escapeRegex(search), "i");
    filter.$or = ["student", "school", "phone", "studentPhone", "refNo"].map((key) => ({ [key]: match }));
  }

  const [entries, total, interest, unsynced] = await Promise.all([
    Registration.find(filter)
      .sort({ createdAt: -1 })
      .skip((page - 1) * PAGE_SIZE)
      .limit(PAGE_SIZE)
      .lean(),
    Registration.countDocuments(filter),
    Promise.all(
      courses.map((c) => Registration.countDocuments({ course: c.slug, kind: "interest" }))
    ),
    hasSheets() ? Registration.countDocuments({ sheetSynced: { $ne: true } }) : 0,
  ]);

  const pages = Math.max(1, Math.ceil(total / PAGE_SIZE));
  const pageLink = (n) =>
    `/admin?${new URLSearchParams({ course: course?.slug ?? "", q: search, page: n })}`;

  return (
    <main className="min-h-dvh bg-white">
      <div className="wrap space-y-12 py-10 text-base">
      <header className="flex flex-wrap items-center justify-between gap-4">
        <h1 className="text-4xl font-bold tracking-tight">Trainings admin</h1>
        <div className="flex gap-3">
          <Button asChild variant="outline"><Link href="/">View site</Link></Button>
          <form action={logout}>
            <Button type="submit" variant="outline">Log out</Button>
          </form>
        </div>
      </header>

      <Message id={message} />

      <section>
        <h2 className="text-2xl font-bold">Courses</h2>
        <p className="mt-1 text-muted-foreground">
          Leave seats empty for no limit. A course closes by itself after its last class.
        </p>
        <div className="mt-5 grid gap-4 md:grid-cols-2">
          {courses.map((c, i) => {
            const s = settings[c.slug];
            const id = (name) => `${c.slug}-${name}`;
            return (
              <form
                key={`${c.slug}-${s.status}-${s.seats}-${s.closesOn}`}
                action={updateCourse}
                className="rounded-xl border p-5"
              >
                <input type="hidden" name="slug" value={c.slug} />
                <h3 className="text-xl font-bold">{c.title}</h3>
                <p className="mt-1 text-muted-foreground">
                  Now showing: {STATUS_LABEL[effectiveStatus(c, s)]}. {s.registered} registered,{" "}
                  {interest[i]} interested.
                </p>
                <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3">
                  <div className="col-span-2 sm:col-span-1">
                    <Label htmlFor={id("status")}>Status</Label>
                    <select
                      id={id("status")}
                      name="status"
                      defaultValue={s.status}
                      className={`${selectClass} mt-1.5`}
                    >
                      <option value="upcoming">Upcoming</option>
                      <option value="open">Open</option>
                      <option value="closed">Closed</option>
                    </select>
                  </div>
                  <div>
                    <Label htmlFor={id("seats")}>Seats</Label>
                    <Input
                      id={id("seats")}
                      name="seats"
                      type="number"
                      min="0"
                      max="10000"
                      defaultValue={s.seats ?? ""}
                      placeholder="No limit"
                      className="mt-1.5 h-11"
                    />
                  </div>
                  <div>
                    <Label htmlFor={id("closesOn")}>Last date</Label>
                    <Input
                      id={id("closesOn")}
                      name="closesOn"
                      type="date"
                      defaultValue={s.closesOn ?? ""}
                      className="mt-1.5 h-11"
                    />
                  </div>
                </div>
                <Button type="submit" size="sm" className="mt-4">Save course</Button>
              </form>
            );
          })}
        </div>
      </section>

      <section>
        <div className="flex flex-wrap items-end justify-between gap-4">
          <h2 className="text-2xl font-bold">Entries ({total})</h2>
          <div className="flex flex-wrap gap-3">
            {hasSheets() && unsynced > 0 && (
              <form action={syncPending}>
                <Button type="submit" size="sm" variant="outline">
                  Send {unsynced} pending to Google Sheet
                </Button>
              </form>
            )}
            <Button asChild size="sm">
              <a href={`/admin/export${course ? `?course=${course.slug}` : ""}`}>
                Export {course ? course.title : "all"} to Excel
              </a>
            </Button>
          </div>
        </div>

        <form className="mt-5 flex flex-wrap gap-3">
          <div className="w-full sm:w-72">
            <Label htmlFor="filter-course" className="sr-only">Course</Label>
            <select
              id="filter-course"
              name="course"
              defaultValue={course?.slug ?? ""}
              className={selectClass}
            >
              <option value="">All courses</option>
              {courses.map((c) => (
                <option key={c.slug} value={c.slug}>{c.title}</option>
              ))}
            </select>
          </div>
          <div className="min-w-0 flex-1 sm:max-w-xs">
            <Label htmlFor="filter-q" className="sr-only">Search</Label>
            <Input
              id="filter-q"
              name="q"
              defaultValue={search}
              placeholder="Name, school, phone or ref no."
              className="h-11"
            />
          </div>
          <Button type="submit" variant="outline">Show</Button>
        </form>

        {entries.length === 0 ? (
          <p className="mt-6 rounded-lg border border-dashed p-8 text-center">
            {search || course
              ? "No entries match. Try another course or search."
              : "No entries yet. They appear here as soon as someone registers."}
          </p>
        ) : (
          <div className="mt-5 overflow-x-auto rounded-lg border">
            <table className="w-full min-w-[70rem] text-left">
              <thead className="bg-blush">
                <tr>
                  {["Ref no.", "Type", "Course", "Student", "Class", "School", "Parent and contact", "Convenient date", "Submitted"].map(
                    (h) => <th key={h} scope="col" className="px-4 py-3 font-semibold">{h}</th>
                  )}
                </tr>
              </thead>
              <tbody className="divide-y">
                {entries.map((e) => (
                  <tr key={e.refNo} className="align-top">
                    <td className="px-4 py-3 whitespace-nowrap">{e.refNo}</td>
                    <td className="px-4 py-3">
                      {e.kind === "registration" ? "Registered" : "Interested"}
                    </td>
                    <td className="px-4 py-3">{getCourse(e.course)?.title ?? e.course}</td>
                    <td className="px-4 py-3">
                      <span className="font-medium">{e.student}</span><br />
                      <a href={`tel:+91${e.studentPhone}`} className="underline">{e.studentPhone}</a>
                    </td>
                    <td className="px-4 py-3">{e.studentClass}</td>
                    <td className="px-4 py-3">{e.school}<br />{e.city}</td>
                    <td className="px-4 py-3">
                      {e.parent}<br />
                      <a href={`tel:+91${e.phone}`} className="underline">{e.phone}</a>
                      {e.email && <><br />{e.email}</>}
                    </td>
                    <td className="px-4 py-3">{dateLabel(e.preferredDate)}</td>
                    <td className="px-4 py-3 whitespace-nowrap">{formatIst(e.createdAt)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {pages > 1 && (
          <nav aria-label="Pages" className="mt-5 flex items-center gap-4">
            {page > 1 && <Link className="underline" href={pageLink(page - 1)}>Newer</Link>}
            <span>Page {page} of {pages}</span>
            {page < pages && <Link className="underline" href={pageLink(page + 1)}>Older</Link>}
          </nav>
        )}
      </section>
      </div>
    </main>
  );
}
