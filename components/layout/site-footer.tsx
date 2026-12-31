import Link from "next/link";
import { MailIcon } from "lucide-react";
import { BookNookMark } from "@/components/brand/logo";
import { siteConfig } from "@/lib/site";

function GithubLogoIcon({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="currentColor"
      aria-hidden="true"
      className={className}
    >
      <path d="M12 .5C5.73.5.5 5.73.5 12c0 5.08 3.29 9.39 7.86 10.91.58.11.79-.25.79-.56v-2.17c-3.2.7-3.87-1.36-3.87-1.36-.53-1.33-1.28-1.69-1.28-1.69-1.05-.72.08-.7.08-.7 1.16.08 1.77 1.19 1.77 1.19 1.03 1.77 2.7 1.26 3.36.96.1-.75.4-1.26.73-1.55-2.55-.29-5.24-1.28-5.24-5.69 0-1.26.45-2.29 1.19-3.1-.12-.29-.52-1.46.11-3.05 0 0 .97-.31 3.18 1.18.92-.26 1.9-.39 2.88-.39.98 0 1.97.13 2.89.39 2.2-1.49 3.17-1.18 3.17-1.18.63 1.59.23 2.76.11 3.05.74.81 1.19 1.84 1.19 3.1 0 4.42-2.69 5.39-5.25 5.68.41.35.78 1.05.78 2.13v3.16c0 .31.21.67.8.56A11.51 11.51 0 0 0 23.5 12C23.5 5.73 18.27.5 12 .5Z" />
    </svg>
  );
}

function XLogoIcon({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="currentColor"
      aria-hidden="true"
      className={className}
    >
      <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231 5.45-6.231Zm-1.161 17.52h1.833L7.084 4.126H5.117l11.966 15.644Z" />
    </svg>
  );
}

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

          <div className="mt-5 space-y-3">
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-muted-foreground">
              Contact
            </p>
            {siteConfig.contactEmailIsPlaceholder ? (
              <div className="flex flex-wrap items-center gap-2 text-sm text-muted-foreground">
                <MailIcon className="size-4 text-primary" aria-hidden="true" />
                <span>{siteConfig.contactEmail}</span>
                <span className="rounded-full border border-dashed border-border px-2 py-0.5 text-[10px] font-semibold uppercase tracking-[0.12em]">
                  Placeholder
                </span>
              </div>
            ) : (
              <a
                href={`mailto:${siteConfig.contactEmail}`}
                className="inline-flex items-center gap-2 rounded-md text-sm text-muted-foreground transition-colors hover:text-foreground focus-visible:ring-[3px] focus-visible:ring-ring/50 focus-visible:outline-none"
              >
                <MailIcon className="size-4 text-primary" aria-hidden="true" />
                {siteConfig.contactEmail}
              </a>
            )}
            <ul className="flex flex-wrap items-center gap-2">
              <li>
                <a
                  href={siteConfig.githubUrl}
                  target="_blank"
                  rel="noreferrer"
                  aria-label={`${siteConfig.name} on GitHub`}
                  className="inline-flex size-10 items-center justify-center rounded-full border border-border/70 bg-card text-muted-foreground transition-colors hover:border-primary/40 hover:text-primary focus-visible:ring-[3px] focus-visible:ring-ring/50 focus-visible:outline-none"
                >
                  <GithubLogoIcon className="size-4" />
                </a>
              </li>
              <li>
                {siteConfig.xUrl ? (
                  <a
                    href={siteConfig.xUrl}
                    target="_blank"
                    rel="noreferrer"
                    aria-label={`${siteConfig.name} on X`}
                    className="inline-flex size-10 items-center justify-center rounded-full border border-border/70 bg-card text-muted-foreground transition-colors hover:border-primary/40 hover:text-primary focus-visible:ring-[3px] focus-visible:ring-ring/50 focus-visible:outline-none"
                  >
                    <XLogoIcon className="size-4" />
                  </a>
                ) : (
                  <span
                    title="Set NEXT_PUBLIC_X_URL to link a real X profile."
                    className="inline-flex h-10 items-center gap-1.5 rounded-full border border-dashed border-border px-3 text-xs text-muted-foreground"
                  >
                    <XLogoIcon className="size-3.5" />
                    X placeholder
                  </span>
                )}
              </li>
            </ul>
          </div>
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
