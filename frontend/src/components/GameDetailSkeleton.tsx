/** Mirrors the detail page: small cover, title block, buy box, store table. */
export function GameDetailSkeleton() {
  return (
    <div className="flex animate-pulse flex-col">
      <div className="mb-7 h-4 w-56 rounded bg-neutral-100" />

      <div className="flex flex-col gap-8 lg:flex-row">
        <div className="aspect-[2/3] w-44 shrink-0 rounded-2xl bg-neutral-100" />

        <div className="flex-1 space-y-4">
          <div className="h-6 w-52 rounded-full bg-neutral-100" />
          <div className="h-11 w-3/4 rounded bg-neutral-100" />
          <div className="h-4 w-1/2 rounded bg-neutral-100" />
          <div className="h-14 w-2/3 rounded bg-neutral-100" />
        </div>

        <div className="h-56 w-full shrink-0 rounded-3xl bg-neutral-100 lg:w-[300px]" />
      </div>

      <div className="mt-14 h-6 w-44 rounded bg-neutral-100" />
      <div className="mt-5 h-80 rounded-3xl bg-neutral-100" />
    </div>
  );
}
