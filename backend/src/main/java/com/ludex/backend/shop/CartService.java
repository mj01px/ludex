package com.ludex.backend.shop;

import com.ludex.backend.game.Game;
import com.ludex.backend.game.GameRepository;
import com.ludex.backend.pricing.Store;
import com.ludex.backend.pricing.StoreListing;
import com.ludex.backend.pricing.StoreListingRepository;
import com.ludex.backend.shop.dto.CartDto;
import com.ludex.backend.shop.dto.CartItemDto;
import com.ludex.backend.shop.dto.OrderDto;
import com.ludex.backend.shop.dto.OrderItemDto;
import com.ludex.backend.user.AppUser;
import com.ludex.backend.user.AppUserRepository;
import jakarta.persistence.EntityNotFoundException;
import java.math.BigDecimal;
import java.util.ArrayList;
import java.util.List;
import java.util.Optional;
import java.util.UUID;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

/**
 * The simulated Ludex store: a cart, and checkout that turns it into an order.
 * No payment provider is involved — placing the order is the entire flow.
 *
 * <p>Only games with a Ludex price can be bought. The comparison prices belong
 * to other stores, so there is nothing for Ludex to sell without one.
 *
 * <p>Like favourites, every route is scoped to the authenticated principal and
 * mutations return the whole cart, so the client replaces its cached copy
 * instead of firing a follow-up fetch.
 */
@Service
@Transactional(readOnly = true)
public class CartService {

    private static final String DEFAULT_CURRENCY = "BRL";

    private final CartItemRepository cartItemRepository;
    private final PurchaseOrderRepository purchaseOrderRepository;
    private final StoreListingRepository storeListingRepository;
    private final GameRepository gameRepository;
    private final AppUserRepository appUserRepository;

    public CartService(
            CartItemRepository cartItemRepository,
            PurchaseOrderRepository purchaseOrderRepository,
            StoreListingRepository storeListingRepository,
            GameRepository gameRepository,
            AppUserRepository appUserRepository) {
        this.cartItemRepository = cartItemRepository;
        this.purchaseOrderRepository = purchaseOrderRepository;
        this.storeListingRepository = storeListingRepository;
        this.gameRepository = gameRepository;
        this.appUserRepository = appUserRepository;
    }

    public CartDto getCart(UUID userId) {
        return toCartDto(cartItemRepository.findByUserIdOrderByCreatedAtDesc(userId));
    }

    /**
     * Adds a game to the cart. Idempotent: adding one that's already there just
     * returns the cart, so a double click can't create a second row.
     */
    @Transactional
    public CartDto add(UUID userId, String slug) {
        Game game = gameBySlug(slug);
        ludexPriceOf(game.getId())
                .orElseThrow(() -> new GameNotPurchasableException("Game has no Ludex price: " + slug));

        if (cartItemRepository.findByUserIdAndGameId(userId, game.getId()).isEmpty()) {
            AppUser user = appUserRepository.getReferenceById(userId);
            cartItemRepository.save(new CartItem(user, game));
        }
        return getCart(userId);
    }

    @Transactional
    public CartDto remove(UUID userId, String slug) {
        Game game = gameBySlug(slug);
        cartItemRepository.findByUserIdAndGameId(userId, game.getId()).ifPresent(cartItemRepository::delete);
        return getCart(userId);
    }

    @Transactional
    public CartDto clear(UUID userId) {
        cartItemRepository.deleteByUserId(userId);
        return getCart(userId);
    }

    /**
     * Turns the cart into an order and empties it. Prices are read again here
     * rather than trusted from the cart view, so what is charged is what the
     * store lists at this moment, and then frozen onto the order lines.
     */
    @Transactional
    public OrderDto checkout(UUID userId) {
        List<CartItem> items = cartItemRepository.findByUserIdOrderByCreatedAtDesc(userId);
        if (items.isEmpty()) {
            throw new EmptyCartException("Cart is empty");
        }

        PurchaseOrder order = new PurchaseOrder(appUserRepository.getReferenceById(userId));
        BigDecimal total = BigDecimal.ZERO;
        String currency = DEFAULT_CURRENCY;

        for (CartItem item : items) {
            Game game = item.getGame();
            StoreListing listing = ludexPriceOf(game.getId())
                    .orElseThrow(() -> new GameNotPurchasableException(
                            "Game no longer has a Ludex price: " + game.getSlug()));

            order.addItem(new PurchaseOrderItem(game, listing.getCurrentPrice(), listing.getCurrency()));
            total = total.add(listing.getCurrentPrice());
            currency = listing.getCurrency();
        }

        order.setTotal(total);
        order.setCurrency(currency);
        PurchaseOrder saved = purchaseOrderRepository.save(order);

        cartItemRepository.deleteAll(items);
        return toOrderDto(saved);
    }

    /** The user's orders, most recent first. */
    public List<OrderDto> listOrders(UUID userId) {
        return purchaseOrderRepository.findByUserIdOrderByPlacedAtDesc(userId).stream()
                .map(this::toOrderDto)
                .toList();
    }

    private Game gameBySlug(String slug) {
        return gameRepository.findBySlug(slug)
                .orElseThrow(() -> new EntityNotFoundException("Game not found: " + slug));
    }

    private Optional<StoreListing> ludexPriceOf(UUID gameId) {
        return storeListingRepository.findByGameIdAndStore(gameId, Store.LUDEX)
                .filter(StoreListing::isAvailable)
                .filter(listing -> listing.getCurrentPrice() != null);
    }

    private CartDto toCartDto(List<CartItem> items) {
        List<CartItemDto> dtos = new ArrayList<>();
        BigDecimal total = BigDecimal.ZERO;
        String currency = DEFAULT_CURRENCY;

        for (CartItem item : items) {
            Game game = item.getGame();
            // A game can lose its Ludex price while sitting in a cart; it stays
            // listed with a null price so the user sees why they can't buy it.
            Optional<StoreListing> listing = ludexPriceOf(game.getId());
            BigDecimal price = listing.map(StoreListing::getCurrentPrice).orElse(null);
            String itemCurrency = listing.map(StoreListing::getCurrency).orElse(DEFAULT_CURRENCY);

            if (price != null) {
                total = total.add(price);
                currency = itemCurrency;
            }

            dtos.add(new CartItemDto(
                    game.getId(), game.getSlug(), game.getName(), game.getCoverUrl(), price, itemCurrency));
        }

        return new CartDto(dtos, total, currency);
    }

    private OrderDto toOrderDto(PurchaseOrder order) {
        List<OrderItemDto> items = order.getItems().stream()
                .map(item -> new OrderItemDto(
                        item.getGameSlug(),
                        item.getGameName(),
                        item.getCoverUrl(),
                        item.getUnitPrice(),
                        item.getCurrency()))
                .toList();

        return new OrderDto(order.getId(), order.getPlacedAt(), order.getTotal(), order.getCurrency(), items);
    }
}
