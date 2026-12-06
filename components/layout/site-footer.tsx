import Link from "next/link";
import { BookNookMark } from "@/components/brand/logo";
import { siteConfig } from "@/lib/site";

const footerSections = [
  {
    title: "Explore",
    links: [
      { href: "/", label: "Home" },
      { href: "/books", label: "All Books" },
    ],
  },
  {
    title: "Your shelf",
    links: [
      { href: "/my-books", label: "My Books" },
      { href: "/my-borrows", label: "My Borrows" },
    ],
  },
  {
    title: "Account",
    links: [
      { href: "/login", label: "Log in" },
      { href: "/register", label: "Create account" },
    ],
  },
];

export function SiteFooter() {
  const year = new Date().getFullYear();

  return (
    <footer className="border-t border-border/70 bg-secondary/40">
      <div className="mx-auto grid w-full max-w-6xl gap-10 px-4 py-12 sm:px-6 md:grid-cols-[1.6fr_1fr_1fr_1fr] lg:px-8">
        <div className="max-w-sm">
          <Link
            href="/"
            className="inline-flex items-center gap-2.5 rounded-md text-foreground"
            aria-label={`${siteConfig.name} home`}
          >
            <BookNookMark className="h-7 w-auto text-primary" />
            <span className="font-serif text-xl tracking-tight">
              {siteConfig.name}
            </span>
          </Link>
          <p className="mt-4 text-sm leading-relaxed text-muted-foreground">
            {siteConfig.tagline} Browse the shared shelf, borrow a copy, and add
            the books you love for the next reader.
          </p>
        </div>

        {footerSections.map((section) => (
          <nav key={section.title} aria-label={section.title}>
            <h2 className="font-serif text-base text-foreground">
              {section.title}
            </h2>
            <ul className="mt-4 space-y-2.5">
              {section.links.map((link) => (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    className="text-sm text-muted-foreground transition-colors hover:text-foreground"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
        ))}
      </div>

      <div className="border-t border-border/70">
        <div className="mx-auto flex w-full max-w-6xl flex-col gap-2 px-4 py-6 text-sm text-muted-foreground sm:flex-row sm:items-center sm:justify-between sm:px-6 lg:px-8">
          <p>
            © {year} {siteConfig.name}. All rights reserved.
          </p>
          <p>A little space for stories, shared.</p>
        </div>
      </div>
    </footer>
  );
}
