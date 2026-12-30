import "server-only";
import { JWT } from "google-auth-library";
import { getCourse } from "@/lib/courses";
import { Registration } from "@/lib/db";

const HEADERS = [
  "Ref No.", "Type", "Course", "Student", "Class", "School", "Student mobile",
  "Parent/Guardian", "Parent mobile", "City", "Convenient date", "Email", "Permission given (IST)", "Submitted (IST)",
];

export const formatIst = (date) =>
  new Intl.DateTimeFormat("en-IN", {
    timeZone: "Asia/Kolkata",
    dateStyle: "medium",
    timeStyle: "short",
  }).format(date);

export const dateLabel = (preferredDate) =>
  preferredDate
    ? new Intl.DateTimeFormat("en-IN", { timeZone: "UTC", dateStyle: "medium" }).format(
        new Date(`${preferredDate}T00:00:00Z`)
      )
    : "Scheduled dates";

export const toRow = (r) => [
  r.refNo,
  r.kind === "registration" ? "Registration" : "Interest",
  getCourse(r.course)?.title ?? r.course,
  r.student,
  r.studentClass,
  r.school,
  r.studentPhone,
  r.parent,
  r.phone,
  r.city,
  dateLabel(r.preferredDate),
  r.email ?? "",
  formatIst(r.permissionAt),
  formatIst(r.createdAt),
];

export { HEADERS as ROW_HEADERS };

export const hasSheets = () =>
  Boolean(
    process.env.GOOGLE_SHEET_ID &&
      process.env.GOOGLE_SERVICE_ACCOUNT_EMAIL &&
      process.env.GOOGLE_PRIVATE_KEY
  );

let client;
function getClient() {
  client ??= new JWT({
    email: process.env.GOOGLE_SERVICE_ACCOUNT_EMAIL,
    key: process.env.GOOGLE_PRIVATE_KEY.replace(/\\n/g, "\n"),
    scopes: ["https://www.googleapis.com/auth/spreadsheets"],
  });
  return client;
}

const tab = () => process.env.GOOGLE_SHEET_TAB || "Registrations";

const api = (range, suffix = "") =>
  `https://sheets.googleapis.com/v4/spreadsheets/${process.env.GOOGLE_SHEET_ID}/values/${encodeURIComponent(
    `'${tab()}'!${range}`
  )}${suffix}`;

// RAW keeps text as text, so a name starting with "=" can't become a formula.
const append = (values) =>
  getClient().request({
    url: api("A1", ":append?valueInputOption=RAW&insertDataOption=INSERT_ROWS"),
    method: "POST",
    data: { values },
  });

let headerReady;
function ensureHeader() {
  headerReady ??= (async () => {
    const { data } = await getClient().request({ url: api("A1:A1") });
    if (!data.values?.length) await append([HEADERS]);
  })().catch((error) => {
    headerReady = null;
    throw error;
  });
  return headerReady;
}

/** Adds entries to the sheet. MongoDB stays the main record if this fails. */
export async function syncToSheet(entries) {
  if (!hasSheets() || !entries.length) return 0;
  await ensureHeader();
  await append(entries.map(toRow));
  await Registration.updateMany(
    { _id: { $in: entries.map((e) => e._id) } },
    { $set: { sheetSynced: true } }
  );
  return entries.length;
}
