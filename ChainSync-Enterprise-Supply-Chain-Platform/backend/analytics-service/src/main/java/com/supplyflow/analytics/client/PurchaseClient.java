package com.supplyflow.analytics.client;

import org.springframework.cloud.openfeign.FeignClient;
import org.springframework.web.bind.annotation.GetMapping;

import java.util.List;

/**
 * OpenFeign HTTP client to communicate with purchase-service.
 */
@FeignClient(name = "purchase-service")
public interface PurchaseClient {

    @GetMapping("/api/v1/purchases")
    List<Object> getAllPurchaseOrders();
}
