package com.supplyflow.common.exception;

import org.springframework.http.HttpStatus;

/**
 * Base exception class for all enterprise custom domain exceptions.
 * Allows carrying custom HTTP status codes down to the global exception handler.
 */
public class BaseException extends RuntimeException {
    private final HttpStatus status;

    public BaseException(String message, HttpStatus status) {
        super(message);
        this.status = status;
    }

    public HttpStatus getStatus() {
        return status;
    }
}
