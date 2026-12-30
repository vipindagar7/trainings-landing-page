import "server-only";
import { getCourse } from "@/lib/courses";
import { effectiveStatus, getSettings } from "@/lib/course-status";
import { Counter, CourseSetting, Registration } from "@/lib/db";

async function nextRefNo() {
  const counter = await Counter.findOneAndUpdate(
    { _id: "registration" },
    { $inc: { value: 1 } },
    { upsert: true, returnDocument: "after" }
  );
  return `EIT-OT-${String(counter.value).padStart(4, "0")}`;
}

// The seat check and the count happen in one step, so two students
// can't both take the last seat.
const takeSeat = async (slug, seats) =>
  Boolean(
    await CourseSetting.findOneAndUpdate(
      { slug, ...(seats != null && { registered: { $lt: seats } }) },
      { $inc: { registered: 1 } }
    )
  );

const releaseSeat = (slug) =>
  CourseSetting.updateOne({ slug }, { $inc: { registered: -1 } });

/**
 * Saves one student for one course.
 * outcome: registered | interest | already-registered | already-interested | closed | full
 */
async function saveOne(data, slug, setting) {
  const status = effectiveStatus(getCourse(slug), setting);
  if (status === "closed" || status === "full") {
    // Someone who already has a seat should hear that, not "full".
    const mine = await findExisting(data, slug);
    if (mine?.kind === "registration") {
      return { outcome: "already-registered", entry: mine };
    }
    return { outcome: status };
  }

  const existing = await findExisting(data, slug);
  if (existing?.kind === "registration") {
    return { outcome: "already-registered", entry: existing };
  }
  if (existing && status === "upcoming") {
    return { outcome: "already-interested", entry: existing };
  }

  const kind = status === "open" ? "registration" : "interest";
  if (kind === "registration" && !(await takeSeat(slug, setting.seats))) {
    return { outcome: "full" };
  }

  try {
    const fields = {
      kind,
      student: data.student,
      studentClass: data.studentClass,
      school: data.school,
      city: data.city,
      parent: data.parent,
      studentPhone: data.studentPhone,
      email: data.email,
      preferredDate: data.preferredDate,
      permissionAt: new Date(),
      sheetSynced: false,
    };

    if (existing) {
      // They showed interest earlier and the course is now open.
      const entry = await Registration.findOneAndUpdate(
        { _id: existing._id, kind: "interest" },
        { $set: fields },
        { returnDocument: "after" }
      ).lean();
      if (!entry) {
        await releaseSeat(slug);
        return { outcome: "already-registered", entry: existing };
      }
      return { outcome: "registered", entry, isNew: true };
    }

    const entry = await Registration.create({
      ...fields,
      refNo: await nextRefNo(),
      course: slug,
      phone: data.phone,
      studentKey: studentKey(data),
    });
    return {
      outcome: kind === "registration" ? "registered" : "interest",
      entry: entry.toObject(),
      isNew: true,
    };
  } catch (error) {
    if (kind === "registration") await releaseSeat(slug);
    if (error.code === 11000) {
      // Same form sent twice at the same moment.
      const entry = await findExisting(data, slug);
      return {
        outcome: entry?.kind === "interest" ? "already-interested" : "already-registered",
        entry,
      };
    }
    throw error;
  }
}

const studentKey = (data) => data.student.toLowerCase().replace(/\s+/g, " ");

const findExisting = (data, slug) =>
  Registration.findOne({
    phone: data.phone,
    studentKey: studentKey(data),
    course: slug,
  }).lean();

export async function saveRegistration(data) {
  const settings = await getSettings();
  const results = [];
  for (const slug of data.courses) {
    results.push({ slug, ...(await saveOne(data, slug, settings[slug])) });
  }
  return results;
}
