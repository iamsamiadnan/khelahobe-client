export function Skeleton({ rows = 3 }: { rows?: number }) {
  return (
    <div role="status" className="animate-pulse space-y-3">
      <span className="sr-only">Loading</span>
      {Array.from({ length: rows }, (_, row) => (
        <div key={row} className="h-16 rounded-lg bg-stone-200" />
      ))}
    </div>
  );
}
