import { useState } from 'react';
import { Link } from 'react-router-dom';
import { formatPrice, formatShortDate } from '../lib/format';
import { useAuth } from '../hooks/useAuth';
import { useOrdersQuery } from '../hooks/useCart';
import type { Order } from '../types/shop';

const TABS = [
  { id: 'compras', label: 'Compras' },
  { id: 'conta', label: 'Conta' },
] as const;

type TabId = (typeof TABS)[number]['id'];

/** Two letters from the display name, falling back to the e-mail's local part. */
function initialsOf(displayName: string, email: string): string {
  const source = displayName.includes('@') || !displayName.trim() ? email.split('@')[0] : displayName;
  const words = source.trim().split(/\s+/).filter(Boolean);
  const letters = words.length >= 2 ? `${words[0][0]}${words[1][0]}` : source.slice(0, 2);
  return letters.toUpperCase();
}

/** Up to three covers, fanned out, standing in for the order's games. */
function CoverStack({ order }: { order: Order }) {
  return (
    <div className="flex shrink-0">
      {order.items.slice(0, 3).map((item, index) => (
        <div
          key={item.slug}
          className={`h-11 w-[30px] overflow-hidden rounded-md border-2 border-white bg-neutral-200 ${
            index > 0 ? '-ml-3' : ''
          }`}
        >
          {item.coverUrl && <img src={item.coverUrl} alt="" className="h-full w-full object-cover" />}
        </div>
      ))}
    </div>
  );
}

function PurchasesTab({ orders }: { orders: Order[] }) {
  if (orders.length === 0) {
    return (
      <div className="mt-6 flex flex-col items-center gap-4 rounded-2xl border border-neutral-200 bg-neutral-50 px-6 py-14 text-center">
        <p className="text-base font-bold text-neutral-900">Você ainda não comprou nada na Ludex.</p>
        <Link
          to="/catalog"
          className="rounded-full bg-neutral-900 px-6 py-3 text-[13px] font-bold text-white transition hover:bg-neutral-800"
        >
          Explorar o catálogo
        </Link>
      </div>
    );
  }

  const spent = orders.reduce((sum, order) => sum + order.total, 0);

  return (
    <>
      <div className="mt-6 flex items-baseline justify-between gap-4">
        <p className="text-[13px] text-neutral-500">
          <span className="font-bold text-neutral-900">
            {orders.length} {orders.length === 1 ? 'compra' : 'compras'}
          </span>
          <span> na Ludex</span>
        </p>
        <p className="text-[13px] text-neutral-500">
          <span>total gasto </span>
          <span className="font-bold text-neutral-900">{formatPrice(spent, orders[0].currency)}</span>
        </p>
      </div>

      <div className="mt-3.5 overflow-hidden rounded-2xl border border-neutral-200">
        <div className="grid grid-cols-[96px_minmax(0,1fr)_110px] items-center gap-4 border-b border-neutral-200 bg-neutral-50 px-5 py-3">
          <div className="text-[10px] font-extrabold tracking-[1.4px] whitespace-nowrap text-neutral-400 uppercase">
            Data
          </div>
          <div className="text-[10px] font-extrabold tracking-[1.4px] text-neutral-400 uppercase">Jogos</div>
          <div className="text-right text-[10px] font-extrabold tracking-[1.4px] text-neutral-400 uppercase">
            Total
          </div>
        </div>

        {orders.map((order, index) => {
          const [first, ...rest] = order.items;
          return (
            <div
              key={order.id}
              className={`grid grid-cols-[96px_minmax(0,1fr)_110px] items-center gap-4 px-5 py-4 ${
                index > 0 ? 'border-t border-neutral-100' : ''
              }`}
            >
              <div className="text-[13px] font-semibold whitespace-nowrap text-neutral-600">
                {formatShortDate(order.placedAt)}
              </div>

              <div className="flex min-w-0 items-center gap-2.5">
                <CoverStack order={order} />
                <p className="min-w-0 truncate text-[13.5px] text-neutral-900">
                  <Link to={`/jogos/${first.slug}`} className="transition hover:text-[#0068F5]">
                    {first.name}
                  </Link>
                  {rest.length > 0 && <span className="text-neutral-400"> e mais {rest.length}</span>}
                </p>
              </div>

              <div className="text-right text-[15px] font-extrabold tracking-[-0.3px] text-neutral-900">
                {formatPrice(order.total, order.currency)}
              </div>
            </div>
          );
        })}
      </div>
    </>
  );
}

