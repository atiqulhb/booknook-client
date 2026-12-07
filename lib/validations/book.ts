import { z } from "zod";
import { BOOK_CATEGORIES } from "@/lib/api/types";

/**
 * Mirrors the Express validation rules. Copies are kept as a string so the
 * number input can be cleared while typing, then converted on submit.
 */
export const bookFormSchema = z.object({
  title: z
    .string()
    .trim()
    .min(1, "Enter the book title.")
    .max(160, "Keep the title under 160 characters."),
  author: z
    .string()
    .trim()
    .min(1, "Enter the author's name.")
    .max(120, "Keep the author's name under 120 characters."),
  category: z.enum(BOOK_CATEGORIES, "Choose a category."),
  totalCopies: z
    .string()
    .trim()
    .min(1, "Enter how many copies you have.")
    .refine((value) => /^\d+$/.test(value), "Use a whole number.")
    .refine(
      (value) => Number(value) >= 1 && Number(value) <= 99,
      "Choose between 1 and 99 copies.",
    ),
  imageUrl: z
    .url("Upload a cover or paste a valid image URL.")
    .max(2048, "That image URL is too long."),
  description: z
    .string()
    .trim()
    .min(10, "Write at least 10 characters.")
    .max(1200, "Keep the description under 1,200 characters."),
});

export type BookFormValues = z.infer<typeof bookFormSchema>;
