"use server";

import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { z } from "zod";
import { courses } from "@/lib/courses";
import { getSettings } from "@/lib/course-status";
import { connectDb, CourseSetting, Registration } from "@/lib/db";
import {
  clientIp,
  endSession,
  isAdmin,
  passwordMatches,
  startSession,
  tooManyRequests,
} from "@/lib/security";
import { syncToSheet } from "@/lib/sheets";

async function requireAdmin() {
  if (!(await isAdmin())) redirect("/admin");
}

export async function login(formData) {
  if (tooManyRequests(`login:${clientIp(await headers())}`, 10, 15)) {
    redirect("/admin?message=wait");
  }
  if (!passwordMatches(formData.get("password") ?? "")) redirect("/admin?message=wrong");
  await startSession();
  redirect("/admin");
}

export async function logout() {
  await endSession();
  redirect("/admin");
}

const settingSchema = z.object({
  slug: z.enum(courses.map((c) => c.slug)),
  status: z.enum(["open", "upcoming", "closed"]),
  seats: z.literal("").transform(() => null).or(z.coerce.number().int().min(0).max(10000)),
  closesOn: z.literal("").transform(() => null).or(z.iso.date()),
});

export async function updateCourse(formData) {
  await requireAdmin();
  const parsed = settingSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) redirect("/admin?message=invalid");
  const { slug, ...values } = parsed.data;
  await getSettings();
  await CourseSetting.updateOne({ slug }, { $set: values });
  redirect("/admin?message=saved");
}

export async function syncPending() {
  await requireAdmin();
  let failed = false;
  try {
    await connectDb();
    // Skip the last minute: those are still being added automatically.
    const pending = await Registration.find({
      sheetSynced: { $ne: true },
      updatedAt: { $lt: new Date(Date.now() - 60_000) },
    })
      .sort({ createdAt: 1 })
      .limit(500)
      .lean();
    await syncToSheet(pending);
  } catch (error) {
    console.error("Google Sheets sync failed:", error.message);
    failed = true;
  }
  redirect(`/admin?message=${failed ? "sync-failed" : "synced"}`);
}
