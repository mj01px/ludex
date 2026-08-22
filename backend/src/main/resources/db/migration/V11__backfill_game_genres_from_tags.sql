-- Games ingested before GenreTags existed carry ITAD tags but no genre links,
-- which left game_genres empty and the "similar games" query always returning
-- nothing. This applies the same tag -> genre mapping once, from tags already
-- stored, so no ITAD call is needed.
--
-- The mapping is duplicated from GenreTags.java on purpose: a migration is a
-- snapshot and must keep behaving the same even as that class evolves.

CREATE TEMP TABLE tag_genre (tag TEXT PRIMARY KEY, genres TEXT[]) ON COMMIT DROP;

INSERT INTO tag_genre (tag, genres) VALUES
    ('action',                    ARRAY['Action']),
    ('action-adventure',          ARRAY['Action', 'Adventure']),
    ('action roguelike',          ARRAY['Action', 'Roguelike']),
    ('action rpg',                ARRAY['Action', 'RPG']),
    ('hack and slash',            ARRAY['Action']),
    ('stealth',                   ARRAY['Action']),
    ('souls-like',                ARRAY['Action', 'RPG']),
    ('adventure',                 ARRAY['Adventure']),
    ('point & click',             ARRAY['Adventure']),
    ('rpg',                       ARRAY['RPG']),
    ('jrpg',                      ARRAY['RPG']),
    ('mmorpg',                    ARRAY['RPG']),
    ('dungeon crawler',           ARRAY['RPG']),
    ('roguelite',                 ARRAY['Roguelike']),
    ('roguelike',                 ARRAY['Roguelike']),
    ('metroidvania',              ARRAY['Metroidvania']),
    ('open world',                ARRAY['Open World']),
    ('open world survival craft', ARRAY['Open World', 'Survival']),
    ('survival',                  ARRAY['Survival']),
    ('survival horror',           ARRAY['Horror', 'Survival']),
    ('horror',                    ARRAY['Horror']),
    ('indie',                     ARRAY['Indie']),
    ('puzzle',                    ARRAY['Puzzle']),
    ('puzzle platformer',         ARRAY['Puzzle', 'Platformer']),
    ('platformer',                ARRAY['Platformer']),
    ('2.5d',                      ARRAY['Platformer']),
    ('3d platformer',             ARRAY['Platformer']),
    ('precision platformer',      ARRAY['Platformer']),
    ('third-person shooter',      ARRAY['Shooter']),
    ('fighting',                  ARRAY['Fighting']),
    ('2d fighter',                ARRAY['Fighting']),
    ('farming sim',               ARRAY['Simulation']),
    ('life sim',                  ARRAY['Simulation']),
    ('real time tactics',         ARRAY['Strategy']),
    ('tactical',                  ARRAY['Strategy']);

-- Genres the mapping needs that the catalog doesn't have yet.
INSERT INTO genre (id, name)
SELECT gen_random_uuid(), needed.name
  FROM (SELECT DISTINCT unnest(genres) AS name FROM tag_genre) AS needed
 WHERE NOT EXISTS (SELECT 1 FROM genre g WHERE g.name = needed.name);

-- One row per (game, genre) implied by the game's tags.
INSERT INTO game_genres (game_id, genre_id)
SELECT DISTINCT g.id, ge.id
  FROM game g
  CROSS JOIN LATERAL unnest(g.tags) AS t(tag)
  JOIN tag_genre tg ON tg.tag = lower(btrim(t.tag))
  CROSS JOIN LATERAL unnest(tg.genres) AS mapped(name)
  JOIN genre ge ON ge.name = mapped.name
 WHERE g.deleted_at IS NULL
ON CONFLICT (game_id, genre_id) DO NOTHING;
