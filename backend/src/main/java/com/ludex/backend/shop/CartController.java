package com.ludex.backend.shop;

import com.ludex.backend.auth.AuthenticatedUser;
import com.ludex.backend.common.web.ApiResponse;
import com.ludex.backend.shop.dto.CartDto;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

/**
 * The signed-in user's cart. Scoped to the principal — no user id in the path,
 * so one account can never read or edit another's cart. Authentication comes
 * from the filter chain's {@code anyRequest().authenticated()} fallback.
 */
@RestController
@RequestMapping("/api/v1/cart")
public class CartController {

    private final CartService cartService;

    public CartController(CartService cartService) {
        this.cartService = cartService;
    }

    @GetMapping
    public ApiResponse<CartDto> get(@AuthenticationPrincipal AuthenticatedUser principal) {
        return ApiResponse.of(cartService.getCart(principal.id()));
    }

    // PUT, like favourites: adding twice must not create a second row or 409.
    @PutMapping("/items/{slug}")
    public ApiResponse<CartDto> add(
            @PathVariable String slug, @AuthenticationPrincipal AuthenticatedUser principal) {
        return ApiResponse.of(cartService.add(principal.id(), slug));
    }

    @DeleteMapping("/items/{slug}")
    public ApiResponse<CartDto> remove(
            @PathVariable String slug, @AuthenticationPrincipal AuthenticatedUser principal) {
        return ApiResponse.of(cartService.remove(principal.id(), slug));
    }

    @DeleteMapping
    public ApiResponse<CartDto> clear(@AuthenticationPrincipal AuthenticatedUser principal) {
        return ApiResponse.of(cartService.clear(principal.id()));
    }
}
