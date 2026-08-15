package com.supplyflow.supplier.controller;

import com.supplyflow.supplier.entity.Supplier;
import com.supplyflow.supplier.service.SupplierService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/v1/suppliers")
@RequiredArgsConstructor
@Slf4j
public class SupplierController {

    private final SupplierService supplierService;

    @PostMapping
    @PreAuthorize("hasAnyRole('SUPER_ADMIN', 'PURCHASE_MANAGER')")
    public ResponseEntity<Supplier> createSupplier(@Valid @RequestBody Supplier supplier) {
        log.info("REST request to create supplier: {}", supplier.getName());
        return new ResponseEntity<>(supplierService.createSupplier(supplier), HttpStatus.CREATED);
    }

    @GetMapping
    public ResponseEntity<List<Supplier>> getAllSuppliers() {
        return ResponseEntity.ok(supplierService.getAllSuppliers());
    }

    @GetMapping("/{id}")
    public ResponseEntity<Supplier> getSupplier(@PathVariable Long id) {
        return ResponseEntity.ok(supplierService.getSupplier(id));
    }

    @PutMapping("/{id}/rating")
    @PreAuthorize("hasAnyRole('SUPER_ADMIN', 'PURCHASE_MANAGER')")
    public ResponseEntity<Void> updateSupplierRating(
            @PathVariable Long id,
            @RequestParam double rating) {
        log.info("REST request to update supplier rating for ID: {} to {}", id, rating);
        supplierService.updateSupplierRating(id, rating);
        return ResponseEntity.ok().build();
    }

    @PatchMapping("/{id}/trust-score")
    @PreAuthorize("hasAnyRole('SUPER_ADMIN', 'PURCHASE_MANAGER')")
    public ResponseEntity<Void> adjustTrustScore(
            @PathVariable Long id,
            @RequestParam int delta) {
        log.info("REST request to adjust supplier trust score for ID: {} by delta: {}", id, delta);
        supplierService.adjustTrustScore(id, delta);
        return ResponseEntity.ok().build();
    }
}
