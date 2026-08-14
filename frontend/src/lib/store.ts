import type { Store } from '../types/game';

interface StoreMeta {
  label: string;
  badgeClass: string;
}

export const STORE_META: Record<Store, StoreMeta> = {
  STEAM: { label: 'Steam', badgeClass: 'bg-sky-100 text-sky-700' },
  EPIC: { label: 'Epic Games', badgeClass: 'bg-neutral-200 text-neutral-700' },
  NUUVEM: { label: 'Nuuvem', badgeClass: 'bg-amber-100 text-amber-700' },
  GOG: { label: 'GOG', badgeClass: 'bg-purple-100 text-purple-700' },
  LUDEX: { label: 'Ludex', badgeClass: 'bg-[#008DF5]/15 text-[#0068F5]' },
};
