export function AuthFormSkeleton() {
  return (
    <div className="space-y-5" aria-hidden="true">
      {[0, 1].map((index) => (
        <div key={index} className="space-y-2">
          <div className="h-4 w-16 animate-pulse rounded bg-muted" />
          <div className="h-11 animate-pulse rounded-md bg-muted" />
        </div>
      ))}
      <div className="h-11 animate-pulse rounded-md bg-muted" />
    </div>
  );
}
