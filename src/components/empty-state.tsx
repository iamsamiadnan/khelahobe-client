export function EmptyState({ message }: { message: string }) {
  return (
    <p className="rounded-lg border border-dashed border-stone-300 p-6 text-sm text-stone-600">
      {message}
    </p>
  );
}
