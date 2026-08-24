import { useState } from 'react';
import { useAuth } from '../hooks/useAuth';
import { useRemoveLudexPriceMutation, useSetLudexPriceMutation } from '../hooks/useGames';

interface LudexPriceControlProps {
  slug: string;
  /** Current Ludex price, or null when none is set. */
  price: number | null;
}

const MAX_CENTS = 99_999_999; // R$ 999.999,99

/** Cents as pt-BR currency digits: 18000 -> "180,00", 100000 -> "1.000,00". */
function formatCents(cents: number): string {
  return (cents / 100).toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}

function toCents(price: number | null): number | null {
  return price == null ? null : Math.round(price * 100);
}

/**
 * Inline price cell for the pricing table. Typing is digits-only and fills from
 * the right like a register, so the field can never hold a half-formatted
 * amount — the display is always "0,00" or "1.000,00". Save only appears once
 * the value actually changed; remove only while a price exists.
 */
export function LudexPriceControl({ slug, price }: LudexPriceControlProps) {
  const { user } = useAuth();
  const savedCents = toCents(price);
  const [cents, setCents] = useState<number | null>(savedCents);
  const setMutation = useSetLudexPriceMutation(slug);
  const removeMutation = useRemoveLudexPriceMutation(slug);

  if (!user?.permissions.includes('games.price.manage')) {
    return null;
  }

  const isDirty = cents !== savedCents;
  const isValid = cents !== null && cents > 0;
  const isBusy = setMutation.isPending || removeMutation.isPending;
  const failed = setMutation.isError || removeMutation.isError;
  const hasValue = cents !== null;

  const handleChange = (raw: string) => {
    const digits = raw.replace(/\D/g, '');
    if (digits === '') {
      setCents(null);
      return;
    }
    setCents(Math.min(Number(digits), MAX_CENTS));
  };

  return (
    <div className="flex flex-col gap-1.5">
      <div className="flex items-center gap-2">
        <div
          className={`flex w-[96px] shrink-0 items-center gap-1 rounded-lg px-2.5 py-1.5 transition ${
            hasValue
              ? 'border border-neutral-300 bg-white focus-within:border-[#0068F5] focus-within:ring-[3px] focus-within:ring-[#0068F5]/15'
              : 'border border-dashed border-neutral-300 bg-neutral-50 focus-within:border-[#0068F5] focus-within:bg-white focus-within:ring-[3px] focus-within:ring-[#0068F5]/15'
          }`}
        >
          <span className="text-xs font-semibold text-neutral-400">R$</span>
          <input
            type="text"
            inputMode="numeric"
            value={hasValue ? formatCents(cents) : ''}
            onChange={(event) => handleChange(event.target.value)}
            placeholder="0,00"
            aria-label="Preço Ludex"
            className="w-full min-w-0 bg-transparent text-right text-[13px] font-bold text-neutral-900 tabular-nums placeholder:font-medium placeholder:text-neutral-300 focus:outline-none"
          />
        </div>

        {isDirty && (
          <button
            type="button"
            disabled={!isValid || isBusy}
            onClick={() => cents !== null && setMutation.mutate(cents / 100)}
            className="h-[30px] shrink-0 rounded-lg bg-neutral-900 px-3 text-[11.5px] font-bold text-white transition hover:bg-neutral-800 disabled:opacity-40"
          >
            {setMutation.isPending ? 'Salvando' : 'Salvar'}
          </button>
        )}

        {savedCents !== null && !isDirty && (
          <button
            type="button"
            disabled={isBusy}
            aria-label="Remover preço Ludex"
            title="Remover preço Ludex"
            onClick={() => {
              setCents(null);
              removeMutation.mutate();
            }}
            className="flex h-[30px] w-[30px] shrink-0 items-center justify-center rounded-lg bg-neutral-100 text-neutral-500 transition hover:bg-neutral-200 hover:text-neutral-700 disabled:opacity-40"
          >
            <svg
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth={2}
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
              className="h-3.5 w-3.5"
            >
              <path d="M3 6h18M8 6V4h8v2M19 6l-1 14H6L5 6" />
            </svg>
          </button>
        )}
      </div>

      {failed && <span className="text-[11.5px] font-semibold text-red-600">Falha ao salvar. Tenta de novo.</span>}
    </div>
  );
}
