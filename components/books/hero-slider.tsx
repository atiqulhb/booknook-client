"use client";

import Image from "next/image";
import Link from "next/link";
import { ArrowRightIcon } from "lucide-react";
import { A11y, Keyboard, Navigation, Pagination } from "swiper/modules";
import { Swiper, SwiperSlide } from "swiper/react";
import "swiper/css";
import "swiper/css/navigation";
import "swiper/css/pagination";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

const slides = [
  {
    eyebrow: "The neighbourhood shelf",
    title: "Borrow a story. Pass it on.",
    copy: "BookNook is a shared library built by its readers. Browse the shelf, borrow a copy for a week, and add the books you are ready to share with someone new.",
    image: "/book stack.webp",
    imageClassName: "object-center",
  },
  {
    eyebrow: "Built by readers",
    title: "A shelf with room for every story.",
    copy: "Every title here was added by a member. Find a new voice, keep the collection growing, and help the next reader discover something they will love.",
    image: "/man reading book.webp",
    imageClassName: "object-[50%_30%]",
  },
  {
    eyebrow: "Read, return, repeat",
    title: "Every return starts a new chapter.",
    copy: "Borrowing is free and simple. Take one copy for a week, return it when you are done, and let the next reader pick up where you left off.",
    image: "/book stack.webp",
    imageClassName: "object-[70%_60%]",
  },
] as const;

const promises = ["Free to join", "One copy per reader", "Return anytime"];

export function HeroSlider() {
  return (
    <section
      aria-labelledby="hero-heading"
      className="mx-auto w-full max-w-6xl px-4 pt-6 sm:px-6 lg:px-8"
    >
      <h1 id="hero-heading" className="sr-only">
        BookNook — a shared library for readers
      </h1>

      <Swiper
        modules={[Navigation, Pagination, A11y, Keyboard]}
        navigation
        pagination={{ clickable: true }}
        keyboard={{ enabled: true }}
        loop
        speed={450}
        a11y={{
          prevSlideMessage: "Previous highlight",
          nextSlideMessage: "Next highlight",
          paginationBulletMessage: "Go to highlight {{index}}",
        }}
        className="hero-swiper overflow-hidden rounded-3xl border border-border/70 shadow-sm"
      >
        {slides.map((slide, index) => (
          <SwiperSlide key={slide.title}>
            <div className="relative min-h-[500px] sm:min-h-[540px] lg:min-h-[580px]">
              <Image
                src={slide.image}
                alt=""
                fill
                loading="eager"
                fetchPriority={index === 0 ? "high" : "auto"}
                sizes="(min-width: 1024px) 1152px, 100vw"
                className={cn("object-cover", slide.imageClassName)}
              />
              <div
                className="absolute inset-0 bg-linear-to-r from-black/85 via-black/60 to-black/20"
                aria-hidden="true"
              />
              <div
                className="absolute inset-0 bg-linear-to-t from-black/55 via-transparent to-transparent"
                aria-hidden="true"
              />

              <div className="relative flex min-h-[500px] max-w-2xl flex-col justify-center px-6 py-12 sm:min-h-[540px] sm:px-10 lg:min-h-[580px] lg:px-14">
                <p className="text-xs font-semibold uppercase tracking-[0.22em] text-accent">
                  {slide.eyebrow}
                </p>
                <h2 className="mt-3 font-serif text-4xl leading-[1.08] tracking-tight text-balance text-white sm:text-5xl lg:text-6xl">
                  {slide.title}
                </h2>
                <p className="mt-4 max-w-xl text-base leading-relaxed text-white/80 sm:text-lg">
                  {slide.copy}
                </p>

                <div className="mt-8 flex flex-col gap-3 sm:flex-row">
                  <Button asChild size="lg" className="h-12 px-6 text-base">
                    <Link href="/books">
                      Browse books
                      <ArrowRightIcon className="size-4" aria-hidden="true" />
                    </Link>
                  </Button>
                  <Button
                    asChild
                    size="lg"
                    className="h-12 border border-white/25 bg-white px-6 text-base text-primary shadow-sm hover:bg-white/90"
                  >
                    <Link href="/add-book">Add a book</Link>
                  </Button>
                </div>
              </div>
            </div>
          </SwiperSlide>
        ))}
      </Swiper>

      <ul className="mt-5 flex flex-wrap gap-x-6 gap-y-2 text-sm text-muted-foreground">
        {promises.map((promise) => (
          <li key={promise} className="flex items-center gap-2">
            <span
              className="size-1.5 rounded-full bg-primary"
              aria-hidden="true"
            />
            {promise}
          </li>
        ))}
      </ul>
    </section>
  );
}
