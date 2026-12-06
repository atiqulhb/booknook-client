export const siteConfig = {
  name: "BookNook",
  tagline: "A little space for stories, shared.",
  description:
    "Browse a shared shelf of books, borrow a copy, and add your own favorites to the BookNook community library.",
  url: process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000",
} as const;
