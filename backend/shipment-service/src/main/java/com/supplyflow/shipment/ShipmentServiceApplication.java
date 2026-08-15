package com.supplyflow.shipment;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.cloud.openfeign.EnableFeignClients;

/**
 * Shipment microservice handles logistics dispatches, driver configurations,
 * status timeline audits, and final proof of delivery receipts.
 */
@SpringBootApplication
@EnableFeignClients
public class ShipmentServiceApplication {

    public static void main(String[] args) {
        SpringApplication.run(ShipmentServiceApplication.class, args);
    }
}
