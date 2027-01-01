// Course content. Status, seats and last date can also be changed from /admin
// without touching this file; the values here are only the starting point.
//
// start and end are never shown on the site. They are used to close a course after
// its last class and to stop a student choosing two courses that clash.

export const CLASSES = ["XI", "XII"];

export const courses = [
  {
    slug: "cyber-security",
    tag: "Cyber Security",
    title: "Cyber Security",
    summary: "Spot scams, protect your accounts and solve a digital mystery.",
    classes: ["XI", "XII"],
    openTo: "Classes XI–XII",
    dates: ["2027-01-04", "2027-01-05", "2027-01-06", "2027-01-07", "2027-01-08"],
    dateText: "4–8 January 2027",
    start: "17:00",
    end: "18:00",
    defaultStatus: "open",
  },
  {
    slug: "ai-tools",
    tag: "AI & Data",
    title: "AI Tools and Prompt Engineering",
    summary:
      "Learn what AI does well, where it goes wrong and how to ask it better questions.",
    classes: ["XI", "XII"],
    openTo: "Classes XI–XII",
    dates: ["2027-01-11", "2027-01-12", "2027-01-14", "2027-01-15"],
    dateText: "11, 12, 14 and 15 January 2027",
    start: "17:00",
    end: "18:00",
    defaultStatus: "upcoming",
  },
  {
    slug: "tinkercad",
    tag: "Design & Simulation",
    title: "Tinkercad: 3D Design and Circuits",
    summary:
      "Design an object, build a circuit on screen and bring the two together.",
    classes: ["XI", "XII"],
    openTo: "Classes XI–XII",
    dates: ["2027-01-11", "2027-01-12", "2027-01-14", "2027-01-15"],
    dateText: "11, 12, 14 and 15 January 2027",
    start: "11:00",
    end: "12:00",
    defaultStatus: "upcoming",
  },
  {
    slug: "web-development",
    tag: "Software & App Development",
    title: "Coding and Web Development",
    summary:
      "Plan, build and publish a one-page website about something you care about.",
    classes: ["XI", "XII"],
    openTo: "Classes XI–XII",
    dates: ["2027-01-23", "2027-01-24", "2027-01-30", "2027-01-31"],
    dateText: "23, 24, 30 and 31 January 2027",
    start: "17:00",
    end: "18:00",
    defaultStatus: "upcoming",
  },
];

export const getCourse = (slug) => courses.find((c) => c.slug === slug);

export const STATUS_LABEL = {
  open: "Registration Open",
  upcoming: "Upcoming",
  closed: "Registration Closed",
  full: "Seats Full",
};

export const canRegister = (status) => status === "open";
export const canShowInterest = (status) => status === "upcoming";
export const isSelectable = (status) =>
  canRegister(status) || canShowInterest(status);

export function coursesOverlap(a, b) {
  const sameDay = a.dates.some((d) => b.dates.includes(d));
  return sameDay && a.start < b.end && b.start < a.end;
}
