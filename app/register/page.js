import { SiteFooter, SiteHeader } from "@/components/site/chrome";
import { RegisterForm } from "@/components/site/register-form";
import { getCoursesWithStatus } from "@/lib/course-status";
import { isSelectable } from "@/lib/courses";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Register | Online Trainings, EIT Faridabad",
  alternates: { canonical: "/register" },
};

export default async function RegisterPage({ searchParams }) {
  const { course } = await searchParams;
  const courses = await getCoursesWithStatus();
  const chosen = courses.find((c) => c.slug === course && isSelectable(c.status));

  return (
    <>
      <SiteHeader />
      <main className="bg-blush">
        <div className="wrap max-w-3xl py-12 sm:py-16">
          <RegisterForm courses={courses} initialCourse={chosen?.slug ?? null} />
        </div>
      </main>
      <SiteFooter />
    </>
  );
}
