-- Richer game metadata pulled from ITAD's /games/info/v2: tags, company,
-- player counts, and a per-source rating table (Steam/Metascore/OpenCritic/...).

ALTER TABLE game ADD COLUMN tags TEXT[];
ALTER TABLE game ADD COLUMN developer VARCHAR(255);
ALTER TABLE game ADD COLUMN publisher VARCHAR(255);
ALTER TABLE game ADD COLUMN early_access BOOLEAN;
ALTER TABLE game ADD COLUMN achievements BOOLEAN;
ALTER TABLE game ADD COLUMN trading_cards BOOLEAN;
ALTER TABLE game ADD COLUMN player_recent INTEGER;
ALTER TABLE game ADD COLUMN player_day INTEGER;
ALTER TABLE game ADD COLUMN player_week INTEGER;
ALTER TABLE game ADD COLUMN player_peak INTEGER;
ALTER TABLE game ADD COLUMN itad_url TEXT;
ALTER TABLE game ADD COLUMN info_synced_at TIMESTAMPTZ;

CREATE TABLE game_rating (
    id           UUID PRIMARY KEY,
    game_id      UUID NOT NULL REFERENCES game (id),
    source       VARCHAR(100) NOT NULL,
    score        NUMERIC(5, 2),
    rating_count INTEGER,
    url          TEXT,
    created_at   TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at   TIMESTAMPTZ NOT NULL DEFAULT now(),
    CONSTRAINT uq_game_rating_game_source UNIQUE (game_id, source)
);

CREATE INDEX idx_game_rating_game_id ON game_rating (game_id);
