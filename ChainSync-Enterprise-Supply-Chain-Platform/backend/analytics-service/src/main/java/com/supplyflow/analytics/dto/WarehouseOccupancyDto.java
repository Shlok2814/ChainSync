package com.supplyflow.analytics.dto;

import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@NoArgsConstructor
public class WarehouseOccupancyDto {
    private Long warehouseId;
    private String warehouseName;
    private double utilizationPercent;
    private double currentCapacity;
    private double maxCapacity;

    public WarehouseOccupancyDto(Long warehouseId, String warehouseName, double maxCapacity, double currentCapacity) {
        this.warehouseId = warehouseId;
        this.warehouseName = warehouseName;
        this.maxCapacity = maxCapacity;
        this.currentCapacity = currentCapacity;
        this.utilizationPercent = maxCapacity > 0 ? Math.round((currentCapacity / maxCapacity) * 100.0) : 0.0;
    }

    public WarehouseOccupancyDto(Long warehouseId, String warehouseName, double utilizationPercent, double currentCapacity, double maxCapacity) {
        this.warehouseId = warehouseId;
        this.warehouseName = warehouseName;
        this.utilizationPercent = utilizationPercent;
        this.currentCapacity = currentCapacity;
        this.maxCapacity = maxCapacity;
    }
}
