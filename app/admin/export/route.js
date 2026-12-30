import writeXlsxFile from "write-excel-file/node";
import { getCourse } from "@/lib/courses";
import { connectDb, Registration } from "@/lib/db";
import { isAdmin } from "@/lib/security";
import { ROW_HEADERS, toRow } from "@/lib/sheets";

export async function GET(request) {
  if (!(await isAdmin())) return new Response("Log in at /admin first.", { status: 401 });

  const slug = request.nextUrl.searchParams.get("course");
  const course = getCourse(slug);
  await connectDb();
  const entries = await Registration.find(course ? { course: course.slug } : {})
    .sort({ createdAt: 1 })
    .lean();

  const cell = (value) => ({ type: String, value: String(value) });
  const buffer = await writeXlsxFile(
    [
      ROW_HEADERS.map((value) => ({ ...cell(value), fontWeight: "bold" })),
      ...entries.map((entry) => toRow(entry).map(cell)),
    ],
    {
      sheet: "Registrations",
      stickyRowsCount: 1,
      columns: [14, 13, 34, 24, 8, 30, 16, 24, 16, 16, 18, 30, 24, 24].map((width) => ({ width })),
    }
  ).toBuffer();

  return new Response(buffer, {
    headers: {
      "Content-Type": "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
      "Content-Disposition": `attachment; filename="eit-trainings-${course?.slug ?? "all"}.xlsx"`,
      "Cache-Control": "no-store",
    },
  });
}
