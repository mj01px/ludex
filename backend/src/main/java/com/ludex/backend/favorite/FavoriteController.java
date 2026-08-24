package com.ludex.backend.favorite;

import com.ludex.backend.auth.AuthenticatedUser;
import com.ludex.backend.common.web.ApiResponse;
import com.ludex.backend.game.dto.GameSummaryDto;
import java.util.List;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

/**
 * A user's own favourites. Every route is scoped to the authenticated
 * principal — there is no user id in the path, so one account can never read
 * or edit another's list. Authentication is enforced by the filter chain's
 * {@code anyRequest().authenticated()} fallback.
 */
@RestController
@RequestMapping("/api/v1/favorites")
public class FavoriteController {

    private final FavoriteService favoriteService;

    public FavoriteController(FavoriteService favoriteService) {
        this.favoriteService = favoriteService;
    }

    @GetMapping
    public ApiResponse<List<GameSummaryDto>> list(@AuthenticationPrincipal AuthenticatedUser principal) {
        return ApiResponse.of(favoriteService.list(principal.id()));
    }

    // PUT/DELETE rather than POST/DELETE: favouriting is idempotent, so
    // double-clicking the heart must not create a second row or 409.
    @PutMapping("/{slug}")
    public ApiResponse<List<GameSummaryDto>> add(
            @PathVariable String slug, @AuthenticationPrincipal AuthenticatedUser principal) {
        return ApiResponse.of(favoriteService.add(principal.id(), slug));
    }

    @DeleteMapping("/{slug}")
    public ApiResponse<List<GameSummaryDto>> remove(
            @PathVariable String slug, @AuthenticationPrincipal AuthenticatedUser principal) {
        return ApiResponse.of(favoriteService.remove(principal.id(), slug));
    }
}
