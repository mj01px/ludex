package com.ludex.backend.shop;

/** Raised when checkout runs with nothing in the cart. */
public class EmptyCartException extends RuntimeException {

    public EmptyCartException(String message) {
        super(message);
    }
}
