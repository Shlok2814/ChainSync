package com.supplyflow.sales.controller;

import com.supplyflow.sales.entity.SalesOrder;
import com.supplyflow.sales.service.SalesOrderService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/v1/sales")
@RequiredArgsConstructor
@Slf4j
public class SalesOrderController {

    private final SalesOrderService salesOrderService;

    @PostMapping
    @PreAuthorize("hasAnyRole('SUPER_ADMIN', 'SALES_MANAGER', 'EMPLOYEE')")
    public ResponseEntity<SalesOrder> placeOrder(@Valid @RequestBody SalesOrder order) {
        log.info("REST request to place sales order for customer: {}", order.getCustomerName());
        return new ResponseEntity<>(salesOrderService.placeOrder(order), HttpStatus.CREATED);
    }

    @GetMapping
    public ResponseEntity<List<SalesOrder>> getAllOrders() {
        return ResponseEntity.ok(salesOrderService.getAllOrders());
    }

    @GetMapping("/{id}")
    public ResponseEntity<SalesOrder> getOrder(@PathVariable Long id) {
        return ResponseEntity.ok(salesOrderService.getOrder(id));
    }

    @PutMapping("/{id}/status")
    @PreAuthorize("hasAnyRole('SUPER_ADMIN', 'SALES_MANAGER', 'WAREHOUSE_MANAGER')")
    public ResponseEntity<SalesOrder> updateOrderStatus(
            @PathVariable Long id,
            @RequestParam String status) {
        log.info("REST request to transition sales order status for ID: {} to {}", id, status);
        return ResponseEntity.ok(salesOrderService.updateOrderStatus(id, status));
    }

    @PostMapping("/{id}/cancel")
    @PreAuthorize("hasAnyRole('SUPER_ADMIN', 'SALES_MANAGER')")
    public ResponseEntity<SalesOrder> cancelOrder(@PathVariable Long id) {
        log.info("REST request to cancel sales order ID: {}", id);
        return ResponseEntity.ok(salesOrderService.cancelOrder(id));
    }
}
