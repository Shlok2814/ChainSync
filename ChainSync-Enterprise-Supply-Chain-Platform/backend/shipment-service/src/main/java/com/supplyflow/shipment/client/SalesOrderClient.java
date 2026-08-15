package com.supplyflow.shipment.client;

import org.springframework.cloud.openfeign.FeignClient;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestParam;

/**
 * OpenFeign HTTP client to communicate with sales-order-service during delivery operations.
 */
@FeignClient(name = "sales-order-service")
public interface SalesOrderClient {

    @PutMapping("/api/v1/sales/{id}/status")
    void updateOrderStatus(
        @PathVariable("id") Long id,
        @RequestParam("status") String status
    );
}
