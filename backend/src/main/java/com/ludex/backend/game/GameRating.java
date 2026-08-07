package com.ludex.backend.game;

import com.ludex.backend.common.BaseEntity;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.FetchType;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.Table;
import java.math.BigDecimal;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

/**
 * A critic/aggregate score for a game from an external source (Steam, Metascore,
 * OpenCritic, ...) — distinct from {@link com.ludex.backend.review.Review}, which
 * holds Ludex's own user-submitted reviews.
 */
@Entity
@Table(name = "game_rating")
@Getter
@Setter
@NoArgsConstructor
public class GameRating extends BaseEntity {

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "game_id", nullable = false)
    private Game game;

    @Column(nullable = false)
    private String source;

    @Column(precision = 5, scale = 2)
    private BigDecimal score;

    @Column(name = "rating_count")
    private Integer ratingCount;

    private String url;

    public GameRating(Game game, String source) {
        this.game = game;
        this.source = source;
    }
}
