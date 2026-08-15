package com.supplyflow.common.exception;

import org.springframework.http.HttpStatus;

/**
 * Exception thrown when client inputs fail basic business logic rules.
 */
public class BadRequestException extends BaseException {
    public BadRequestException(String message) {
        super(message, HttpStatus.BAD_REQUEST);
    }
}
