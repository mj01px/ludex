package com.ludex.backend.game;

import java.util.LinkedHashSet;
import java.util.List;
import java.util.Locale;
import java.util.Map;
import java.util.Set;

/**
 * Maps ITAD tags onto the catalog's genres.
 *
 * <p>ITAD returns a loose tag cloud that mixes real genres ("RPG") with moods
 * and mechanics ("Atmospheric", "Story Rich", "Great Soundtrack"). Only the
 * entries below become genres; everything else stays a tag and never reaches
 * the genre filter or the "similar games" query.
 *
 * <p>Keys are compared lowercased, and one tag may yield more than one genre
 * ("Action-Adventure" is both). Keep this in sync with
 * {@code V11__backfill_game_genres_from_tags.sql}, which applies the same
 * mapping once to games ingested before it existed.
 */
public final class GenreTags {

    private static final Map<String, List<String>> TAG_TO_GENRES = Map.ofEntries(
            Map.entry("action", List.of("Action")),
            Map.entry("action-adventure", List.of("Action", "Adventure")),
            Map.entry("action roguelike", List.of("Action", "Roguelike")),
            Map.entry("action rpg", List.of("Action", "RPG")),
            Map.entry("hack and slash", List.of("Action")),
            Map.entry("stealth", List.of("Action")),
            Map.entry("souls-like", List.of("Action", "RPG")),
            Map.entry("adventure", List.of("Adventure")),
            Map.entry("point & click", List.of("Adventure")),
            Map.entry("rpg", List.of("RPG")),
            Map.entry("jrpg", List.of("RPG")),
            Map.entry("mmorpg", List.of("RPG")),
            Map.entry("dungeon crawler", List.of("RPG")),
            Map.entry("roguelite", List.of("Roguelike")),
            Map.entry("roguelike", List.of("Roguelike")),
            Map.entry("metroidvania", List.of("Metroidvania")),
            Map.entry("open world", List.of("Open World")),
            Map.entry("open world survival craft", List.of("Open World", "Survival")),
            Map.entry("survival", List.of("Survival")),
            Map.entry("survival horror", List.of("Horror", "Survival")),
            Map.entry("horror", List.of("Horror")),
            Map.entry("indie", List.of("Indie")),
            Map.entry("puzzle", List.of("Puzzle")),
            Map.entry("puzzle platformer", List.of("Puzzle", "Platformer")),
            Map.entry("platformer", List.of("Platformer")),
            Map.entry("2.5d", List.of("Platformer")),
            Map.entry("3d platformer", List.of("Platformer")),
            Map.entry("precision platformer", List.of("Platformer")),
            Map.entry("third-person shooter", List.of("Shooter")),
            Map.entry("fighting", List.of("Fighting")),
            Map.entry("2d fighter", List.of("Fighting")),
            Map.entry("farming sim", List.of("Simulation")),
            Map.entry("life sim", List.of("Simulation")),
            Map.entry("real time tactics", List.of("Strategy")),
            Map.entry("tactical", List.of("Strategy")));

    private GenreTags() {
    }

    /** Genre names for a tag list, deduplicated, in first-seen order. */
    public static Set<String> genresFor(List<String> tags) {
        if (tags == null || tags.isEmpty()) {
            return Set.of();
        }
        Set<String> genres = new LinkedHashSet<>();
        for (String tag : tags) {
            if (tag == null) {
                continue;
            }
            List<String> mapped = TAG_TO_GENRES.get(tag.trim().toLowerCase(Locale.ROOT));
            if (mapped != null) {
                genres.addAll(mapped);
            }
        }
        return genres;
    }
}
