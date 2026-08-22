package com.ludex.backend.game;

/**
 * Sort options for the public catalog listing. Parsed from the {@code sort}
 * query param; anything unrecognized falls back to {@link #NAME_ASC}.
 */
public enum GameSort {
    NAME_ASC,
    NAME_DESC,
    PRICE_ASC,
    PRICE_DESC,
    RECENT;

    public static GameSort from(String raw) {
        if (raw == null) {
            return NAME_ASC;
        }
        return switch (raw.trim().toLowerCase()) {
            case "name_desc" -> NAME_DESC;
            case "price_asc" -> PRICE_ASC;
            case "price_desc" -> PRICE_DESC;
            case "recent" -> RECENT;
            default -> NAME_ASC;
        };
    }
}
