import { after, NextResponse } from "next/server";
import { firstErrors, registrationSchema } from "@/lib/schema";
import { saveRegistration } from "@/lib/register";
import { clientIp, tooManyRequests } from "@/lib/security";
import { syncToSheet } from "@/lib/sheets";

export async function POST(request) {
  // Set high enough for a school computer lab sharing one connection.
  if (tooManyRequests(`register:${clientIp(request.headers)}`, 60, 10)) {
    return NextResponse.json(
      { message: "Too many attempts from this connection. Try again in 10 minutes." },
      { status: 429 }
    );
  }

  const body = await request.json().catch(() => null);

  // Hidden field that only bots fill in.
  if (body?.leave_empty) return NextResponse.json({ results: [] });

  const parsed = registrationSchema.safeParse(body ?? {});
  if (!parsed.success) {
    return NextResponse.json(
      {
        message: "Check the highlighted fields.",
        errors: firstErrors(parsed.error),
      },
      { status: 400 }
    );
  }

  try {
    const results = await saveRegistration(parsed.data);

    const fresh = results.filter((r) => r.isNew).map((r) => r.entry);
    if (fresh.length) {
      after(() =>
        syncToSheet(fresh).catch((error) =>
          console.error("Google Sheets sync failed:", error.message)
        )
      );
    }

    return NextResponse.json({
      results: results.map(({ slug, outcome, entry }) => ({
        slug,
        outcome,
        refNo: entry?.refNo ?? null,
      })),
    });
  } catch (error) {
    console.error("Registration failed:", error);
    return NextResponse.json(
      { message: "Your details were not saved because of a problem on our side. Try again in a few minutes." },
      { status: 503 }
    );
  }
}
