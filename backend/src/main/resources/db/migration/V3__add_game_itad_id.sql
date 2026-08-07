ALTER TABLE game ADD COLUMN itad_id UUID;

CREATE UNIQUE INDEX uq_game_itad_id ON game (itad_id) WHERE deleted_at IS NULL AND itad_id IS NOT NULL;
