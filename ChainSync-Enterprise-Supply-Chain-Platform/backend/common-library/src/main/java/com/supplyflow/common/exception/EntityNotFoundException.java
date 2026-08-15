package com.supplyflow.common.exception;

import org.springframework.http.HttpStatus;

/**
 * Exception thrown when a requested resource is not found in the database.
 */
public class EntityNotFoundException extends BaseException {
    public EntityNotFoundException(String message) {
        super(message, HttpStatus.NOT_FOUND);
    }
}
