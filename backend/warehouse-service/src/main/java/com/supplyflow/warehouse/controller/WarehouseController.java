package com.supplyflow.warehouse.controller;

import com.supplyflow.warehouse.dto.TransferStockRequest;
import com.supplyflow.warehouse.entity.Bin;
import com.supplyflow.warehouse.entity.Rack;
import com.supplyflow.warehouse.entity.Shelf;
import com.supplyflow.warehouse.entity.Warehouse;
import com.supplyflow.warehouse.service.WarehouseService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/v1/warehouses")
@RequiredArgsConstructor
@Slf4j
public class WarehouseController {

    private final WarehouseService warehouseService;

    @PostMapping
    @PreAuthorize("hasAnyRole('SUPER_ADMIN', 'WAREHOUSE_MANAGER')")
    public ResponseEntity<Warehouse> createWarehouse(@Valid @RequestBody Warehouse warehouse) {
        log.info("REST request to create warehouse: {}", warehouse.getName());
        return new ResponseEntity<>(warehouseService.createWarehouse(warehouse), HttpStatus.CREATED);
    }

    @GetMapping
    public ResponseEntity<List<Warehouse>> getAllWarehouses() {
        return ResponseEntity.ok(warehouseService.getAllWarehouses());
    }

    @GetMapping("/{id}")
    public ResponseEntity<Warehouse> getWarehouse(@PathVariable Long id) {
        return ResponseEntity.ok(warehouseService.getWarehouse(id));
    }

    @PostMapping("/{id}/racks")
    @PreAuthorize("hasAnyRole('SUPER_ADMIN', 'WAREHOUSE_MANAGER')")
    public ResponseEntity<Rack> addRack(@PathVariable Long id, @RequestParam String code) {
        log.info("REST request to add rack: {}", code);
        return new ResponseEntity<>(warehouseService.addRack(id, code), HttpStatus.CREATED);
    }

    @GetMapping("/{id}/racks")
    public ResponseEntity<List<Rack>> getRacksInWarehouse(@PathVariable Long id) {
        return ResponseEntity.ok(warehouseService.getRacksInWarehouse(id));
    }

    @PostMapping("/racks/{rackId}/shelves")
    @PreAuthorize("hasAnyRole('SUPER_ADMIN', 'WAREHOUSE_MANAGER')")
    public ResponseEntity<Shelf> addShelf(@PathVariable Long rackId, @RequestParam String code) {
        return new ResponseEntity<>(warehouseService.addShelf(rackId, code), HttpStatus.CREATED);
    }

    @GetMapping("/racks/{rackId}/shelves")
    public ResponseEntity<List<Shelf>> getShelvesInRack(@PathVariable Long rackId) {
        return ResponseEntity.ok(warehouseService.getShelvesInRack(rackId));
    }

    @PostMapping("/shelves/{shelfId}/bins")
    @PreAuthorize("hasAnyRole('SUPER_ADMIN', 'WAREHOUSE_MANAGER')")
    public ResponseEntity<Bin> addBin(@PathVariable Long shelfId, @RequestParam String code) {
        return new ResponseEntity<>(warehouseService.addBin(shelfId, code), HttpStatus.CREATED);
    }

    @GetMapping("/shelves/{shelfId}/bins")
    public ResponseEntity<List<Bin>> getBinsInShelf(@PathVariable Long shelfId) {
        return ResponseEntity.ok(warehouseService.getBinsInShelf(shelfId));
    }

    @PostMapping("/bins/{binId}/assign")
    @PreAuthorize("hasAnyRole('SUPER_ADMIN', 'WAREHOUSE_MANAGER')")
    public ResponseEntity<Bin> assignProductToBin(@PathVariable Long binId, @RequestParam Long productId) {
        return ResponseEntity.ok(warehouseService.assignProductToBin(binId, productId));
    }

    @PostMapping("/transfer")
    @PreAuthorize("hasAnyRole('SUPER_ADMIN', 'WAREHOUSE_MANAGER', 'INVENTORY_MANAGER')")
    public ResponseEntity<Void> transferStock(@Valid @RequestBody TransferStockRequest request) {
        log.info("REST request to transfer stock");
        warehouseService.transferStock(request);
        return ResponseEntity.ok().build();
    }

    @GetMapping("/{id}/utilization")
    public ResponseEntity<Double> getWarehouseUtilization(@PathVariable Long id) {
        return ResponseEntity.ok(warehouseService.getWarehouseUtilization(id));
    }

    @GetMapping("/{id}/performance-score")
    public ResponseEntity<Integer> getWarehousePerformanceScore(@PathVariable Long id) {
        return ResponseEntity.ok(warehouseService.calculatePerformanceScore(id));
    }
}
