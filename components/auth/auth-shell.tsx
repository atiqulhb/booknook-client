import Image from "next/image";
import Link from "next/link";
import type { ReactNode } from "react";
import { BookNookMark } from "@/components/brand/logo";
import { siteConfig } from "@/lib/site";

type AuthShellProps = {
  title: string;
  description: string;
  children: ReactNode;
};

export function AuthShell({ title, description, children }: AuthShellProps) {
  return (
    <div className="mx-auto grid w-full max-w-6xl gap-10 px-4 py-10 sm:px-6 lg:grid-cols-[1.02fr_1fr] lg:items-center lg:gap-16 lg:py-16">
      <div className="order-2 hidden lg:order-1 lg:block">
        <div className="relative aspect-[4/5] max-h-[38rem] overflow-hidden rounded-3xl border border-border/70 bg-secondary">
          <Image
            src="/man reading book.webp"
            alt=""
            fill
            loading="eager"
            fetchPriority="high"
            sizes="(min-width: 1024px) 520px, 0px"
            className="object-cover"
          />
          <div className="absolute inset-x-0 bottom-0 bg-linear-to-t from-black/75 via-black/30 to-transparent p-8 pt-28 text-white">
            <p className="font-serif text-2xl leading-snug">
              Find a quiet corner. Stay for a chapter.
            </p>
            <p className="mt-2 text-sm text-white/75">
              Every shelf at {siteConfig.name} starts with a reader.
            </p>
          </div>
        </div>
      </div>

      <div className="order-1 mx-auto w-full max-w-md lg:order-2">
        <Link
          href="/"
          className="inline-flex items-center gap-2.5 rounded-md text-foreground"
          aria-label={`${siteConfig.name} home`}
        >
          <BookNookMark className="h-8 w-auto text-primary" />
          <span className="font-serif text-2xl tracking-tight">
            {siteConfig.name}
          </span>
        </Link>

        <h1 className="mt-8 text-3xl sm:text-4xl">{title}</h1>
        <p className="mt-3 text-muted-foreground">{description}</p>

        <div className="mt-8 rounded-2xl border border-border/70 bg-card p-6 shadow-sm sm:p-8">
          {children}
        </div>

        <p className="mt-6 text-center text-sm text-muted-foreground">
          {siteConfig.tagline}
        </p>
      </div>
    </div>
  );
}
