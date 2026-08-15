package com.supplyflow.gateway;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;

/**
 * API Gateway powered by Spring Cloud Gateway.
 * Routes external traffic to target microservices, applies rate limiting, CORS policies,
 * and handles edge security filtering.
 */
@SpringBootApplication
public class ApiGatewayApplication {

    public static void main(String[] args) {
        SpringApplication.run(ApiGatewayApplication.class, args);
    }
}
