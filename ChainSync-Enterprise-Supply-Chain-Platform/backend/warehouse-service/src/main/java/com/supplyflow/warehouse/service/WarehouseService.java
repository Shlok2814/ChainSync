package com.supplyflow.warehouse.service;

import com.supplyflow.warehouse.dto.TransferStockRequest;
import com.supplyflow.warehouse.entity.Bin;
import com.supplyflow.warehouse.entity.Rack;
import com.supplyflow.warehouse.entity.Shelf;
import com.supplyflow.warehouse.entity.Warehouse;

import java.util.List;

public interface WarehouseService {

    Warehouse createWarehouse(Warehouse warehouse);
    Warehouse getWarehouse(Long id);
    List<Warehouse> getAllWarehouses();

    Rack addRack(Long warehouseId, String rackCode);
    List<Rack> getRacksInWarehouse(Long warehouseId);

    Shelf addShelf(Long rackId, String shelfCode);
    List<Shelf> getShelvesInRack(Long rackId);

    Bin addBin(Long shelfId, String binCode);
    List<Bin> getBinsInShelf(Long shelfId);
    Bin assignProductToBin(Long binId, Long productId);

    void transferStock(TransferStockRequest request);
    double getWarehouseUtilization(Long id);
    int calculatePerformanceScore(Long id);
}
