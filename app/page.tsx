import Image from "next/image";
import Link from "next/link";
import {
  ArrowRightIcon,
  BookMarkedIcon,
  CompassIcon,
  HandHeartIcon,
  RotateCcwIcon,
  SparklesIcon,
} from "lucide-react";
import { FeaturedBooks } from "@/components/books/featured-books";
import { Button } from "@/components/ui/button";
import { BOOK_CATEGORIES } from "@/lib/api/types";
import { siteConfig } from "@/lib/site";

const steps = [
  {
    icon: CompassIcon,
    title: "Find a book",
    description:
      "Search the shared shelf by title, author, or category until something catches your eye.",
  },
  {
    icon: HandHeartIcon,
    title: "Borrow a copy",
    description:
      "One click takes a copy off the shelf for a week. No fees, no paperwork, just reading.",
  },
  {
    icon: RotateCcwIcon,
    title: "Return and repeat",
    description:
      "Bring the copy back when you are done so the next reader can pick up the story.",
  },
] as const;

export default function Home() {
  return (
    <div>
      <section className="relative overflow-hidden border-b border-border/60 bg-secondary/30">
        <div className="mx-auto grid w-full max-w-6xl gap-10 px-4 py-14 sm:px-6 lg:grid-cols-[1.04fr_0.96fr] lg:items-center lg:gap-16 lg:px-8 lg:py-20">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.22em] text-primary">
              The neighbourhood shelf
            </p>
            <h1 className="mt-3 font-serif text-4xl leading-[1.08] tracking-tight text-balance sm:text-5xl lg:text-6xl">
              Borrow a story. Pass it on.
            </h1>
            <p className="mt-5 max-w-xl text-lg leading-relaxed text-muted-foreground">
              {siteConfig.name} is a shared library built by its readers. Browse
              the shelf, borrow a copy for a week, and add the books you are
              ready to share with someone new.
            </p>

            <div className="mt-8 flex flex-col gap-3 sm:flex-row">
              <Button asChild size="lg" className="h-12 px-6 text-base">
                <Link href="/books">
                  Browse the shelf
                  <ArrowRightIcon className="size-4" aria-hidden="true" />
                </Link>
              </Button>
              <Button
                asChild
                size="lg"
                variant="outline"
                className="h-12 px-6 text-base"
              >
                <Link href="/add-book">Add a book</Link>
              </Button>
            </div>

            <ul className="mt-8 flex flex-wrap gap-x-6 gap-y-2 text-sm text-muted-foreground">
              <li className="flex items-center gap-2">
                <span
                  className="size-1.5 rounded-full bg-primary"
                  aria-hidden="true"
                />
                Free to join
              </li>
              <li className="flex items-center gap-2">
                <span
                  className="size-1.5 rounded-full bg-primary"
                  aria-hidden="true"
                />
                One copy per reader
              </li>
              <li className="flex items-center gap-2">
                <span
                  className="size-1.5 rounded-full bg-primary"
                  aria-hidden="true"
                />
                Return anytime
              </li>
            </ul>
          </div>

          <div className="relative">
            <div className="relative aspect-[4/3] overflow-hidden rounded-3xl border border-border/70 bg-card shadow-sm sm:aspect-[5/4]">
              <Image
                src="/book stack.webp"
                alt="A stack of well-loved books waiting to be borrowed"
                fill
                priority
                sizes="(min-width: 1024px) 520px, (min-width: 640px) 90vw, 100vw"
                className="object-cover"
              />
              <div className="absolute inset-x-0 bottom-0 bg-linear-to-t from-black/75 via-black/30 to-transparent p-6 pt-24 text-white sm:p-7">
                <p className="flex items-center gap-2 text-sm font-medium text-white/85">
                  <SparklesIcon className="size-4" aria-hidden="true" />
                  One shelf, many readers
                </p>
                <p className="mt-1.5 max-w-sm font-serif text-xl leading-snug sm:text-2xl">
                  Every book you finish has another reader waiting.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      <FeaturedBooks />

      <section
        aria-labelledby="categories-heading"
        className="border-y border-border/60 bg-secondary/20"
      >
        <div className="mx-auto w-full max-w-6xl px-4 py-10 sm:px-6 lg:px-8">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.22em] text-primary">
                Browse by mood
              </p>
              <h2
                id="categories-heading"
                className="mt-2 font-serif text-2xl tracking-tight sm:text-3xl"
              >
                Find your next read
              </h2>
            </div>
            <p className="max-w-sm text-sm text-muted-foreground">
              Pick a category to narrow the shelf, or search by title and author
              on the catalog page.
            </p>
          </div>

          <ul className="mt-6 flex flex-wrap gap-2.5">
            {BOOK_CATEGORIES.map((category) => (
              <li key={category}>
                <Link
                  href={`/books?category=${encodeURIComponent(category)}`}
                  className="inline-flex min-h-10 items-center rounded-full border border-border/70 bg-card px-4 text-sm font-medium transition-colors hover:border-primary/40 hover:bg-secondary hover:text-primary focus-visible:ring-[3px] focus-visible:ring-ring/50 focus-visible:outline-none"
                >
                  {category}
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section
        aria-labelledby="how-it-works-heading"
        className="mx-auto w-full max-w-6xl px-4 py-14 sm:px-6 lg:px-8 lg:py-20"
      >
        <div className="max-w-2xl">
          <p className="text-xs font-semibold uppercase tracking-[0.22em] text-primary">
            How it works
          </p>
          <h2
            id="how-it-works-heading"
            className="mt-2 font-serif text-3xl tracking-tight sm:text-4xl"
          >
            A library that runs on trust
          </h2>
          <p className="mt-3 text-muted-foreground">
            No late fees and no complicated rules. Just readers keeping track of
            the copies they share.
          </p>
        </div>

        <ol className="mt-9 grid gap-5 sm:grid-cols-3">
          {steps.map((step, index) => (
            <li
              key={step.title}
              className="rounded-2xl border border-border/70 bg-card p-6 shadow-sm"
            >
              <div className="flex items-center justify-between">
                <span className="flex size-11 items-center justify-center rounded-full bg-secondary text-primary">
                  <step.icon className="size-5" aria-hidden="true" />
                </span>
                <span
                  className="font-serif text-3xl text-muted-foreground/75"
                  aria-hidden="true"
                >
                  0{index + 1}
                </span>
              </div>
              <h3 className="mt-5 font-serif text-xl">{step.title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                {step.description}
              </p>
            </li>
          ))}
        </ol>
      </section>

      <section className="mx-auto w-full max-w-6xl px-4 pb-16 sm:px-6 lg:px-8 lg:pb-24">
        <div className="overflow-hidden rounded-3xl border border-border/70 bg-primary px-6 py-10 text-primary-foreground sm:px-10 sm:py-12 lg:flex lg:items-center lg:justify-between lg:gap-10">
          <div className="max-w-2xl">
            <p className="flex items-center gap-2 text-sm font-medium text-primary-foreground/75">
              <BookMarkedIcon className="size-4" aria-hidden="true" />
              Share what you have finished
            </p>
            <h2 className="mt-3 font-serif text-3xl leading-tight tracking-tight sm:text-4xl">
              Your books have more chapters to give.
            </h2>
            <p className="mt-3 text-primary-foreground/80">
              Add a title, set how many copies you can lend, and let another
              reader take it home. You can edit or remove it whenever you like.
            </p>
          </div>

          <div className="mt-7 flex flex-col gap-3 sm:flex-row lg:mt-0 lg:shrink-0">
            <Button
              asChild
              size="lg"
              variant="secondary"
              className="h-12 px-6 text-base"
            >
              <Link href="/add-book">Add a book</Link>
            </Button>
            <Button
              asChild
              size="lg"
              variant="outline"
              className="h-12 border-primary-foreground/30 bg-transparent px-6 text-base text-primary-foreground hover:bg-primary-foreground/10 hover:text-primary-foreground"
            >
              <Link href="/books">See what is available</Link>
            </Button>
          </div>
        </div>
      </section>
    </div>
  );
}
