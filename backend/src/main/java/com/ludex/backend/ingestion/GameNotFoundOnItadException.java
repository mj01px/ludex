package com.ludex.backend.ingestion;

public class GameNotFoundOnItadException extends RuntimeException {

    public GameNotFoundOnItadException(String message) {
        super(message);
    }
}
