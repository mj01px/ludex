import type { PageMeta } from '../types/game';

interface PaginationProps {
  meta: PageMeta;
  onPageChange: (page: number) => void;
  isFetching?: boolean;
}

export function Pagination({ meta, onPageChange, isFetching }: PaginationProps) {
  const totalPages = Math.max(1, Math.ceil(meta.total / meta.perPage));

  // Nothing to paginate — hide the control entirely.
  if (totalPages <= 1) return null;

  const arrowClass =
    'flex h-11 w-11 items-center justify-center rounded-full bg-neutral-900 text-white transition hover:bg-[#0068F5] disabled:cursor-not-allowed disabled:bg-neutral-200 disabled:text-neutral-400';

  return (
    <div className="flex items-center justify-center gap-4 pt-4">
      <button
        type="button"
        aria-label="Página anterior"
        disabled={meta.page === 0}
        onClick={() => onPageChange(meta.page - 1)}
        className={arrowClass}
      >
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.2} strokeLinecap="round" strokeLinejoin="round" className="h-5 w-5">
          <path d="m15 18-6-6 6-6" />
        </svg>
      </button>

      <span className="min-w-[7rem] text-center text-sm font-semibold text-neutral-600">
        Página <span className="text-neutral-900">{meta.page + 1}</span> de {totalPages}
        {isFetching && <span className="ml-1 text-neutral-400">·&nbsp;atualizando</span>}
      </span>

      <button
        type="button"
        aria-label="Próxima página"
        disabled={!meta.hasMore}
        onClick={() => onPageChange(meta.page + 1)}
        className={arrowClass}
      >
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.2} strokeLinecap="round" strokeLinejoin="round" className="h-5 w-5">
          <path d="m9 18 6-6-6-6" />
        </svg>
      </button>
    </div>
  );
}
