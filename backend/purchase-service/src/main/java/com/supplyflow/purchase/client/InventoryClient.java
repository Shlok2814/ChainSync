package com.supplyflow.purchase.client;

import com.supplyflow.purchase.dto.StockAdjustmentRequest;
import org.springframework.cloud.openfeign.FeignClient;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;

/**
 * OpenFeign HTTP client to communicate with inventory-service during stock intakes.
 */
@FeignClient(name = "inventory-service")
public interface InventoryClient {

    @PostMapping("/api/v1/inventory/adjust")
    void adjustStock(@RequestBody StockAdjustmentRequest request);
}
