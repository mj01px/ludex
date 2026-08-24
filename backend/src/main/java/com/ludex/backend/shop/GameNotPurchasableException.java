package com.ludex.backend.shop;

/** Raised when a game has no Ludex price, so the store has nothing to sell. */
public class GameNotPurchasableException extends RuntimeException {

    public GameNotPurchasableException(String message) {
        super(message);
    }
}
