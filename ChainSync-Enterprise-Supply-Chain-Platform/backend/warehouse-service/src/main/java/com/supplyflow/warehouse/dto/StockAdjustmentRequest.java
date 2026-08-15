package com.supplyflow.warehouse.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class StockAdjustmentRequest {
    private Long productId;
    private Long warehouseId;
    private Integer quantityChanged;
    private String type; // e.g., STOCK_IN, STOCK_OUT, TRANSFER, ADJUSTMENT
    private String notes;
}