export function ProfilePage() {
  const { user } = useAuth();
  const { data: ordersData } = useOrdersQuery();
  const [tab, setTab] = useState<TabId>('compras');
  const [copied, setCopied] = useState(false);

  // RequireAuth guarantees a session before this renders.
  if (!user) return null;

  const name = user.displayName.includes('@') ? user.displayName.split('@')[0] : user.displayName;
  const orders = ordersData?.data ?? [];

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(user.id);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Clipboard can be blocked; the id stays selectable on screen either way.
    }
  };

  return (
    <div className="mx-auto flex max-w-3xl flex-col">
      {/* IDENTITY — one line, so the content leads */}
      <div className="flex items-center gap-3.5">
        <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-neutral-900 text-[15px] font-extrabold text-white">
          {initialsOf(user.displayName, user.email)}
        </div>
        <div className="min-w-0">
          <p className="truncate text-[22px] font-extrabold tracking-[-0.6px] text-neutral-900">{name}</p>
          <p className="mt-0.5 truncate text-[13px] text-neutral-400">{user.email}</p>
        </div>
        <div className="ml-auto flex shrink-0 items-center gap-2 rounded-full border border-neutral-200 px-3.5 py-1.5">
          <span className="h-1.5 w-1.5 rounded-full bg-[#0068F5]" />
          <span className="text-[12.5px] font-bold text-neutral-900">{user.role}</span>
        </div>
      </div>

      {/* TABS */}
      <div className="mt-7 flex items-center gap-6 border-b border-neutral-200">
        {TABS.map((option) => (
          <button
            key={option.id}
            type="button"
            onClick={() => setTab(option.id)}
            className={`-mb-px border-b-2 pb-3 text-sm transition ${
              tab === option.id
                ? 'border-neutral-900 font-bold text-neutral-900'
                : 'border-transparent font-semibold text-neutral-400 hover:text-neutral-700'
            }`}
          >
            {option.label}
          </button>
        ))}
      </div>

      {tab === 'compras' && <PurchasesTab orders={orders} />}

      {tab === 'conta' && (
        <dl className="mt-6 overflow-hidden rounded-2xl border border-neutral-200">
          <div className="flex items-center justify-between gap-4 px-5 py-4">
            <dt className="text-[13px] text-neutral-500">Nome</dt>
            <dd className="text-[13.5px] font-semibold text-neutral-900">{user.displayName}</dd>
          </div>
          <div className="flex items-center justify-between gap-4 border-t border-neutral-100 px-5 py-4">
            <dt className="text-[13px] text-neutral-500">E-mail</dt>
            <dd className="flex items-center gap-2.5 text-[13.5px] font-semibold text-neutral-900">
              {user.email}
              {user.emailVerified ? (
                <span className="rounded-full bg-green-50 px-2.5 py-0.5 text-[11px] font-bold text-green-700">
                  verificado
                </span>
              ) : (
                <span className="rounded-full bg-amber-50 px-2.5 py-0.5 text-[11px] font-bold text-amber-700">
                  pendente
                </span>
              )}
            </dd>
          </div>
          <div className="flex items-center justify-between gap-4 border-t border-neutral-100 px-5 py-4">
            <dt className="text-[13px] text-neutral-500">Cargo</dt>
            <dd className="text-[13.5px] font-semibold text-neutral-900">{user.role}</dd>
          </div>
          <div className="flex items-center justify-between gap-4 border-t border-neutral-100 px-5 py-4">
            <dt className="text-[13px] text-neutral-500">ID da conta</dt>
            <dd className="flex items-center gap-3">
              <span className="font-mono text-[12px] text-neutral-500">{user.id}</span>
              <button
                type="button"
                onClick={handleCopy}
                className="text-[12.5px] font-bold text-neutral-500 transition hover:text-neutral-900"
              >
                {copied ? 'Copiado' : 'Copiar'}
              </button>
            </dd>
          </div>
        </dl>
      )}

    </div>
  );
}
