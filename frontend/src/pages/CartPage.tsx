import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ApiError } from '../lib/api';
import { formatPrice } from '../lib/format';
import { ErrorState } from '../components/ErrorState';
import {
  useCartQuery,
  useClearCartMutation,
  usePlaceOrderMutation,
  useToggleCartMutation,
} from '../hooks/useCart';
import type { Order } from '../types/shop';

function CartIcon({ className }: { className: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.5}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className={className}
    >
      <circle cx="8" cy="21" r="1" />
      <circle cx="19" cy="21" r="1" />
      <path d="M2 2h2l2.7 12.4a2 2 0 0 0 2 1.6h9.7a2 2 0 0 0 2-1.6L22 7H5.1" />
    </svg>
  );
}

/** Shown in place of the cart right after checkout. */
function OrderPlaced({ order, onKeepShopping }: { order: Order; onKeepShopping: () => void }) {
  return (
    <div className="flex flex-col items-center gap-5 rounded-3xl border border-neutral-200 px-6 py-14 text-center shadow-[0_10px_30px_rgba(0,0,0,.05)]">
      <div className="flex h-14 w-14 items-center justify-center rounded-full bg-green-50 text-green-700">
        <svg
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth={2.6}
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
          className="h-7 w-7"
        >
          <path d="M20 6 9 17l-5-5" />
        </svg>
      </div>

      <div>
        <p className="text-xl font-extrabold tracking-[-0.5px] text-neutral-900">Compra concluída</p>
        <p className="mt-1.5 text-sm text-neutral-500">
          {order.items.length} {order.items.length === 1 ? 'jogo' : 'jogos'} por{' '}
          <span className="font-bold text-neutral-900">{formatPrice(order.total, order.currency)}</span>.
        </p>
        <p className="mt-1 font-mono text-[11px] text-neutral-400">{order.id}</p>
      </div>

      <div className="flex flex-wrap items-center justify-center gap-2.5">
        <Link
          to="/perfil"
          className="rounded-full bg-neutral-900 px-6 py-3 text-[13px] font-bold text-white transition hover:bg-neutral-800"
        >
          Ver minhas compras
        </Link>
        <button
          type="button"
          onClick={onKeepShopping}
          className="rounded-full border border-neutral-200 px-6 py-3 text-[13px] font-bold text-neutral-600 transition hover:border-neutral-300 hover:text-neutral-900"
        >
          Continuar no catálogo
        </button>
      </div>
    </div>
  );
}

