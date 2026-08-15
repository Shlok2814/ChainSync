package com.supplyflow.inventory.controller;

import com.supplyflow.inventory.dto.ReorderSuggestionResponse;
import com.supplyflow.inventory.dto.StockAdjustmentRequest;
import com.supplyflow.inventory.entity.Inventory;
import com.supplyflow.inventory.entity.InventoryHistory;
import com.supplyflow.inventory.service.InventoryService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/v1/inventory")
@RequiredArgsConstructor
@Slf4j
public class InventoryController {

    private final InventoryService inventoryService;

    @GetMapping
    public ResponseEntity<List<Inventory>> getAllInventories() {
        log.info("REST request to get all inventories");
        return ResponseEntity.ok(inventoryService.getAllInventories());
    }

    @PostMapping("/adjust")
    @PreAuthorize("hasAnyRole('SUPER_ADMIN', 'INVENTORY_MANAGER', 'WAREHOUSE_MANAGER')")
    public ResponseEntity<Inventory> adjustStock(@Valid @RequestBody StockAdjustmentRequest request) {
        log.info("REST request to adjust stock");
        Inventory adjusted = inventoryService.adjustStock(request);
        return ResponseEntity.ok(adjusted);
    }

    @GetMapping("/{productId}/{warehouseId}")
    public ResponseEntity<Inventory> getInventory(
            @PathVariable Long productId,
            @PathVariable Long warehouseId) {
        return ResponseEntity.ok(inventoryService.getInventory(productId, warehouseId));
    }

    @GetMapping("/warehouse/{warehouseId}")
    public ResponseEntity<List<Inventory>> getInventoryByWarehouse(@PathVariable Long warehouseId) {
        return ResponseEntity.ok(inventoryService.getInventoryByWarehouse(warehouseId));
    }

    @GetMapping("/history/{productId}")
    public ResponseEntity<List<InventoryHistory>> getHistoryForProduct(@PathVariable Long productId) {
        return ResponseEntity.ok(inventoryService.getHistoryForProduct(productId));
    }

    @GetMapping("/reorder-suggestions")
    public ResponseEntity<List<ReorderSuggestionResponse>> getReorderSuggestions() {
        return ResponseEntity.ok(inventoryService.getReorderSuggestions());
    }

    @GetMapping("/health-score")
    public ResponseEntity<Integer> getHealthScore(
            @RequestParam Long productId,
            @RequestParam Long warehouseId) {
        int score = inventoryService.calculateInventoryHealthScore(productId, warehouseId);
        return ResponseEntity.ok(score);
    }
}
