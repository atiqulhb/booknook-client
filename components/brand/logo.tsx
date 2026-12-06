import type { SVGProps } from "react";
import { cn } from "@/lib/utils";

export function BookNookMark({ className, ...props }: SVGProps<SVGSVGElement>) {
  return (
    <svg
      viewBox="0 0 64 52"
      fill="none"
      aria-hidden="true"
      className={cn("h-8 w-auto", className)}
      {...props}
    >
      <path
        d="M8.5 14.5C6.8 14.5 5.5 15.8 5.5 17.5V36.2C5.5 37.6 6.5 38.8 7.9 39.1C11.8 39.9 15.6 41.2 19.2 42.9C16.2 40.8 13.4 39.2 11 38.2V14.5H8.5Z"
        fill="currentColor"
      />
      <path
        d="M14.5 8.5C12.8 8.3 11.5 9.6 11.5 11.3V34.8C11.5 36.1 12.4 37.3 13.7 37.7C19.6 39.4 25.1 42.3 29.5 46.2C29.9 46.6 30.5 46.3 30.5 45.7V20.5C30.5 19.4 30 18.4 29.1 17.7C24.8 14.2 19.9 9.2 14.5 8.5Z"
        fill="currentColor"
      />
      <path
        d="M49.5 8.5C51.2 8.3 52.5 9.6 52.5 11.3V34.8C52.5 36.1 51.6 37.3 50.3 37.7C44.4 39.4 38.9 42.3 34.5 46.2C34.1 46.6 33.5 46.3 33.5 45.7V20.5C33.5 19.4 34 18.4 34.9 17.7C39.2 14.2 44.1 9.2 49.5 8.5Z"
        fill="currentColor"
      />
      <path
        d="M55.5 14.5C57.2 14.5 58.5 15.8 58.5 17.5V36.2C58.5 37.6 57.5 38.8 56.1 39.1C52.2 39.9 48.4 41.2 44.8 42.9C47.8 40.8 50.6 39.2 53 38.2V14.5H55.5Z"
        fill="currentColor"
      />
    </svg>
  );
}
