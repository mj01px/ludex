import { useState } from 'react';
import { useAuth } from '../hooks/useAuth';
import { useRemoveLudexPriceMutation, useSetLudexPriceMutation } from '../hooks/useGames';
import type { StoreListing } from '../types/game';

export function LudexPriceControl({ slug, listing }: { slug: string; listing?: StoreListing }) {
  const { user } = useAuth();
  const [priceInput, setPriceInput] = useState(listing?.price != null ? String(listing.price) : '');
  const setMutation = useSetLudexPriceMutation(slug);
  const removeMutation = useRemoveLudexPriceMutation(slug);

  if (!user?.permissions.includes('games.price.manage')) {
    return null;
  }

  const parsedPrice = Number(priceInput.replace(',', '.'));
  const canSave = priceInput.trim().length > 0 && !Number.isNaN(parsedPrice) && parsedPrice > 0;

  return (
    <div className="mt-3 flex flex-wrap items-center gap-2 rounded-xl bg-[#008DF5]/5 p-3 ring-1 ring-dashed ring-[#008DF5]/30">
      <span className="text-xs text-neutral-500">Preço Ludex (interno, sem venda real):</span>
      <input
        type="text"
        inputMode="decimal"
        value={priceInput}
        onChange={(event) => setPriceInput(event.target.value)}
        placeholder="0,00"
        className="w-24 rounded-lg border border-neutral-300 bg-white px-2 py-1 text-sm text-neutral-900 focus:border-[#0068F5] focus:outline-none"
      />
      <button
        type="button"
        disabled={!canSave || setMutation.isPending}
        onClick={() => setMutation.mutate(parsedPrice)}
        className="rounded-full bg-[#008DF5]/15 px-3 py-1 text-xs font-medium text-[#0068F5] hover:bg-[#008DF5]/25 disabled:opacity-50"
      >
        {setMutation.isPending ? 'Salvando...' : 'Salvar'}
      </button>
      {listing && (
        <button
          type="button"
          disabled={removeMutation.isPending}
          onClick={() => {
            setPriceInput('');
            removeMutation.mutate();
          }}
          className="rounded-full bg-neutral-100 px-3 py-1 text-xs text-neutral-700 hover:bg-neutral-200 disabled:opacity-50"
        >
          {removeMutation.isPending ? 'Removendo...' : 'Remover'}
        </button>
      )}
      {(setMutation.isError || removeMutation.isError) && (
        <span className="text-xs text-red-600">Falha ao salvar. Tenta de novo.</span>
      )}
    </div>
  );
}
