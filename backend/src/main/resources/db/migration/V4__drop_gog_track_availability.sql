-- GOG is not tracked (ITAD sync only covers Steam/Epic/Nuuvem) — drop it
-- from the store enum entirely rather than leaving a dead value around.
DELETE FROM price_history WHERE store_listing_id IN (SELECT id FROM store_listing WHERE store = 'GOG');
DELETE FROM store_listing WHERE store = 'GOG';

ALTER TYPE store_type RENAME TO store_type_old;
CREATE TYPE store_type AS ENUM ('STEAM', 'EPIC', 'NUUVEM');
ALTER TABLE store_listing ALTER COLUMN store TYPE store_type USING store::text::store_type;
DROP TYPE store_type_old;

-- A listing that ITAD stops returning for a game is marked unavailable
-- instead of deleted, so price history stays intact but it drops out of
-- the catalog response.
ALTER TABLE store_listing ADD COLUMN available BOOLEAN NOT NULL DEFAULT true;
