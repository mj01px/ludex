import { EmptyState } from '../components/EmptyState';

export function CartPage() {
  return (
    <div className="flex max-w-3xl flex-col gap-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">Carrinho</h1>
        <p className="mt-1 text-sm text-neutral-500">Os jogos que você separou para comprar na Ludex.</p>
      </div>

      {/* No cart exists in the backend yet — no entity, no endpoint. */}
      <EmptyState message="Seu carrinho está vazio." />
    </div>
  );
}
