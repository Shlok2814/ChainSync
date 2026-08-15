package com.supplyflow.shipment.controller;

import com.supplyflow.shipment.dto.ShipmentStatusUpdateRequest;
import com.supplyflow.shipment.entity.Shipment;
import com.supplyflow.shipment.service.ShipmentService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/v1/shipments")
@RequiredArgsConstructor
@Slf4j
public class ShipmentController {

    private final ShipmentService shipmentService;

    @PostMapping
    @PreAuthorize("hasAnyRole('SUPER_ADMIN', 'WAREHOUSE_MANAGER')")
    public ResponseEntity<Shipment> createShipment(@Valid @RequestBody Shipment shipment) {
        log.info("REST request to schedule shipment for sales order ID: {}", shipment.getSalesOrderId());
        return new ResponseEntity<>(shipmentService.createShipment(shipment), HttpStatus.CREATED);
    }

    @GetMapping
    public ResponseEntity<java.util.List<Shipment>> getAllShipments() {
        return ResponseEntity.ok(shipmentService.getAllShipments());
    }

    @GetMapping("/{id}")
    public ResponseEntity<Shipment> getShipment(@PathVariable Long id) {
        return ResponseEntity.ok(shipmentService.getShipment(id));
    }

    @GetMapping("/tracking/{trackingNumber}")
    public ResponseEntity<Shipment> getShipmentByTrackingNumber(@PathVariable String trackingNumber) {
        log.info("REST request to track shipment number: {}", trackingNumber);
        return ResponseEntity.ok(shipmentService.getShipmentByTrackingNumber(trackingNumber));
    }

    @PutMapping("/{id}/status")
    @PreAuthorize("hasAnyRole('SUPER_ADMIN', 'WAREHOUSE_MANAGER', 'EMPLOYEE')")
    public ResponseEntity<Shipment> updateShipmentStatus(
            @PathVariable Long id,
            @Valid @RequestBody ShipmentStatusUpdateRequest request) {
        log.info("REST request to update shipment status for ID: {}", id);
        return ResponseEntity.ok(shipmentService.updateShipmentStatus(id, request));
    }
}
