export function EmptyState({ message }: { message: string }) {
  return (
    <div className="rounded-xl border border-neutral-200 bg-neutral-50 p-8 text-center text-sm text-neutral-500">
      {message}
    </div>
  );
}
