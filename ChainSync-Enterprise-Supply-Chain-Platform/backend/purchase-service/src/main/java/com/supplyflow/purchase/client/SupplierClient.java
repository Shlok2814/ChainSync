package com.supplyflow.purchase.client;

import com.supplyflow.purchase.dto.SupplierDto;
import org.springframework.cloud.openfeign.FeignClient;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestParam;

/**
 * OpenFeign client mapping requests to supplier-service.
 */
@FeignClient(name = "supplier-service")
public interface SupplierClient {

    @GetMapping("/api/v1/suppliers/{id}")
    SupplierDto getSupplier(@PathVariable("id") Long id);

    @PatchMapping("/api/v1/suppliers/{id}/trust-score")
    void adjustTrustScore(@PathVariable("id") Long id, @RequestParam("delta") int delta);
}
