package com.supplyflow.warehouse.client;

import com.supplyflow.warehouse.dto.StockAdjustmentRequest;
import org.springframework.cloud.openfeign.FeignClient;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;

/**
 * OpenFeign HTTP client to communicate with inventory-service for stock additions and deductions.
 */
@FeignClient(name = "inventory-service")
public interface InventoryClient {

    @PostMapping("/api/v1/inventory/adjust")
    void adjustStock(@RequestBody StockAdjustmentRequest request);
}
