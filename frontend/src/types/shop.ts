export interface CartItem {
  gameId: string;
  slug: string;
  name: string;
  coverUrl: string | null;
  /** Null when the game lost its Ludex price while sitting in the cart. */
  price: number | null;
  currency: string;
}

export interface Cart {
  items: CartItem[];
  total: number;
  currency: string;
}

export interface OrderItem {
  slug: string;
  name: string;
  coverUrl: string | null;
  price: number;
  currency: string;
}

export interface Order {
  id: string;
  placedAt: string;
  total: number;
  currency: string;
  items: OrderItem[];
}
