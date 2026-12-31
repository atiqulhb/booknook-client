"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState, type ChangeEvent } from "react";
import { useForm } from "react-hook-form";
import {
  BookPlusIcon,
  ImagePlusIcon,
  Loader2Icon,
  SaveIcon,
  Trash2Icon,
  UploadCloudIcon,
} from "lucide-react";
import { toast } from "sonner";
import { BookCover } from "@/components/books/book-cover";
import { Button } from "@/components/ui/button";
import {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { getAccessToken } from "@/lib/api/auth-token";
import { createBook, updateBook } from "@/lib/api/books";
import { getErrorMessage, isApiError } from "@/lib/api/errors";
import { BOOK_CATEGORIES, type Book } from "@/lib/api/types";
import { MAX_COVER_BYTES, uploadCover } from "@/lib/api/uploads";
import {
  bookFormSchema,
  type BookFormValues,
} from "@/lib/validations/book";

type BookFormProps = {
  /** When provided the form edits this book instead of creating a new one. */
  book?: Book;
  /** Signed-in member shown as read-only owner fields on the form. */
  currentUser?: {
    name: string;
    email: string;
  };
};

function toFormValues(book?: Book): BookFormValues {
  return {
    title: book?.title ?? "",
    author: book?.author ?? "",
    // Empty until the reader picks a category, so the select shows its hint.
    category: book?.category ?? ("" as BookFormValues["category"]),
    totalCopies: book ? String(book.totalCopies) : "1",
    imageUrl: book?.imageUrl ?? "",
    description: book?.description ?? "",
  };
}

export function BookForm({ book, currentUser }: BookFormProps) {
  const router = useRouter();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [uploading, setUploading] = useState(false);
  const [pending, setPending] = useState(false);
  // Object URL shown while a freshly picked file is uploading.
  const [localPreview, setLocalPreview] = useState<string | null>(null);
  const editing = Boolean(book);

  const form = useForm<BookFormValues>({
    resolver: zodResolver(bookFormSchema),
    defaultValues: toFormValues(book),
  });

  const busy = uploading || pending;
  const onLoan = book ? book.totalCopies - book.availableCopies : 0;

  // Release the temporary preview once it is replaced or the form unmounts.
  useEffect(() => {
    if (!localPreview) {
      return;
    }

    return () => URL.revokeObjectURL(localPreview);
  }, [localPreview]);

  async function handleFileChange(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    // Reset so picking the same file twice still fires a change event.
    event.target.value = "";

    if (!file) {
      return;
    }

    if (!file.type.startsWith("image/")) {
      toast.error("Choose an image file to use as the cover.");
      return;
    }

    if (file.size > MAX_COVER_BYTES) {
      toast.error("Keep the cover image under 4 MB.");
      return;
    }

    const objectUrl = URL.createObjectURL(file);
    setLocalPreview(objectUrl);
    setUploading(true);

    try {
      const { url } = await uploadCover(file);

      form.setValue("imageUrl", url, {
        shouldDirty: true,
        shouldValidate: true,
      });
      setLocalPreview(null);
      toast.success("Cover uploaded", {
        description: "The image is ready for your book entry.",
      });
    } catch (error) {
      setLocalPreview(null);
      toast.error(
        getErrorMessage(error, "Could not upload the cover. Please try again."),
      );
    } finally {
      setUploading(false);
    }
  }

  function clearCover() {
    setLocalPreview(null);
    form.setValue("imageUrl", "", {
      shouldDirty: true,
      shouldValidate: true,
    });
  }

  async function onSubmit(values: BookFormValues) {
    if (busy) {
      return;
    }

    setPending(true);

    const input = {
      title: values.title.trim(),
      author: values.author.trim(),
      category: values.category,
      totalCopies: Number(values.totalCopies),
      imageUrl: values.imageUrl.trim(),
      description: values.description.trim(),
    };

    try {
      const token = await getAccessToken();
      const saved = book
        ? await updateBook(book._id, input, token)
        : await createBook(input, token);

      if (book) {
        toast.success(`Saved changes to “${saved.title}”`, {
          description: "The shelf now shows the latest details.",
        });
      } else {
        toast.success(`“${saved.title}” is on the shelf`, {
          description: "Other readers can borrow it now.",
        });
      }

      router.push(`/books/${saved._id}`);
    } catch (error) {
      if (isApiError(error) && error.status === 401) {
        toast.error("Your session expired. Please log in again.");
        router.refresh();
        return;
      }

      toast.error(
        getErrorMessage(
          error,
          editing
            ? "Could not save this book. Please try again."
            : "Could not add this book. Please try again.",
        ),
      );
    } finally {
      setPending(false);
    }
  }

  return (
    <Form {...form}>
      <form
        onSubmit={form.handleSubmit(onSubmit)}
        className="rounded-xl border border-border/70 bg-card p-5 shadow-sm sm:p-6 lg:p-8"
        noValidate
      >
        <div className="max-w-xl">
          <h2 className="font-serif text-2xl">Book details</h2>
          <p className="mt-1 text-sm text-muted-foreground">
            Fields marked with an asterisk are required.
          </p>
        </div>

        <div className="mt-7 grid gap-6 sm:grid-cols-2">
          <FormField
            control={form.control}
            name="title"
            render={({ field }) => (
              <FormItem className="sm:col-span-2">
                <FormLabel>Title *</FormLabel>
                <FormControl>
                  <Input
                    placeholder="The Left Hand of Darkness"
                    className="h-11"
                    autoComplete="off"
                    {...field}
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          <FormField
            control={form.control}
            name="author"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Author *</FormLabel>
                <FormControl>
                  <Input
                    placeholder="Ursula K. Le Guin"
                    className="h-11"
                    autoComplete="off"
                    {...field}
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          <FormField
            control={form.control}
            name="category"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Category *</FormLabel>
                <Select value={field.value} onValueChange={field.onChange}>
                  <FormControl>
                    <SelectTrigger
                      className="h-11 w-full"
                      onBlur={field.onBlur}
                    >
                      <SelectValue placeholder="Choose a category" />
                    </SelectTrigger>
                  </FormControl>
                  <SelectContent>
                    {BOOK_CATEGORIES.map((category) => (
                      <SelectItem key={category} value={category}>
                        {category}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <FormMessage />
              </FormItem>
            )}
          />

          <FormField
            control={form.control}
            name="totalCopies"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Copies you can lend *</FormLabel>
                <FormControl>
                  <Input
                    type="number"
                    min={1}
                    max={99}
                    inputMode="numeric"
                    className="h-11"
                    {...field}
                  />
                </FormControl>
                <FormDescription>
                  {onLoan > 0
                    ? `${onLoan} ${onLoan === 1 ? "copy is" : "copies are"} on loan right now, so keep the total at ${onLoan} or more. Between 1 and 99 overall.`
                    : "Between 1 and 99. Each active loan takes one copy off the shelf."}
                </FormDescription>
                <FormMessage />
              </FormItem>
            )}
          />

          <div className="sm:col-span-2">
            <FormField
              control={form.control}
              name="imageUrl"
              render={({ field }) => {
                const previewSrc = localPreview ?? field.value.trim();

                return (
                  <FormItem>
                    <FormLabel>Cover image *</FormLabel>
                    <div className="grid gap-5 sm:grid-cols-[150px_minmax(0,1fr)]">
                      <div className="relative aspect-[2/3] w-full max-w-[150px] overflow-hidden rounded-lg border border-border/70 bg-secondary">
                        {previewSrc ? (
                          <BookCover
                            src={previewSrc}
                            title="Book cover preview"
                            className="h-full w-full"
                          />
                        ) : (
                          <div className="flex h-full w-full flex-col items-center justify-center gap-2 p-3 text-center text-muted-foreground">
                            <ImagePlusIcon
                              className="size-7 opacity-60"
                              aria-hidden="true"
                            />
                            <span className="text-xs">No cover yet</span>
                          </div>
                        )}
                        {uploading ? (
                          <div className="absolute inset-0 flex items-center justify-center bg-background/75">
                            <Loader2Icon
                              className="size-6 animate-spin text-primary"
                              aria-label="Uploading cover"
                            />
                          </div>
                        ) : null}
                      </div>

                      <div className="space-y-3">
                        <div className="flex flex-wrap gap-2">
                          <Button
                            type="button"
                            variant="outline"
                            className="h-10"
                            onClick={() => fileInputRef.current?.click()}
                            disabled={busy}
                          >
                            <UploadCloudIcon
                              className="size-4"
                              aria-hidden="true"
                            />
                            {uploading
                              ? "Uploading…"
                              : previewSrc
                                ? "Replace cover"
                                : "Upload cover"}
                          </Button>

                          {previewSrc && !uploading ? (
                            <Button
                              type="button"
                              variant="ghost"
                              className="h-10"
                              onClick={clearCover}
                              disabled={busy}
                            >
                              <Trash2Icon
                                className="size-4"
                                aria-hidden="true"
                              />
                              Remove
                            </Button>
                          ) : null}
                        </div>

                        <input
                          ref={fileInputRef}
                          type="file"
                          accept="image/jpeg,image/png,image/webp,image/gif"
                          className="sr-only"
                          tabIndex={-1}
                          aria-label="Choose a cover image to upload"
                          onChange={(event) => void handleFileChange(event)}
                        />

                        <FormControl>
                          <Input
                            type="url"
                            placeholder="https://example.com/cover.jpg"
                            className="h-11"
                            {...field}
                          />
                        </FormControl>
                        <FormDescription>
                          Upload a JPG, PNG, WebP, or GIF up to 4 MB, or paste a
                          direct image URL.
                        </FormDescription>
                        <FormMessage />
                      </div>
                    </div>
                  </FormItem>
                );
              }}
            />
          </div>

          <FormField
            control={form.control}
            name="description"
            render={({ field }) => (
              <FormItem className="sm:col-span-2">
                <div className="flex items-baseline justify-between gap-3">
                  <FormLabel>Description *</FormLabel>
                  <span
                    className="text-xs tabular-nums text-muted-foreground"
                    aria-hidden="true"
                  >
                    {field.value.trim().length}/1200
                  </span>
                </div>
                <FormControl>
                  <Textarea
                    placeholder="What is this book about, and what should the next reader know about this copy?"
                    className="min-h-32"
                    maxLength={1200}
                    {...field}
                  />
                </FormControl>
                <FormDescription>
                  At least 10 characters. A few honest lines are more useful
                  than a plot summary.
                </FormDescription>
                <FormMessage />
              </FormItem>
            )}
          />
        </div>

        {currentUser ? (
          <div className="mt-6 grid gap-6 border-t border-border/70 pt-6 sm:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="book-owner-name">User Name</Label>
              <Input
                id="book-owner-name"
                value={currentUser.name}
                readOnly
                aria-readonly="true"
                className="h-11 cursor-default bg-muted/50 focus-visible:border-input focus-visible:ring-0"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="book-owner-email">User Email</Label>
              <Input
                id="book-owner-email"
                value={currentUser.email}
                readOnly
                aria-readonly="true"
                className="h-11 cursor-default bg-muted/50 focus-visible:border-input focus-visible:ring-0"
              />
            </div>
            <p className="text-sm text-muted-foreground sm:col-span-2">
              Read-only. This is the signed-in member other readers will see as
              the contributor of this book.
            </p>
          </div>
        ) : null}

        <div className="mt-8 flex flex-col-reverse gap-3 border-t border-border/70 pt-6 sm:flex-row sm:items-center sm:justify-between">
          <Button asChild variant="ghost" className="h-11 justify-center">
            <Link href={book ? `/books/${book._id}` : "/books"}>Cancel</Link>
          </Button>

          <Button type="submit" size="lg" className="h-11" disabled={busy}>
            {pending ? (
              <Loader2Icon className="size-4 animate-spin" aria-hidden="true" />
            ) : editing ? (
              <SaveIcon className="size-4" aria-hidden="true" />
            ) : (
              <BookPlusIcon className="size-4" aria-hidden="true" />
            )}
            {pending
              ? editing
                ? "Saving changes…"
                : "Adding book…"
              : editing
                ? "Save changes"
                : "Add Book"}
          </Button>
        </div>
      </form>
    </Form>
  );
}
