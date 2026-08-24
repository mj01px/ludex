package com.ludex.backend.common.web;

import com.ludex.backend.auth.EmailAlreadyInUseException;
import com.ludex.backend.auth.EmailNotVerifiedException;
import com.ludex.backend.auth.InvalidCredentialsException;
import com.ludex.backend.auth.InvalidRefreshTokenException;
import com.ludex.backend.auth.InvalidVerificationCodeException;
import com.ludex.backend.ingestion.GameNotFoundOnItadException;
import com.ludex.backend.shop.EmptyCartException;
import com.ludex.backend.shop.GameNotPurchasableException;
import io.github.resilience4j.ratelimiter.RequestNotPermitted;
import jakarta.persistence.EntityNotFoundException;
import java.util.List;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.http.HttpStatus;
import org.springframework.validation.FieldError;
import org.springframework.web.bind.MethodArgumentNotValidException;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestControllerAdvice;
import org.springframework.web.client.RestClientException;

@RestControllerAdvice
public class GlobalExceptionHandler {

    private static final Logger log = LoggerFactory.getLogger(GlobalExceptionHandler.class);

    @ExceptionHandler(EntityNotFoundException.class)
    @ResponseStatus(HttpStatus.NOT_FOUND)
    public ErrorResponse handleNotFound(EntityNotFoundException ex) {
        return ErrorResponse.of("NOT_FOUND", ex.getMessage());
    }

    @ExceptionHandler(GameNotFoundOnItadException.class)
    @ResponseStatus(HttpStatus.NOT_FOUND)
    public ErrorResponse handleGameNotFoundOnItad(GameNotFoundOnItadException ex) {
        return ErrorResponse.of("NOT_FOUND", ex.getMessage());
    }

    @ExceptionHandler(RestClientException.class)
    @ResponseStatus(HttpStatus.BAD_GATEWAY)
    public ErrorResponse handleUpstreamFailure(RestClientException ex) {
        log.error("Upstream API call failed", ex);
        return ErrorResponse.of("EXTERNAL_SERVICE_ERROR", "An upstream price source is unavailable right now.");
    }

    @ExceptionHandler(EmailAlreadyInUseException.class)
    @ResponseStatus(HttpStatus.CONFLICT)
    public ErrorResponse handleEmailAlreadyInUse(EmailAlreadyInUseException ex) {
        return ErrorResponse.of("EMAIL_ALREADY_IN_USE", ex.getMessage());
    }

    @ExceptionHandler({InvalidCredentialsException.class, InvalidRefreshTokenException.class})
    @ResponseStatus(HttpStatus.UNAUTHORIZED)
    public ErrorResponse handleInvalidCredentials(RuntimeException ex) {
        return ErrorResponse.of("INVALID_CREDENTIALS", ex.getMessage());
    }

    @ExceptionHandler(EmailNotVerifiedException.class)
    @ResponseStatus(HttpStatus.FORBIDDEN)
    public ErrorResponse handleEmailNotVerified(EmailNotVerifiedException ex) {
        return ErrorResponse.of("EMAIL_NOT_VERIFIED", "Confirm your email to continue.");
    }

    @ExceptionHandler(GameNotPurchasableException.class)
    @ResponseStatus(HttpStatus.CONFLICT)
    public ErrorResponse handleGameNotPurchasable(GameNotPurchasableException ex) {
        return ErrorResponse.of("GAME_NOT_PURCHASABLE", "Esse jogo não tem preço da Ludex.");
    }

    @ExceptionHandler(EmptyCartException.class)
    @ResponseStatus(HttpStatus.CONFLICT)
    public ErrorResponse handleEmptyCart(EmptyCartException ex) {
        return ErrorResponse.of("EMPTY_CART", "Seu carrinho está vazio.");
    }

    @ExceptionHandler(InvalidVerificationCodeException.class)
    @ResponseStatus(HttpStatus.BAD_REQUEST)
    public ErrorResponse handleInvalidVerificationCode(InvalidVerificationCodeException ex) {
        return ErrorResponse.of("INVALID_VERIFICATION_CODE", ex.getMessage());
    }

    @ExceptionHandler(RequestNotPermitted.class)
    @ResponseStatus(HttpStatus.TOO_MANY_REQUESTS)
    public ErrorResponse handleRateLimitExceeded(RequestNotPermitted ex) {
        return ErrorResponse.of("RATE_LIMITED", "Too many attempts. Try again later.");
    }

    @ExceptionHandler(IllegalArgumentException.class)
    @ResponseStatus(HttpStatus.BAD_REQUEST)
    public ErrorResponse handleIllegalArgument(IllegalArgumentException ex) {
        return ErrorResponse.of("VALIDATION_ERROR", ex.getMessage());
    }

    @ExceptionHandler(MethodArgumentNotValidException.class)
    @ResponseStatus(HttpStatus.BAD_REQUEST)
    public ErrorResponse handleValidation(MethodArgumentNotValidException ex) {
        List<ErrorResponse.FieldIssue> details = ex.getBindingResult().getFieldErrors().stream()
                .map(this::toFieldIssue)
                .toList();
        return ErrorResponse.of("VALIDATION_ERROR", "Validation failed", details);
    }

    private ErrorResponse.FieldIssue toFieldIssue(FieldError fieldError) {
        return new ErrorResponse.FieldIssue(fieldError.getField(), fieldError.getDefaultMessage());
    }
}
