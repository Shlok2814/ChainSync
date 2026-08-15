package com.supplyflow.inventory.entity;

import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;
import org.hibernate.annotations.CreationTimestamp;

import java.time.LocalDateTime;

/**
 * Transaction history log tracking stock modifications, transfers, and corrections.
 */
@Entity
@Table(name = "inventory_histories", indexes = {
    @Index(name = "idx_inventory_histories_product", columnList = "product_id"),
    @Index(name = "idx_inventory_histories_warehouse", columnList = "warehouse_id")
})
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class InventoryHistory {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "inventory_id", nullable = false)
    private Long inventoryId;

    @Column(name = "product_id", nullable = false)
    private Long productId;

    @Column(name = "warehouse_id", nullable = false)
    private Long warehouseId;

    @Column(nullable = false)
    private String type; // e.g., STOCK_IN, STOCK_OUT, TRANSFER, ADJUSTMENT

    @Column(name = "quantity_changed", nullable = false)
    private int quantityChanged;

    @Column(name = "previous_quantity", nullable = false)
    private int previousQuantity;

    @Column(name = "new_quantity", nullable = false)
    private int newQuantity;

    private String notes;

    @CreationTimestamp
    @Column(updatable = false)
    private LocalDateTime timestamp;
}
