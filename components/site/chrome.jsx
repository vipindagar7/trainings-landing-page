// Header, footer and the small pieces shared by every page.
import Image from "next/image";
import Link from "next/link";
import { ScrollProgress } from "@/components/magicui/scroll-progress";
import { Button } from "@/components/ui/button";
import { showPlaceholders, site } from "@/lib/site";
import { cn } from "@/lib/utils";

/** A button that links out, or a "pending" label until its link is added in lib/site.js. */
export function LinkButton({ href, pending, children, ...props }) {
  if (!href) {
    return showPlaceholders ? <span className="pending">{pending}</span> : null;
  }
  const external = href.startsWith("http");
  return (
    <Button asChild {...props}>
      <a href={href} {...(external && { target: "_blank", rel: "noopener noreferrer" })}>
        {children}
      </a>
    </Button>
  );
}

function Logo({ className }) {
  return (
    <Image
      src={site.logo.src}
      width={site.logo.width}
      height={site.logo.height}
      alt="Echelon Institute of Technology, affiliated to Guru Gobind Singh Indraprastha University"
      priority
      sizes="16rem"
      className={cn("h-11 w-auto sm:h-13", className)}
    />
  );
}

const NAV = [
  ["Courses", "/#courses"],
  ["How it works", "/#how-it-works"],
  ["Quick answers", "/#quick-answers"],
  ["For schools", "/#for-schools"],
];

export function SiteHeader({ progress = false, registerHref }) {
  return (
    <header className="sticky top-0 z-40 border-b bg-background">
      <div className="wrap flex h-20 items-center justify-between gap-4">
        <Link
          href="/"
          className="rounded-md outline-none focus-visible:ring-[3px] focus-visible:ring-ring"
        >
          <Logo />
        </Link>
        <nav aria-label="Main" className="flex items-center gap-7 text-base font-medium">
          {NAV.map(([label, href]) => (
            <Link key={href} href={href} className="hidden hover:text-primary lg:block">
              {label}
            </Link>
          ))}
          {registerHref && (
            <Button asChild className="hidden sm:inline-flex">
              <Link href={registerHref}>Register Now</Link>
            </Button>
          )}
        </nav>
      </div>
      {progress && <ScrollProgress />}
    </header>
  );
}

export function ContactLinks({ className }) {
  const { phone, whatsapp, email } = site.contact;
  const items = [
    phone && [phone, `tel:${phone.replace(/\s/g, "")}`],
    whatsapp && ["WhatsApp", `https://wa.me/${whatsapp}`],
    email && [email, `mailto:${email}`],
  ].filter(Boolean);
  if (!items.length) return null;
  return (
    <ul className={cn("flex flex-wrap gap-x-6 gap-y-2", className)}>
      {items.map(([label, href]) => (
        <li key={href}>
          <a href={href} className="underline underline-offset-4 hover:no-underline">
            {label}
          </a>
        </li>
      ))}
    </ul>
  );
}

export function SiteFooter() {
  return (
    <footer className="bg-cocoa py-12 text-white">
      <div className="wrap flex flex-col justify-between gap-8 sm:flex-row sm:items-center">
        <div>
          <span className="inline-block rounded-2xl bg-white p-4">
            <Logo className="h-12 sm:h-14" />
          </span>
          <p className="mt-4">
            {site.name}, {site.place}
          </p>
        </div>
        <div className="space-y-2 sm:text-right">
          <ContactLinks className="sm:justify-end" />
          <a href={site.links.website} className="underline underline-offset-4 hover:no-underline">
            {site.links.website.replace("https://", "")}
          </a>
        </div>
      </div>
    </footer>
  );
}
