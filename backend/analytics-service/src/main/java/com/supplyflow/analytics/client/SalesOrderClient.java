package com.supplyflow.analytics.client;

import org.springframework.cloud.openfeign.FeignClient;
import org.springframework.web.bind.annotation.GetMapping;

import java.util.List;

/**
 * OpenFeign HTTP client to communicate with sales-order-service.
 */
@FeignClient(name = "sales-order-service")
public interface SalesOrderClient {

    @GetMapping("/api/v1/sales")
    List<Object> getAllSalesOrders();
}
