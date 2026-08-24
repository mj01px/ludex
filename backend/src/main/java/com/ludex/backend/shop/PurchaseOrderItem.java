package com.ludex.backend.shop;

import com.ludex.backend.common.BaseEntity;
import com.ludex.backend.game.Game;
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
 * A line in an order. Name, slug, cover and price are copied at checkout so the
 * order still reads correctly after the game is renamed, repriced or removed.
 */
@Entity
@Table(name = "purchase_order_item")
@Getter
@Setter
@NoArgsConstructor
public class PurchaseOrderItem extends BaseEntity {

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "order_id", nullable = false)
    private PurchaseOrder order;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "game_id")
    private Game game;

    @Column(name = "game_name", nullable = false)
    private String gameName;

    @Column(name = "game_slug", nullable = false)
    private String gameSlug;

    @Column(name = "cover_url")
    private String coverUrl;

    @Column(name = "unit_price", nullable = false, precision = 10, scale = 2)
    private BigDecimal unitPrice;

    @Column(nullable = false, length = 3)
    private String currency = "BRL";

    public PurchaseOrderItem(Game game, BigDecimal unitPrice, String currency) {
        this.game = game;
        this.gameName = game.getName();
        this.gameSlug = game.getSlug();
        this.coverUrl = game.getCoverUrl();
        this.unitPrice = unitPrice;
        this.currency = currency;
    }
}
