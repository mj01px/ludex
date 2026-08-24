package com.ludex.backend.shop;

import com.ludex.backend.auth.AuthenticatedUser;
import com.ludex.backend.common.web.ApiResponse;
import com.ludex.backend.shop.dto.OrderDto;
import java.util.List;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

/**
 * Orders placed by the signed-in user. Creating one is the checkout: it takes
 * whatever is in the cart, so the request carries no body.
 */
@RestController
@RequestMapping("/api/v1/orders")
public class OrderController {

    private final CartService cartService;

    public OrderController(CartService cartService) {
        this.cartService = cartService;
    }

    @GetMapping
    public ApiResponse<List<OrderDto>> list(@AuthenticationPrincipal AuthenticatedUser principal) {
        return ApiResponse.of(cartService.listOrders(principal.id()));
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public ApiResponse<OrderDto> checkout(@AuthenticationPrincipal AuthenticatedUser principal) {
        return ApiResponse.of(cartService.checkout(principal.id()));
    }
}
