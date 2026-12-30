import { SiteFooter, SiteHeader } from "@/components/site/chrome";
import { CourseCards } from "@/components/site/course-cards";
import {
  CampusLabDay,
  CertificateSection,
  ClosingCall,
  FAQS,
  FeaturedCourse,
  ForSchools,
  HowItWorks,
  Overview,
  QuickAnswers,
} from "@/components/site/sections";
import { Hero } from "@/components/site/hero";
import { getCoursesWithStatus } from "@/lib/course-status";
import { site } from "@/lib/site";

// Course status comes from the database on every visit.
export const dynamic = "force-dynamic";

function structuredData(courses) {
  const provider = {
    "@type": "CollegeOrUniversity",
    name: `${site.name}, ${site.place}`,
  };
  return {
    "@context": "https://schema.org",
    "@graph": [
      ...courses.map((c) => ({
        "@type": "Course",
        name: c.title,
        description: c.summary,
        provider,
        offers: { "@type": "Offer", category: "Free", price: 0, priceCurrency: "INR" },
        hasCourseInstance: {
          "@type": "CourseInstance",
          courseMode: "Online",
          startDate: c.dates[0],
          endDate: c.dates.at(-1),
          courseWorkload: `PT${c.dates.length}H`,
        },
      })),
      {
        "@type": "FAQPage",
        mainEntity: FAQS.map(([name, text]) => ({
          "@type": "Question",
          name,
          acceptedAnswer: { "@type": "Answer", text },
        })),
      },
    ],
  };
}

export default async function Home() {
  const courses = await getCoursesWithStatus();
  const registerHref = "/register";

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(structuredData(courses)).replace(/</g, "\\u003c"),
        }}
      />
      <SiteHeader progress registerHref={registerHref} />
      <main>
        <Hero registerHref={registerHref} />
        <Overview />
        <CourseCards courses={courses} />
        <FeaturedCourse course={courses[0]} />
        <HowItWorks />
        <CertificateSection />
        <CampusLabDay />
        <QuickAnswers />
        <ForSchools />
        <ClosingCall courses={courses} registerHref={registerHref} />
      </main>
      <SiteFooter />
    </>
  );
}
