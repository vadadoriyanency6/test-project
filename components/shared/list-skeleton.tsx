export function ListSkeleton() {
  return (
    <div role="status" aria-label="Loading" className="space-y-3">
      {[1, 2, 3].map((i) => (
        <div key={i} className="h-20 animate-pulse rounded-lg bg-neutral-200" />
      ))}
    </div>
  );
}
