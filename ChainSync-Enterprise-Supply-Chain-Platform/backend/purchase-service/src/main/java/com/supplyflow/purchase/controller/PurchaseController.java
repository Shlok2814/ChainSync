package com.supplyflow.purchase.controller;

import com.supplyflow.purchase.entity.PurchaseOrder;
import com.supplyflow.purchase.service.PurchaseService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/v1/purchases")
@RequiredArgsConstructor
@Slf4j
public class PurchaseController {

    private final PurchaseService purchaseService;

    @PostMapping
    @PreAuthorize("hasAnyRole('SUPER_ADMIN', 'PURCHASE_MANAGER')")
    public ResponseEntity<PurchaseOrder> createPurchaseOrder(@Valid @RequestBody PurchaseOrder order) {
        log.info("REST request to draft a new purchase order");
        return new ResponseEntity<>(purchaseService.createPurchaseOrder(order), HttpStatus.CREATED);
    }

    @PutMapping("/{id}")
    @PreAuthorize("hasAnyRole('SUPER_ADMIN', 'PURCHASE_MANAGER')")
    public ResponseEntity<PurchaseOrder> updatePurchaseOrder(
            @PathVariable Long id,
            @Valid @RequestBody PurchaseOrder order) {
        log.info("REST request to update purchase order ID: {}", id);
        return ResponseEntity.ok(purchaseService.updatePurchaseOrder(id, order));
    }

    @GetMapping
    public ResponseEntity<List<PurchaseOrder>> getAllPurchaseOrders() {
        return ResponseEntity.ok(purchaseService.getAllPurchaseOrders());
    }

    @GetMapping("/{id}")
    public ResponseEntity<PurchaseOrder> getPurchaseOrder(@PathVariable Long id) {
        return ResponseEntity.ok(purchaseService.getPurchaseOrder(id));
    }

    @PostMapping("/{id}/approve")
    @PreAuthorize("hasAnyRole('SUPER_ADMIN', 'PURCHASE_MANAGER')")
    public ResponseEntity<PurchaseOrder> approvePurchaseOrder(
            @PathVariable Long id,
            @AuthenticationPrincipal String email) {
        log.info("REST request to approve purchase order ID: {} by: {}", id, email);
        return ResponseEntity.ok(purchaseService.approvePurchaseOrder(id, email));
    }

    @PostMapping("/{id}/receive")
    @PreAuthorize("hasAnyRole('SUPER_ADMIN', 'PURCHASE_MANAGER', 'WAREHOUSE_MANAGER')")
    public ResponseEntity<PurchaseOrder> receivePurchaseOrder(@PathVariable Long id) {
        log.info("REST request to mark purchase order ID: {} as received", id);
        return ResponseEntity.ok(purchaseService.receivePurchaseOrder(id));
    }

    @PostMapping("/{id}/cancel")
    @PreAuthorize("hasAnyRole('SUPER_ADMIN', 'PURCHASE_MANAGER')")
    public ResponseEntity<PurchaseOrder> cancelPurchaseOrder(@PathVariable Long id) {
        log.info("REST request to cancel purchase order ID: {}", id);
        return ResponseEntity.ok(purchaseService.cancelPurchaseOrder(id));
    }
}
