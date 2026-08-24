import { api } from '../lib/api';
import type { ApiResponse } from '../types/game';
import type { Cart, Order } from '../types/shop';

/**
 * Cart and orders are scoped to the signed-in user server-side — there is no
 * user id to pass. Every cart route answers with the whole cart, so the caller
 * can write the cache straight from the response.
 */
export function getCart(): Promise<ApiResponse<Cart>> {
  return api.get<ApiResponse<Cart>>('/api/v1/cart');
}

export function addToCart(slug: string): Promise<ApiResponse<Cart>> {
  return api.put<ApiResponse<Cart>>(`/api/v1/cart/items/${encodeURIComponent(slug)}`);
}

export function removeFromCart(slug: string): Promise<ApiResponse<Cart>> {
  return api.delete<ApiResponse<Cart>>(`/api/v1/cart/items/${encodeURIComponent(slug)}`);
}

export function clearCart(): Promise<ApiResponse<Cart>> {
  return api.delete<ApiResponse<Cart>>('/api/v1/cart');
}

/** Checkout: turns whatever is in the cart into an order, hence no body. */
export function placeOrder(): Promise<ApiResponse<Order>> {
  return api.post<ApiResponse<Order>>('/api/v1/orders');
}

export function listOrders(): Promise<ApiResponse<Order[]>> {
  return api.get<ApiResponse<Order[]>>('/api/v1/orders');
}
