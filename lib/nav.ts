export type NavItem = {
  href: string;
  label: string;
  private?: boolean;
};

export const publicNavItems: NavItem[] = [
  { href: "/", label: "Home" },
  { href: "/books", label: "All Books" },
];

export const privateNavItems: NavItem[] = [
  { href: "/add-book", label: "Add a Book", private: true },
  { href: "/my-books", label: "My Books", private: true },
  { href: "/my-borrows", label: "My Borrows", private: true },
];

export function isActivePath(pathname: string, href: string) {
  if (href === "/") {
    return pathname === "/";
  }

  return pathname === href || pathname.startsWith(`${href}/`);
}
