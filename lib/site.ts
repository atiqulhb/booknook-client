const contactEmail = process.env.NEXT_PUBLIC_CONTACT_EMAIL?.trim();
const githubUrl = process.env.NEXT_PUBLIC_GITHUB_URL?.trim();
const xUrl = process.env.NEXT_PUBLIC_X_URL?.trim();

export const siteConfig = {
  name: "BookNook",
  tagline: "A little space for stories, shared.",
  description:
    "Browse a shared shelf of books, borrow a copy, and add your own favorites to the BookNook community library.",
  url: process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000",
  // Never invent contact details: show labelled placeholders until configured.
  contactEmail: contactEmail || "hello@booknook.example",
  contactEmailIsPlaceholder: !contactEmail,
  githubUrl: githubUrl || "https://github.com/atiqulhb",
  xUrl: xUrl || null,
} as const;
