export const BOOK_CATEGORIES = [
  "Fiction",
  "Science",
  "History",
  "Kids",
  "Others",
] as const;

export type BookCategory = (typeof BOOK_CATEGORIES)[number];

export type BookOwner = {
  userId: string;
  name: string;
  email: string;
};

export type Book = {
  _id: string;
  title: string;
  author: string;
  category: BookCategory;
  imageUrl: string;
  description: string;
  totalCopies: number;
  availableCopies: number;
  addedBy: BookOwner;
  createdAt: string;
  updatedAt: string;
};

export type CreateBookInput = {
  title: string;
  author: string;
  category: BookCategory;
  imageUrl: string;
  description: string;
  totalCopies: number;
};

export type UpdateBookInput = Partial<CreateBookInput>;

export type BorrowStatus = "active" | "returned";

export type Borrow = {
  _id: string;
  bookId: string;
  bookTitleSnapshot?: string;
  bookImageSnapshot?: string;
  userId: string;
  userNameSnapshot?: string;
  userEmailSnapshot?: string;
  borrowedAt: string;
  dueAt: string;
  returnedAt: string | null;
  status: BorrowStatus;
};

export type BorrowWithBook = Borrow & {
  book: Book | null;
};

export type BorrowResult = {
  borrow: Borrow;
  book: Book;
};

export type ReturnBorrowResult = {
  borrow: Borrow;
  book: Book | null;
};
