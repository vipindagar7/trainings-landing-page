// Page sections, in the order of the approved content.
import Image from "next/image";
import Link from "next/link";
import { GridPattern } from "@/components/magicui/grid-pattern";
import { HyperText } from "@/components/magicui/hyper-text";
import { Certificate } from "@/components/site/certificate";
import { ContactLinks, LinkButton } from "@/components/site/chrome";
import { CourseIcon } from "@/components/site/course-icon";
import { ScamMessage } from "@/components/site/scam-message";
import { ScrollTrace } from "@/components/site/scroll-trace";
import { Raised, TiltCard } from "@/components/site/tilt-card";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { Button } from "@/components/ui/button";
import { isSelectable } from "@/lib/courses";
import { showPlaceholders, site } from "@/lib/site";

export function IndustryNames() {
  return (
    <section className="border-b bg-white py-12 lg:py-14">
      <div className="wrap">
        <h2 className="text-center text-xl font-semibold sm:text-2xl">
          Industry-integrated labs at EIT
        </h2>
        <ul className="mt-8 grid grid-cols-2 gap-4 sm:gap-6 lg:grid-cols-4">
          {site.industryNames.map(({ name, logo }) => (
            <li key={name}>
              <TiltCard
                max={12}
                className="grid h-24 place-items-center rounded-lg bg-card shadow-raised ring-1 ring-border sm:h-28"
              >
                <Raised by={35}>
                  {logo ? (
                    <Image
                      src={logo}
                      alt={name}
                      width={240}
                      height={96}
                      className="h-12 w-auto max-w-40 object-contain"
                    />
                  ) : (
                    <span className="text-2xl font-bold tracking-tight sm:text-3xl">{name}</span>
                  )}
                </Raised>
              </TiltCard>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

export function Overview() {
  return (
    <section className="band">
      <div className="wrap grid gap-8 lg:grid-cols-[1.1fr_1fr] lg:gap-20">
        <h2 className="heading">The lab begins at home.</h2>
        <div className="max-w-[58ch] space-y-5 text-xl">
          <p>
            At EIT, students learn by doing. Our online trainings carry the same idea into your
            home. You join a live class, work in a small team and finish with something you have
            made or solved yourself.
          </p>
          <p>
            Each course is short and focused. You need curiosity, a device and an internet
            connection. No earlier experience is required.
          </p>
        </div>
      </div>
    </section>
  );
}

const SKILLS = [
  "Create strong passwords and secure your accounts",
  "Recognise phishing messages, UPI fraud and deepfakes",
  "Understand how information travels across the internet",
  "Explain how encryption keeps messages private",
  "Study clues and solve a problem as a team",
];

const CYBER_CLASSES = [
  ["Could you be hacked?", "Passwords and account safety"],
  ["Spot the scam.", "Phishing, UPI fraud and deepfakes"],
  ["Inside the internet.", "How it works and where it breaks"],
  ["Codes and secrets.", "An introduction to encryption"],
  ["The final case.", "A team mystery using everything you have learned"],
];

export function FeaturedCourse({ course }) {
  return (
    <section id="cyber-security-course" className="band bg-cocoa text-white">
      <div className="wrap">
        <div className="grid items-center gap-14 lg:grid-cols-[1.15fr_1fr] lg:gap-20">
          <div>
            <h2 className="heading">Cyber Security: think before you click.</h2>
            <div className="mt-7 max-w-[54ch] space-y-5 text-xl text-white/90">
              <p>
                A message says you have won a prize. A caller asks for a code. A video shows
                someone saying something they never said. How do you know what is real?
              </p>
              <p>
                Over five days, you will learn how common online attacks work and how to protect
                yourself and your family.
              </p>
            </div>
          </div>
          <ScamMessage />
        </div>

        <div className="mt-20 grid gap-14 border-t border-white/20 pt-14 lg:grid-cols-2 lg:gap-20">
          <div>
            <h3 className="text-3xl font-bold tracking-tight">Skills you will gain</h3>
            <ul className="mt-6 divide-y divide-white/20">
              {SKILLS.map((skill) => (
                <li key={skill} className="py-4 text-xl leading-snug first:pt-0">
                  {skill}
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h3 className="text-3xl font-bold tracking-tight">What the course includes</h3>
            <ScrollTrace className="mt-7 space-y-8">
              <span aria-hidden="true" className="absolute top-3 bottom-8 left-[1.2rem] w-[3px] bg-white/20">
                <span data-fill className="block h-full origin-top bg-caramel" />
              </span>
              {CYBER_CLASSES.map(([title, detail], i) => (
                <li key={title} className="relative flex gap-5">
                  <span
                    data-node
                    aria-hidden="true"
                    className="grid size-10 shrink-0 place-items-center rounded-full bg-caramel text-lg font-bold text-cocoa"
                  >
                    {i + 1}
                  </span>
                  <span className="text-xl leading-snug">
                    <span className="block font-bold">
                      {i === 3 ? <HyperText>{title}</HyperText> : title}
                    </span>
                    <span className="mt-0.5 block text-lg text-white/85">{detail}</span>
                  </span>
                </li>
              ))}
            </ScrollTrace>
          </div>
        </div>

        {isSelectable(course.status) && (
          <Button asChild variant="light" size="lg" className="mt-14 h-auto min-h-13 py-2 whitespace-normal">
            <Link href={`/register?course=${course.slug}`}>
              {course.status === "open"
                ? "Register for Cyber Security"
                : "Register Interest in Cyber Security"}
            </Link>
          </Button>
        )}
      </div>
    </section>
  );
}

const STEPS = [
  "Choose a course and register with a parent’s permission.",
  "Receive your joining details before the first class.",
  "Learn live with your trainer, mentors and team.",
  "Complete the final activity and receive your certificate.",
];

export function HowItWorks() {
  return (
    <section id="how-it-works" className="band">
      <div className="wrap">
        <h2 className="heading">From registration to result</h2>
        <ScrollTrace horizontal className="mt-14 grid gap-9 lg:grid-cols-4 lg:gap-8">
          <span
            aria-hidden="true"
            className="absolute top-2 bottom-10 left-[1.45rem] w-[3px] bg-border lg:top-[1.4rem] lg:right-[22%] lg:bottom-auto lg:left-2 lg:h-[3px] lg:w-auto"
          >
            <span data-fill className="block h-full w-full origin-top-left bg-primary" />
          </span>
          {STEPS.map((step, i) => (
            <li key={step} className="relative flex gap-5 lg:block">
              <span
                data-node
                aria-hidden="true"
                className="grid size-12 shrink-0 place-items-center rounded-full bg-primary text-xl font-bold text-white"
              >
                {i + 1}
              </span>
              <p className="max-w-[24ch] self-center text-xl leading-snug font-medium lg:mt-6">
                {step}
              </p>
            </li>
          ))}
        </ScrollTrace>
      </div>
    </section>
  );
}

export function CertificateSection() {
  return (
    <section className="band overflow-x-clip bg-blush">
      <div className="wrap grid items-center gap-14 lg:grid-cols-2 lg:gap-24">
        <div>
          <h2 className="heading">Earn it by doing it.</h2>
          <div className="mt-6 max-w-[52ch] space-y-5 text-xl">
            <p>
              Students who attend at least 80% of the classes and complete the final activity
              receive a certificate from Echelon Institute of Technology, Faridabad.
            </p>
            <p>
              Missed a class? Watch the recording and complete its short task. In a four-day
              course, this can be used for one class.
            </p>
          </div>
        </div>
        <Certificate />
      </div>
    </section>
  );
}

export function CampusLabDay() {
  const photos = site.labPhotos.filter((p) => p.src || showPlaceholders);
  return (
    <section className="band">
      <div className="wrap">
        <div className="grid gap-8 lg:grid-cols-[1.1fr_1fr] lg:gap-20">
          <h2 className="heading">Learn online. Then step inside.</h2>
          <div className="max-w-[56ch] text-xl">
            <p>
              Selected students from each course will be invited to spend a day at EIT Faridabad.
              They will see drones, robots and industry-integrated labs up close, meet our
              students and share what they made.
            </p>
            <div className="mt-7">
              <LinkButton href={site.links.labs} pending="Explore All Labs: link pending">
                Explore All Labs
              </LinkButton>
            </div>
          </div>
        </div>
        {photos.length > 0 && (
          <ul className="mt-12 grid gap-4 sm:grid-cols-3">
            {photos.map(({ label, src }, i) => (
              <li
                key={label}
                className="relative aspect-[4/3] overflow-hidden rounded-lg bg-white shadow-raised"
              >
                {src ? (
                  <Image
                    src={src}
                    alt={label}
                    fill
                    sizes="(min-width: 40rem) 33vw, 100vw"
                    className="object-cover"
                  />
                ) : (
                  <>
                    <GridPattern width={32} height={32} />
                    <span className="pending absolute top-1/2 left-1/2 w-max max-w-[88%] -translate-1/2 rounded-2xl bg-white text-center text-primary">
                      Photo pending: {label}
                    </span>
                  </>
                )}
              </li>
            ))}
          </ul>
        )}
      </div>
    </section>
  );
}

export const FAQS = [
  ["Do I need earlier experience?", "No. Every course begins with the basics."],
  [
    "Can I join on a phone?",
    "Yes, for Cyber Security and AI Tools. Please use a laptop or desktop for Tinkercad and web development.",
  ],
  ["Is there a fee?", "No. The January 2027 online trainings are free."],
  ["Can I join more than one course?", "Yes, if the timings do not overlap."],
  [
    "In which language are classes held?",
    "Classes are held in a simple mix of English and Hindi.",
  ],
  [
    "Can my school arrange a separate batch?",
    "Yes. Schools can write to us for a training planned for their students.",
  ],
];

export function QuickAnswers() {
  return (
    <section id="quick-answers" className="band border-t">
      <div className="wrap grid gap-10 lg:grid-cols-[1fr_1.6fr] lg:gap-20">
        <h2 className="heading">Quick answers</h2>
        <Accordion type="single" collapsible className="-mt-5">
          {FAQS.map(([question, answer]) => (
            <AccordionItem key={question} value={question}>
              <AccordionTrigger>{question}</AccordionTrigger>
              <AccordionContent>{answer}</AccordionContent>
            </AccordionItem>
          ))}
        </Accordion>
      </div>
    </section>
  );
}

const schoolMessage = [
  "Hello EIT, we would like a training for our school.",
  "",
  "School:",
  "Students’ classes:",
  "Interests:",
  "Preferred dates:",
].join("\n");

export function ForSchools() {
  const { email, whatsapp, phone } = site.contact;
  const href = email
    ? `mailto:${email}?subject=${encodeURIComponent("Training for our school")}&body=${encodeURIComponent(schoolMessage)}`
    : whatsapp
      ? `https://wa.me/${whatsapp}?text=${encodeURIComponent(schoolMessage)}`
      : phone
        ? `tel:${phone.replace(/\s/g, "")}`
        : null;

  return (
    <section id="for-schools" className="band bg-blush">
      <div className="wrap grid items-end gap-8 lg:grid-cols-[1.1fr_1fr] lg:gap-20">
        <h2 className="heading">Bring a training to your school.</h2>
        <div className="max-w-[56ch]">
          <p className="text-xl">
            Tell us your students’ classes, interests and preferred dates. We will suggest a
            suitable online course, or a hands-on programme at EIT.
          </p>
          <div className="mt-7 flex flex-wrap items-center gap-x-7 gap-y-4">
            <LinkButton href={href} pending="Talk to Us: contact pending">
              Talk to Us
            </LinkButton>
            <ContactLinks />
          </div>
        </div>
      </div>
    </section>
  );
}

export function ClosingCall({ courses, registerHref }) {
  const available = courses.filter((c) => isSelectable(c.status));
  return (
    <section className="band overflow-hidden bg-primary text-white">
      <div className="wrap">
        <h2 className="max-w-[14ch] text-[clamp(2.7rem,1.5rem+4.6vw,5.25rem)] leading-[1.05] font-bold tracking-[-0.035em]">
          What will you make first?
        </h2>
        <div className="mt-8 flex flex-wrap items-center gap-x-8 gap-y-5">
          <p className="text-xl">Choose your course and save your seat.</p>
          <Button asChild variant="light" size="lg">
            <Link href={registerHref}>Register Now</Link>
          </Button>
        </div>
        {available.length > 0 && (
          <ul className="mt-14 grid grid-cols-2 gap-4 sm:gap-6 lg:grid-cols-4">
            {available.map((course) => (
              <li key={course.slug}>
                <TiltCard max={14}>
                  <Link
                    href={`/register?course=${course.slug}`}
                    className="flex h-full flex-col items-start gap-6 rounded-lg bg-white p-5 text-cocoa shadow-[0_30px_40px_-20px_rgb(0_0_0/0.5)] outline-none [transform-style:preserve-3d] focus-visible:ring-4 focus-visible:ring-caramel sm:p-7"
                  >
                    <Raised by={45}>
                      <CourseIcon slug={course.slug} />
                    </Raised>
                    <span className="text-lg leading-snug font-semibold">{course.title}</span>
                  </Link>
                </TiltCard>
              </li>
            ))}
          </ul>
        )}
      </div>
    </section>
  );
}
