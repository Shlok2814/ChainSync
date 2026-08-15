package com.supplyflow.analytics.client;

import org.springframework.cloud.openfeign.FeignClient;
import org.springframework.web.bind.annotation.GetMapping;

import java.util.List;

/**
 * OpenFeign HTTP client to communicate with warehouse-service.
 */
@FeignClient(name = "warehouse-service")
public interface WarehouseClient {

    @GetMapping("/api/v1/warehouses")
    List<Object> getAllWarehouses();
}