export function CartPage() {
  const { data, isLoading, isError, error, refetch } = useCartQuery();
  const toggleMutation = useToggleCartMutation();
  const clearMutation = useClearCartMutation();
  const placeOrderMutation = usePlaceOrderMutation();
  const [placedOrder, setPlacedOrder] = useState<Order | null>(null);

  const cart = data?.data;
  const items = cart?.items ?? [];
  // A game can lose its Ludex price while sitting in the cart; checkout would
  // fail on it, so it blocks the button until the user takes it out.
  const unpriced = items.filter((item) => item.price === null);
  const canCheckout = items.length > 0 && unpriced.length === 0;

  return (
    <div className="mx-auto flex max-w-3xl flex-col">
      <div>
        <h1 className="text-[34px] leading-[1.05] font-extrabold tracking-[-1.2px] text-neutral-900">Carrinho</h1>
        <p className="mt-2.5 text-[14.5px] leading-relaxed text-neutral-500">
          Os jogos que você separou para comprar na Ludex.
        </p>
      </div>

      {placedOrder ? (
        <div className="mt-8">
          <OrderPlaced order={placedOrder} onKeepShopping={() => setPlacedOrder(null)} />
        </div>
      ) : isLoading ? (
        <p className="mt-8 text-sm text-neutral-500">Carregando...</p>
      ) : isError ? (
        <div className="mt-8">
          <ErrorState
            message={error instanceof ApiError ? error.message : 'Não foi possível carregar seu carrinho.'}
            onRetry={() => refetch()}
          />
        </div>
      ) : items.length === 0 ? (
        <div className="mt-8 flex flex-col items-center gap-4 rounded-3xl border border-neutral-200 bg-neutral-50 px-6 py-16 text-center">
          <CartIcon className="h-10 w-10 text-neutral-300" />
          <div>
            <p className="text-base font-bold text-neutral-900">Seu carrinho está vazio.</p>
            <p className="mt-1 text-sm text-neutral-500">
              Só dá pra comprar jogos que têm preço da Ludex no comparador.
            </p>
          </div>
          <Link
            to="/catalog"
            className="mt-1 rounded-full bg-neutral-900 px-6 py-3 text-[13px] font-bold text-white transition hover:bg-neutral-800"
          >
            Explorar o catálogo
          </Link>
        </div>
      ) : (
        <>
          <div className="mt-7 overflow-hidden rounded-3xl border border-neutral-200">
            {items.map((item, index) => (
              <div
                key={item.gameId}
                className={`flex items-center gap-4 px-5 py-4 ${index > 0 ? 'border-t border-neutral-100' : ''}`}
              >
                <Link to={`/jogos/${item.slug}`} className="shrink-0">
                  <div className="h-[76px] w-[52px] overflow-hidden rounded-lg bg-neutral-100">
                    {item.coverUrl && <img src={item.coverUrl} alt="" className="h-full w-full object-cover" />}
                  </div>
                </Link>

                <div className="min-w-0 flex-1">
                  <Link
                    to={`/jogos/${item.slug}`}
                    className="text-[14.5px] font-bold text-neutral-900 transition hover:text-[#0068F5]"
                  >
                    {item.name}
                  </Link>
                  {item.price === null && (
                    <p className="mt-1 text-xs font-semibold text-amber-700">
                      Esse jogo não está mais à venda na Ludex.
                    </p>
                  )}
                </div>

                <div className="shrink-0 text-right text-[15px] font-extrabold tracking-[-0.4px] text-neutral-900">
                  {item.price !== null ? formatPrice(item.price, item.currency) : '—'}
                </div>

                <button
                  type="button"
                  disabled={toggleMutation.isPending}
                  onClick={() => toggleMutation.mutate({ slug: item.slug, next: false })}
                  aria-label={`Remover ${item.name} do carrinho`}
                  title="Remover do carrinho"
                  className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-neutral-400 transition hover:bg-neutral-100 hover:text-neutral-700 disabled:opacity-40"
                >
                  <svg
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth={2}
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    aria-hidden="true"
                    className="h-[15px] w-[15px]"
                  >
                    <path d="M18 6 6 18M6 6l12 12" />
                  </svg>
                </button>
              </div>
            ))}
          </div>

          <div className="mt-6 flex flex-wrap items-end justify-between gap-5">
            <button
              type="button"
              disabled={clearMutation.isPending}
              onClick={() => clearMutation.mutate()}
              className="text-[13px] font-bold text-neutral-500 transition hover:text-neutral-900 disabled:opacity-40"
            >
              {clearMutation.isPending ? 'Esvaziando' : 'Esvaziar carrinho'}
            </button>

            <div className="text-right">
              <p className="text-[10px] font-extrabold tracking-[1.6px] text-neutral-400 uppercase">Total</p>
              <p className="mt-1 text-[32px] leading-none font-black tracking-[-1.4px] text-neutral-900">
                {formatPrice(cart?.total ?? 0, cart?.currency ?? 'BRL')}
              </p>
            </div>
          </div>

          <button
            type="button"
            disabled={!canCheckout || placeOrderMutation.isPending}
            onClick={() =>
              placeOrderMutation.mutate(undefined, {
                onSuccess: (response) => setPlacedOrder(response.data),
              })
            }
            className="mt-5 rounded-full bg-neutral-900 py-4 text-[15px] font-bold text-white transition hover:bg-neutral-800 disabled:opacity-40"
          >
            {placeOrderMutation.isPending ? 'Finalizando' : 'Finalizar compra'}
          </button>

          <p className="mt-3 text-center text-xs text-neutral-400">
            Compra simulada: nada é cobrado e nenhum pagamento é processado.
          </p>

          {unpriced.length > 0 && (
            <p className="mt-3 text-center text-[12.5px] font-semibold text-amber-700">
              Tire do carrinho {unpriced.length === 1 ? 'o jogo sem preço' : 'os jogos sem preço'} para finalizar.
            </p>
          )}

          {placeOrderMutation.isError && (
            <p className="mt-3 text-center text-[12.5px] font-semibold text-red-600">
              {placeOrderMutation.error instanceof ApiError
                ? placeOrderMutation.error.message
                : 'Não foi possível finalizar a compra.'}
            </p>
          )}
        </>
      )}
    </div>
  );
}
