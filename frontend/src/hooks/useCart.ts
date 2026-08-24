import { useMemo } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { addToCart, clearCart, getCart, listOrders, placeOrder, removeFromCart } from '../api/cart';
import { useAuth } from './useAuth';
import type { ApiResponse } from '../types/game';
import type { Cart } from '../types/shop';

/**
 * Keys carry the user id: logging out does not clear the query cache, so a
 * shared key would leave the previous account's cart on screen for whoever
 * signs in next.
 */
function cartKey(userId: string | undefined) {
  return ['cart', userId] as const;
}

function ordersKey(userId: string | undefined) {
  return ['orders', userId] as const;
}

export function useCartQuery() {
  const { user } = useAuth();
  return useQuery({
    queryKey: cartKey(user?.id),
    queryFn: () => getCart(),
    enabled: Boolean(user),
  });
}

/** Slugs in the cart — what each "add to cart" button reads its state from. */
export function useCartSlugs(): Set<string> {
  const { data } = useCartQuery();
  return useMemo(() => new Set((data?.data.items ?? []).map((item) => item.slug)), [data]);
}

/** Item count for the header badge. */
export function useCartCount(): number {
  const { data } = useCartQuery();
  return data?.data.items.length ?? 0;
}

export interface ToggleCartVariables {
  slug: string;
  /** The state being moved to: true adds to the cart, false removes it. */
  next: boolean;
}

export function useToggleCartMutation() {
  const { user } = useAuth();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ slug, next }: ToggleCartVariables) => (next ? addToCart(slug) : removeFromCart(slug)),
    // Both endpoints return the updated cart, so the cache is written from the
    // response and the header badge is right the moment a button is clicked.
    onSuccess: (response: ApiResponse<Cart>) => {
      queryClient.setQueryData(cartKey(user?.id), response);
    },
  });
}

export function useClearCartMutation() {
  const { user } = useAuth();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: () => clearCart(),
    onSuccess: (response: ApiResponse<Cart>) => {
      queryClient.setQueryData(cartKey(user?.id), response);
    },
  });
}

export function useOrdersQuery() {
  const { user } = useAuth();
  return useQuery({
    queryKey: ordersKey(user?.id),
    queryFn: () => listOrders(),
    enabled: Boolean(user),
  });
}

export function usePlaceOrderMutation() {
  const { user } = useAuth();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: () => placeOrder(),
    // Checkout empties the cart server-side and produces an order, so both
    // caches are stale. Awaiting keeps the button pending until they refresh.
    onSuccess: async () => {
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: cartKey(user?.id) }),
        queryClient.invalidateQueries({ queryKey: ordersKey(user?.id) }),
      ]);
    },
  });
}
