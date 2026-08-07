package com.ludex.backend.game;

import com.ludex.backend.common.SoftDeletableEntity;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.FetchType;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.JoinTable;
import jakarta.persistence.ManyToMany;
import jakarta.persistence.Table;
import java.time.Instant;
import java.time.LocalDate;
import java.util.ArrayList;
import java.util.HashSet;
import java.util.List;
import java.util.Set;
import java.util.UUID;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;
import org.hibernate.annotations.JdbcTypeCode;
import org.hibernate.annotations.SQLDelete;
import org.hibernate.annotations.SQLRestriction;
import org.hibernate.type.SqlTypes;

@Entity
@Table(name = "game")
@SQLDelete(sql = "UPDATE game SET deleted_at = now() WHERE id = ?")
@SQLRestriction("deleted_at IS NULL")
@Getter
@Setter
@NoArgsConstructor
public class Game extends SoftDeletableEntity {

    @Column(nullable = false, unique = true)
    private String slug;

    @Column(nullable = false)
    private String name;

    @Column(name = "cover_url")
    private String coverUrl;

    @Column(name = "release_date")
    private LocalDate releaseDate;

    @Column(name = "rawg_id")
    private Long rawgId;

    @Column(name = "igdb_id")
    private Long igdbId;

    @Column(name = "steam_app_id")
    private Long steamAppId;

    @Column(name = "itad_id")
    private UUID itadId;

    @JdbcTypeCode(SqlTypes.ARRAY)
    @Column(name = "tags")
    private List<String> tags = new ArrayList<>();

    private String developer;

    private String publisher;

    @Column(name = "early_access")
    private Boolean earlyAccess;

    private Boolean achievements;

    @Column(name = "trading_cards")
    private Boolean tradingCards;

    @Column(name = "player_recent")
    private Integer playerRecent;

    @Column(name = "player_day")
    private Integer playerDay;

    @Column(name = "player_week")
    private Integer playerWeek;

    @Column(name = "player_peak")
    private Integer playerPeak;

    @Column(name = "itad_url")
    private String itadUrl;

    @Column(name = "info_synced_at")
    private Instant infoSyncedAt;

    @ManyToMany(fetch = FetchType.LAZY)
    @JoinTable(
            name = "game_genres",
            joinColumns = @JoinColumn(name = "game_id"),
            inverseJoinColumns = @JoinColumn(name = "genre_id"))
    private Set<Genre> genres = new HashSet<>();

    @ManyToMany(fetch = FetchType.LAZY)
    @JoinTable(
            name = "game_platforms",
            joinColumns = @JoinColumn(name = "game_id"),
            inverseJoinColumns = @JoinColumn(name = "platform_id"))
    private Set<Platform> platforms = new HashSet<>();

    public Game(String slug, String name) {
        this.slug = slug;
        this.name = name;
    }
}
