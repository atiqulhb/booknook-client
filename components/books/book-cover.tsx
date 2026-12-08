"use client";

/* eslint-disable @next/next/no-img-element -- covers can come from any URL a member adds, so the optimizer's host allowlist does not fit. */

import { useState } from "react";
import { BookOpenIcon } from "lucide-react";
import { cn } from "@/lib/utils";

type BookCoverProps = {
  src: string;
  title: string;
  className?: string;
};

export function BookCover({ src, title, className }: BookCoverProps) {
  const [failed, setFailed] = useState(false);

  return (
    <div
      className={cn(
        "relative overflow-hidden bg-secondary",
        className,
      )}
    >
      {failed ? (
        <div
          className="flex h-full w-full flex-col items-center justify-center gap-2 p-4 text-center"
          aria-hidden="true"
        >
          <BookOpenIcon className="size-8 text-muted-foreground/60" />
          <span className="line-clamp-3 font-serif text-sm text-muted-foreground">
            {title}
          </span>
        </div>
      ) : (
        <img
          src={src}
          alt={`Cover of ${title}`}
          loading="lazy"
          decoding="async"
          onError={() => setFailed(true)}
          className="h-full w-full object-contain"
        />
      )}
    </div>
  );
}
