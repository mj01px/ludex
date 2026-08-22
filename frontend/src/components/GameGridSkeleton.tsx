function GameCardSkeleton() {
  return <div className="aspect-[2/3] w-full animate-pulse rounded-2xl bg-neutral-200" />;
}

export function GameGridSkeleton({ count = 15 }: { count?: number }) {
  return (
    <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5">
      {Array.from({ length: count }, (_, index) => (
        <GameCardSkeleton key={index} />
      ))}
    </div>
  );
}
