package com.supplyflow.sales.client;

import com.supplyflow.sales.dto.StockAdjustmentRequest;
import org.springframework.cloud.openfeign.FeignClient;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;

/**
 * OpenFeign HTTP client to communicate with inventory-service during stock reservations.
 */
@FeignClient(name = "inventory-service")
public interface InventoryClient {

    @PostMapping("/api/v1/inventory/adjust")
    void adjustStock(@RequestBody StockAdjustmentRequest request);
}
