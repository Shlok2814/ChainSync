package com.supplyflow.analytics.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;
import java.util.List;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class DashboardReport {
    private BigDecimal inventoryValue;
    private BigDecimal revenue;
    private int ordersCount;
    private int lowStockAlertsCount;
    private double inventoryHealthScore;
    private List<WarehouseOccupancyDto> warehouseOccupancies;
    private List<String> recentActivity;
}
