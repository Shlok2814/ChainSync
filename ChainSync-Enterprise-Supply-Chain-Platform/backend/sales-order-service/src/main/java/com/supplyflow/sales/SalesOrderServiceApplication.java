package com.supplyflow.sales;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.cloud.openfeign.EnableFeignClients;

/**
 * Sales Order microservice processes customer orders, validates discount coupons,
 * and coordinates inventory reservations.
 */
@SpringBootApplication
@EnableFeignClients
public class SalesOrderServiceApplication {

    public static void main(String[] args) {
        SpringApplication.run(SalesOrderServiceApplication.class, args);
    }
}
