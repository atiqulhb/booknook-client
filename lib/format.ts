const dateFormatter = new Intl.DateTimeFormat("en-US", {
  month: "short",
  day: "numeric",
  year: "numeric",
});

const MS_PER_DAY = 86_400_000;

export function formatDate(value: string | Date | null | undefined) {
  if (!value) {
    return "—";
  }

  const date = value instanceof Date ? value : new Date(value);

  if (Number.isNaN(date.getTime())) {
    return "—";
  }

  return dateFormatter.format(date);
}

/** Calendar-day difference, so "tomorrow" is 1 even late at night. */
export function daysUntil(value: string | Date) {
  const target = value instanceof Date ? value : new Date(value);

  if (Number.isNaN(target.getTime())) {
    return null;
  }

  const now = new Date();
  const startOfToday = new Date(
    now.getFullYear(),
    now.getMonth(),
    now.getDate(),
  ).getTime();
  const startOfTarget = new Date(
    target.getFullYear(),
    target.getMonth(),
    target.getDate(),
  ).getTime();

  return Math.round((startOfTarget - startOfToday) / MS_PER_DAY);
}

export function formatDueLabel(dueAt: string | Date) {
  const days = daysUntil(dueAt);

  if (days === null) {
    return "Due date unavailable";
  }

  if (days < 0) {
    return days === -1
      ? "Overdue by 1 day"
      : `Overdue by ${Math.abs(days)} days`;
  }

  if (days === 0) {
    return "Due today";
  }

  if (days === 1) {
    return "Due tomorrow";
  }

  return `Due in ${days} days`;
}

export function pluralize(
  count: number,
  singular: string,
  plural = `${singular}s`,
) {
  return `${count} ${count === 1 ? singular : plural}`;
}

export function copyLabel(available: number, total: number) {
  if (available <= 0) {
    return "All copies are out";
  }

  if (total === 1) {
    return "1 copy available";
  }

  return `${available} of ${total} copies available`;
}
