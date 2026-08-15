package com.supplyflow.inventory.service;

import com.supplyflow.inventory.dto.ReorderSuggestionResponse;
import com.supplyflow.inventory.dto.StockAdjustmentRequest;
import com.supplyflow.inventory.entity.Inventory;
import com.supplyflow.inventory.entity.InventoryHistory;

import java.util.List;

public interface InventoryService {

    Inventory adjustStock(StockAdjustmentRequest request);
    
    Inventory getInventory(Long productId, Long warehouseId);
    
    List<Inventory> getInventoryByWarehouse(Long warehouseId);

    List<Inventory> getAllInventories();

    List<InventoryHistory> getHistoryForProduct(Long productId);

    List<ReorderSuggestionResponse> getReorderSuggestions();

    int calculateInventoryHealthScore(Long productId, Long warehouseId);
}
