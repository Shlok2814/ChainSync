package com.supplyflow.inventory.client;

import com.supplyflow.inventory.dto.ProductDto;
import org.springframework.cloud.openfeign.FeignClient;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;

/**
 * OpenFeign HTTP client communicating with product-service to resolve and validate items.
 */
@FeignClient(name = "product-service")
public interface ProductClient {

    @GetMapping("/api/v1/products/{id}")
    ProductDto getProductById(@PathVariable("id") Long id);

    @GetMapping("/api/v1/products/sku/{sku}")
    ProductDto getProductBySku(@PathVariable("sku") String sku);
}
