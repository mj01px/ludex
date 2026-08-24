-- Cart and orders for the simulated Ludex store. No payment is involved:
-- checkout moves the cart's rows into an order and empties the cart.

-- A cart is just the set of rows a user has, mirroring how wishlist works.
-- No price is stored here on purpose: the cart shows whatever the Ludex price
-- is right now, and only the order freezes it.
CREATE TABLE cart_item (
    id         UUID PRIMARY KEY,
    user_id    UUID NOT NULL REFERENCES app_user (id),
    game_id    UUID NOT NULL REFERENCES game (id),
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    CONSTRAINT uq_cart_item_user_game UNIQUE (user_id, game_id)
);

CREATE INDEX idx_cart_item_user_id ON cart_item (user_id);

-- "order" is a reserved word, hence purchase_order.
CREATE TABLE purchase_order (
    id         UUID PRIMARY KEY,
    user_id    UUID NOT NULL REFERENCES app_user (id),
    total      NUMERIC(10, 2) NOT NULL,
    currency   VARCHAR(3) NOT NULL,
    placed_at  TIMESTAMPTZ NOT NULL DEFAULT now(),
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX idx_purchase_order_user_id ON purchase_order (user_id);

-- Every display field is snapshotted: an order has to keep reading correctly
-- even after the game is renamed, repriced or removed from the catalog. game_id
-- stays only as a link back, and goes null if the game is ever hard-deleted.
CREATE TABLE purchase_order_item (
    id         UUID PRIMARY KEY,
    order_id   UUID NOT NULL REFERENCES purchase_order (id) ON DELETE CASCADE,
    game_id    UUID REFERENCES game (id) ON DELETE SET NULL,
    game_name  VARCHAR(255) NOT NULL,
    game_slug  VARCHAR(255) NOT NULL,
    cover_url  TEXT,
    unit_price NUMERIC(10, 2) NOT NULL,
    currency   VARCHAR(3) NOT NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX idx_purchase_order_item_order_id ON purchase_order_item (order_id);
