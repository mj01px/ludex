package com.ludex.backend.shop;

import com.ludex.backend.common.BaseEntity;
import com.ludex.backend.game.Game;
import com.ludex.backend.user.AppUser;
import jakarta.persistence.Entity;
import jakarta.persistence.FetchType;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.Table;
import lombok.Getter;
import lombok.NoArgsConstructor;

/**
 * One game sitting in one user's cart. There is no cart row: a cart is simply
 * the set of these a user owns, and a unique constraint on (user, game) keeps
 * the same game from being added twice.
 */
@Entity
@Table(name = "cart_item")
@Getter
@NoArgsConstructor
public class CartItem extends BaseEntity {

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "user_id", nullable = false)
    private AppUser user;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "game_id", nullable = false)
    private Game game;

    public CartItem(AppUser user, Game game) {
        this.user = user;
        this.game = game;
    }
}
